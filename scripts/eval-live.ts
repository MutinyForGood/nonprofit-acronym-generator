import dotenv from "dotenv";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { validateAndScoreCandidate } from "../src/lib/candidate";
import { normalizeAcronym } from "../src/lib/input";
import { CandidateSchema, type Candidate } from "../src/lib/schemas";
import { generateIdentity } from "../src/server/generate";
import {
  OpenAIGenerationProvider,
  type GenerationProvider,
  type ProviderRequest,
} from "../src/server/openai-provider";
import { LIVE_EVAL_FIXTURES } from "./eval-fixtures";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ path: ".env", quiet: true });

const requestedCap = Number.parseInt(process.env.LIVE_EVAL_MAX_CALLS ?? "15", 10);
const MAX_MODEL_CALLS = Math.min(15, Math.max(1, Number.isFinite(requestedCap) ? requestedCap : 15));
const DEFAULT_DISTINCT_CAUSES = 10;

class EvaluationBudgetExceeded extends Error {
  constructor() {
    super(`Live evaluation reached its ${MAX_MODEL_CALLS}-call ceiling.`);
  }
}

class CappedProvider implements GenerationProvider {
  calls = 0;

  constructor(private readonly provider: GenerationProvider) {}

  async generate(request: ProviderRequest) {
    if (this.calls >= MAX_MODEL_CALLS) throw new EvaluationBudgetExceeded();
    this.calls += 1;
    process.stdout.write(`Model call ${this.calls}/${MAX_MODEL_CALLS}…\n`);
    return this.provider.generate(request);
  }
}

type EvaluationRow = {
  cause: string;
  absurdityLevel: number;
  candidate?: Candidate;
  missionWords?: number;
  integrityValid?: boolean;
  schemaValid?: boolean;
  error?: string;
};

function wordCount(value: string): number {
  return value.trim().split(/\s+/u).filter(Boolean).length;
}

function formulaSignature(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z\s-]/gu, " ")
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 7)
    .join(" ");
}

function percent(numerator: number, denominator: number): string {
  return denominator === 0 ? "0.0%" : `${((numerator / denominator) * 100).toFixed(1)}%`;
}

function section(title: string, lines: string[]): string {
  return [`## ${title}`, "", ...lines, ""].join("\n");
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    process.stderr.write(
      "Live evaluation not run: OPENAI_API_KEY is missing. Add it to .env.local or export it for this command.\n",
    );
    process.exitCode = 1;
    return;
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-5.6-terra";
  const provider = new CappedProvider(new OpenAIGenerationProvider({ model }));
  const globalPreviousAcronyms: string[] = [];
  const cases = [
    ...LIVE_EVAL_FIXTURES.slice(0, DEFAULT_DISTINCT_CAUSES).map((cause) => ({
      cause,
      absurdityLevel: 3,
    })),
    ...Array.from({ length: 3 }, () => ({ cause: "clean water", absurdityLevel: 3 })),
  ];
  const rows: EvaluationRow[] = [];

  for (const evaluationCase of cases) {
    const previousAcronyms = globalPreviousAcronyms.slice(-12);
    process.stdout.write(
      `Evaluating “${evaluationCase.cause}” at level ${evaluationCase.absurdityLevel}…\n`,
    );
    try {
      const result = await generateIdentity(
        {
          ...evaluationCase,
          previousAcronyms,
        },
        provider,
      );
      const candidate = result.identity;
      const integrity = validateAndScoreCandidate(candidate, previousAcronyms);
      rows.push({
        ...evaluationCase,
        candidate,
        missionWords: wordCount(candidate.missionStatement),
        integrityValid: integrity.valid,
        schemaValid: CandidateSchema.safeParse(candidate).success,
      });
      globalPreviousAcronyms.push(normalizeAcronym(candidate.acronym));
    } catch (error) {
      rows.push({
        ...evaluationCase,
        error: error instanceof Error ? error.message : "Unknown evaluation error",
      });
      if (error instanceof EvaluationBudgetExceeded) break;
    }
  }

  const successful = rows.filter((row): row is EvaluationRow & { candidate: Candidate } =>
    Boolean(row.candidate),
  );
  const wordAcronyms = successful.filter((row) => row.candidate.acronymKind === "word");
  const exactIntegrity = successful.filter((row) => row.integrityValid);
  const schemaValid = successful.filter((row) => row.schemaValid);
  const overlongMissions = successful.filter((row) => (row.missionWords ?? 0) > 65);
  const acronymGroups = new Map<string, string[]>();
  for (const row of successful) {
    const acronym = normalizeAcronym(row.candidate.acronym);
    acronymGroups.set(acronym, [...(acronymGroups.get(acronym) ?? []), row.cause]);
  }
  const repeats = [...acronymGroups].filter(([, causes]) => causes.length > 1);

  const flourishGroups = new Map<string, string[]>();
  const formulaGroups = new Map<string, string[]>();
  for (const row of successful) {
    const flourish = row.candidate.flourish.value.trim().toLowerCase();
    flourishGroups.set(flourish, [...(flourishGroups.get(flourish) ?? []), row.cause]);
    const signature = formulaSignature(row.candidate.missionStatement);
    formulaGroups.set(signature, [...(formulaGroups.get(signature) ?? []), row.cause]);
  }
  const duplicateFlourishes = [...flourishGroups].filter(([, causes]) => causes.length > 1);
  const repeatedFormulas = [...formulaGroups].filter(([, causes]) => causes.length > 1);

  const report = [
    "# N.A.G. live prompt evaluation",
    "",
    `Generated: ${new Date().toISOString()}`,
    `Model: ${model}`,
    `Model calls: ${provider.calls}/${MAX_MODEL_CALLS} (hard cap includes repairs)`,
    `Cases completed: ${successful.length}/${cases.length}`,
    "",
    section("Automated quality summary", [
      `- Required-field schema validity: ${schemaValid.length}/${successful.length} (${percent(schemaValid.length, successful.length)})`,
      `- Exact acronym/letter-map integrity: ${exactIntegrity.length}/${successful.length} (${percent(exactIntegrity.length, successful.length)})`,
      `- Comic real-word acronyms: ${wordAcronyms.length}/${successful.length} (${percent(wordAcronyms.length, successful.length)}; bureaucratic initialisms are equally valid)`,
      `- Repeated acronyms across the evaluation session: ${repeats.length}${repeats.length ? ` — ${repeats.map(([acronym]) => acronym).join(", ")}` : ""}`,
      `- Mission statements over 65 words: ${overlongMissions.length}`,
      `- Exact duplicated flourishes: ${duplicateFlourishes.length}`,
      `- Repeated seven-word mission openings: ${repeatedFormulas.length}`,
      `- Generation errors: ${rows.filter((row) => row.error).length}`,
    ]),
    section(
      "Flags",
      [
        ...duplicateFlourishes.map(
          ([value, causes]) => `- Duplicate flourish “${value}”: ${causes.join(", ")}`,
        ),
        ...repeatedFormulas.map(
          ([signature, causes]) => `- Repeated opening “${signature}”: ${causes.join(", ")}`,
        ),
        ...rows.filter((row) => row.error).map(
          (row) => `- ${row.cause} (level ${row.absurdityLevel}): ${row.error}`,
        ),
      ].length
        ? [
            ...duplicateFlourishes.map(
              ([value, causes]) => `- Duplicate flourish “${value}”: ${causes.join(", ")}`,
            ),
            ...repeatedFormulas.map(
              ([signature, causes]) => `- Repeated opening “${signature}”: ${causes.join(", ")}`,
            ),
            ...rows.filter((row) => row.error).map(
              (row) => `- ${row.cause} (level ${row.absurdityLevel}): ${row.error}`,
            ),
          ]
        : ["- None."],
    ),
    section(
      "Human review samples",
      successful.flatMap((row) => [
        `### ${row.cause} · level ${row.absurdityLevel} · ${row.candidate.acronym}`,
        "",
        `**${row.candidate.expandedName}**`,
        "",
        row.candidate.missionStatement,
        "",
        `${row.candidate.flourish.label}: ${row.candidate.flourish.value}`,
        "",
      ]),
    ),
  ].join("\n");

  const reportDirectory = path.resolve("eval-reports");
  await mkdir(reportDirectory, { recursive: true });
  const reportPath = path.join(reportDirectory, "latest.md");
  await writeFile(reportPath, report, "utf8");
  process.stdout.write(`\nEvaluation report written to ${reportPath}\n`);

  const thresholdsPassed =
    successful.length === cases.length &&
    exactIntegrity.length === successful.length &&
    schemaValid.length === successful.length &&
    repeats.length === 0 &&
    overlongMissions.length === 0;
  if (!thresholdsPassed) process.exitCode = 2;
}

await main();

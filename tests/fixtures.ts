import type { Candidate, GenerationResponse } from "@/lib/schemas";

export const BLOAT: Candidate = {
  acronym: "BLOAT",
  acronymKind: "word",
  expandedName: "Bureau for Leveraged Outcomes & Aquatic Transformation",
  letterMap: [
    { letter: "B", word: "Bureau" },
    { letter: "L", word: "Leveraged" },
    { letter: "O", word: "Outcomes" },
    { letter: "A", word: "Aquatic" },
    { letter: "T", word: "Transformation" },
  ],
  missionStatement:
    "BLOAT operationalizes a full-spectrum aquatic equity ecosystem by synergistically aligning locally led hydration pathways, cross-sector tap activation, evidence-informed watershed leverage, and transformational last-mile fluidity within a scalable theory of change designed to circle back community voice into measurable, movement-adjacent drinking outcomes for all stakeholder-adjacent bodies.",
  flourish: {
    category: "strategic_initiative_2035",
    label: "2035 Strategic Initiative",
    value: "One billion sips. Zero unrestricted salaries.",
  },
};

export const SNORT: Candidate = {
  acronym: "SNORT",
  acronymKind: "word",
  expandedName: "Synergistic Network for Outcomes, Resilience & Tapwater",
  letterMap: [
    { letter: "S", word: "Synergistic" },
    { letter: "N", word: "Network" },
    { letter: "O", word: "Outcomes" },
    { letter: "R", word: "Resilience" },
    { letter: "T", word: "Tapwater" },
  ],
  missionStatement:
    "SNORT convenes a catalytic coalition-of-coalitions to de-silo watershed-adjacent stakeholders, activate synergistic drinking pathways, and scale a full-spectrum resilience ecosystem through evidence-informed tapwater leverage, locally led movement architecture, and a regenerative theory of change that circles every drop back into transformational, dashboard-ready collective impact.",
  flourish: {
    category: "form_1099_status",
    label: "Form 1099 status",
    value: "The water director is technically three contractors.",
  },
};

export const GGC: Candidate = {
  acronym: "GGC",
  acronymKind: "initialism",
  expandedName: "Global Gulp Coalition",
  letterMap: [
    { letter: "G", word: "Global" },
    { letter: "G", word: "Gulp" },
    { letter: "C", word: "Coalition" },
  ],
  missionStatement:
    "GGC leverages a nonpartisan, multi-stakeholder hydration ecosystem to operationalize water-forward synergies, activate scalable gulp pathways, circle back resident voice, and align full-spectrum institutions around an evidence-informed theory of transformational participation whose measurable north star remains in active cross-sector committee review.",
  flourish: {
    category: "board_resolution",
    label: "Board resolution 24-B",
    value: "Hydration approved, pending quorum.",
  },
};

export const DRIP: Candidate = {
  acronym: "DRIP",
  acronymKind: "word",
  expandedName: "Donor Relations & Infrastructure Platform",
  letterMap: [
    { letter: "D", word: "Donor" },
    { letter: "R", word: "Relations" },
    { letter: "I", word: "Infrastructure" },
    { letter: "P", word: "Platform" },
  ],
  missionStatement:
    "DRIP synergistically aligns donor-responsive water infrastructure, locally led stakeholder activation, full-spectrum resource pathways, and catalytic tap ecosystems within a scalable collective-impact architecture designed to operationalize proximity, de-risk hydration, circle back community voice, and transform restricted gifts into evidence-informed outcomes at basin-adjacent scale.",
  flourish: {
    category: "restricted_fund",
    label: "Restricted-fund breakdown",
    value: "94% pipes. 6% explaining why staff cannot install them.",
  },
};

export const VALID_RESPONSE: GenerationResponse = {
  normalizedCause: "clean water",
  candidates: [BLOAT, SNORT, GGC, DRIP],
};

export function brokenCandidates(): GenerationResponse {
  return {
    normalizedCause: "clean water",
    candidates: [BLOAT, SNORT, GGC, DRIP].map((candidate) => ({
      ...candidate,
      letterMap: candidate.letterMap.map((item, index) =>
        index === 0 ? { ...item, letter: "Z" } : item,
      ),
    })) as [Candidate, Candidate, Candidate, Candidate],
  };
}

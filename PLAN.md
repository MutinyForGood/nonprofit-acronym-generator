# N.A.G. implementation plan

This plan turns `nonprofit-acronym-generator-codex-brief.md` (the supplied
`CODEX_BUILD_BRIEF.md`) into a production-ready Next.js application. A milestone
does not advance until its validation succeeds. Material implementation decisions
are recorded below so another engineer can resume without reconstructing context.

**Execution result (2026-08-27): all six milestones completed and every required
validation passed.** See `STATUS.md` for the final command evidence and live-eval
results.

## Milestone 1 — Repository baseline and durable plan

Acceptance criteria:

- The source brief and repository constraints have been inspected in full.
- The implementation stack, commands, and non-goals are explicit.
- `PLAN.md` and `STATUS.md` exist before application implementation begins.

Validation:

```bash
test -f PLAN.md && test -f STATUS.md
```

## Milestone 2 — Application shell and interaction design

Acceptance criteria:

- A strict TypeScript Next.js App Router application renders the landing form.
- One focused free-text input is normalized and validated without a suggestion shelf.
- The layout, typography, focus styles, semantic form controls, and restrained
  transitions match the editorial Mutiny direction.
- The shell is usable without horizontal overflow at 1440x900, 768x1024,
  390x844, and 320px wide.

Validation:

```bash
npm run typecheck
npm run lint
npm run test:unit -- src/lib/input.test.ts src/lib/loading-copy.test.ts
```

## Milestone 3 — Loading experience and complete client state machine

Acceptance criteria:

- More than 130 curated lines are grouped by stage and topic, producing coherent
  8–12 line sequences without within-sequence duplicates.
- Loading status replaces one polite live-region line at a time rather than
  accumulating completed lines, stays stable in the layout, prevents duplicate
  submission, honors reduced motion, and can be cancelled by reset.
- Success, empty, API error, timeout, retry, cancellation, and reset flows are complete.
- Every public request uses maximum absurdity; reset preserves session acronym history
  while returning to a fresh rotating question/example combination.

Validation:

```bash
npm run test:unit
npm run typecheck
```

## Milestone 4 — Server generation pipeline

Acceptance criteria:

- `POST /api/generate` validates body size and a typed request schema, applies a
  timeout, maps safe public errors, and provides a documented rate-limit seam.
- The OpenAI key is server-only; the configurable default model is
  `gpt-5.6-terra` with low reasoning, a 45-second server timeout, and a 50-second
  browser timeout.
- The Responses API uses Structured Outputs with a Zod schema and four candidates.
- User cause text is passed as user data, not interpolated into system instructions.
- Exact letter-map integrity, connector handling, duplicate avoidance, field bounds,
  recognizable-name collisions, deterministic ranking, and a single repair call
  are implemented and covered by mocked contract tests.

Validation:

```bash
npm run test:unit
npm run test:api
npm run typecheck
```

## Milestone 5 — Browser coverage and visual verification

Acceptance criteria:

- Playwright covers focused landing copy, empty/custom submission, loading, success,
  session-history payload behavior, reset, retry, keyboard navigation, and mobile
  overflow with a mocked API boundary.
- Desktop, tablet, and mobile screenshots are captured and visually inspected.
- The result remains screenshot-ready and all controls remain reachable at the
  required viewports, including the 320px minimum.
- Obvious layout, copy, motion, console, and accessibility issues are repaired.

Validation:

```bash
npm run test:e2e
npm run test:e2e:visual
```

## Milestone 6 — Live evaluation, hardening, and handoff

Acceptance criteria:

- `npm run eval:live` is opt-in, refuses to run without a key, caps itself at 15
  model calls, validates integrity, reports quality signals, and writes a local
  human-readable report that is ignored by Git.
- When a usable key is present, one capped run is reviewed; otherwise the missing
  credential is documented as the sole unperformed live verification.
- README documents setup, API/model configuration, development, all validations,
  live evaluation, architecture, privacy/rate-limit notes, and Vercel deployment.
- Lint, typecheck, all automated tests, and a production build pass.
- `STATUS.md` records final evidence, decisions, limitations, and demo steps.

Validation:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Decision notes

- **Stack:** Next.js 16 App Router, React 19, strict TypeScript, CSS Modules/global
  design tokens, Zod 4, the official OpenAI JavaScript SDK, Vitest, and Playwright.
  The repository was otherwise empty, and the brief specifically prefers this
  minimal Vercel-compatible architecture.
- **Model/API:** Keep `gpt-5.6-terra` as the configurable default. Current official
  documentation confirms it supports the Responses API and Structured Outputs.
  Use `responses.parse()` with `zodTextFormat()` and never expose the key client-side.
- **Styling:** No image generation or decorative illustration. The visual identity
  is carried by typography, generous negative space, precise rules, and a
  screenshot-ready result composition.
- **Testing boundary:** Production calls the real server route; automated browser
  tests intercept `/api/generate`, while server contract tests inject a fake
  generation provider. This gives deterministic coverage without consuming tokens.
- **Rate limiting:** A small in-memory limiter is a best-effort development seam,
  explicitly documented as non-authoritative in horizontally scaled/serverless
  production. The API module isolates the limiter so a durable store can replace it.
- **Source file name:** The supplied brief is retained under its original descriptive
  filename rather than duplicating a 1,037-line source document.

## Out of scope

No AI-generated images/logos, accounts, database, persistent history, analytics,
social integrations, or downloadable collateral will be added.

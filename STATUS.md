# N.A.G. implementation status

Last updated: 2026-08-27

## Current milestone

Complete — all six milestones and the definition of done have been validated.

## Completed

- Inspected the repository: it is an empty seed containing only the supplied brief.
- Read the complete 1,037-line build brief and extracted its product, API, design,
  accessibility, testing, live-evaluation, and documentation requirements.
- Confirmed the local runtime (`node v25.4.0`, `npm 11.7.0`).
- Confirmed from current official documentation that Next.js 16 supports the App
  Router/Node 20.9+ baseline and that `gpt-5.6-terra` supports the Responses API and
  Structured Outputs.
- Created `PLAN.md` with milestone acceptance criteria and validation commands.
- Validated the milestone 1 project-file baseline.
- Located an existing `OPENAI_API_KEY` in an authorized prior-project environment;
  its value has not been copied, printed, or committed. It will be sourced only for
  the capped live evaluation.
- Implemented the complete responsive landing, loading, result, error, retry,
  cancellation, and reset experience.
- Added the typed loading-copy bank and staged sequence builder with reduced-motion
  behavior and polite live-region status.
- Implemented the server-only Responses API provider, Structured Outputs schema,
  immutable system prompt, request normalization, exact acronym validation,
  deterministic ranking, one repair attempt, timeout, safe errors, and rate-limit seam.
- Added unit and API contract suites plus full mocked Playwright flows, including
  duplicate-submission prevention, reset during in-flight work, keyboard order, and
  320px overflow coverage.
- Captured and visually inspected landing/result states at 1440×900, 768×1024, and
  390×844. Tightened the short-desktop result so the card and actions fit in the
  target viewport; removed the development indicator from verification images.
- Ran the live `gpt-5.6-terra` evaluation: 13/13 cases completed in 13/15 allowed
  calls with no repairs, failures, repeats, malformed mappings, duplicated
  flourishes, repeated mission openings, or overlong missions.
- Completed README setup, architecture, privacy, evaluation, validation, deployment,
  and demo documentation.
- Removed unused browser-test dependencies, reran the entire validation stack, and
  confirmed the optimized client bundles contain no API-key variable or key-shaped
  material.
- Completed the post-launch full-absurdity revision: linked the Mutiny masthead,
  replaced the landing hierarchy with rotating insider questions/examples, changed
  the CTA to “Fund This,” removed result metadata and incremental reroll, and reduced
  the result to one “Launch Another Nonprofit” action.
- Added 36 landing questions, 48 rotating cause examples, persistent session acronym
  avoidance, deterministic acronym-mode rotation, and deterministic artifact-category
  rotation.
- Reworked generation to reject earnest word acronyms, prefer absurd words or cold
  initialisms, require 42–68 words of jargon, and produce exactly one sharper 2035,
  1099, fiscal, board, coalition, funding, gala, or capacity artifact.
- Re-ran the capped live evaluation after qualitative iteration: 13/13 valid outputs,
  7 comic words, 6 initialisms, 0 session repeats, 0 duplicate flourishes, 0 repeated
  openings, 0 repairs, and 0 errors in 13/15 allowed calls.
- Completed revision 3 copy cleanup: removed the landing suggestion shelf and its
  “Try”/“More crises” controls, removed both footer disclaimers, and replaced the
  “dry girlies” placeholder while retaining the rotating headline and deeper example
  bank.
- Completed revision 4 header interaction: enlarged and precisely centered N.A.G.,
  animated each initial into “Nonprofit Acronym Generator” on desktop hover and
  keyboard focus, and retained the compact centered mark on touch/mobile layouts.
- Completed revision 5 timeout repair: made Terra low reasoning explicit, raised the
  server timeout from 25 to 45 seconds, raised the browser timeout from 32 to 50
  seconds, and rejected invalid reasoning configuration at startup. A real localhost
  generation returned HTTP 200 with FUDGE in 13.37 seconds after two prior requests
  had timed out at exactly 25 seconds.
- Completed revision 6 loading experience: expanded the copy library to 142 unique
  lines across 12 nonprofit-insider topics, removed the fixed first-run path, and now
  samples a fresh 12-message sequence for every full-absurdity generation. Messages
  replace one another in a single atomic polite live region instead of accumulating;
  reduced-motion users receive one stable message.
- Completed the first Netlify production deployment at
  `https://nonprofit-acronym-generator.netlify.app`. Netlify packaged the Next.js
  page and server route, the landing page returned HTTP 200, and a live production
  generation returned HTTP 200 with a schema-valid CDCI identity in 14.60 seconds.
  The OpenAI key is stored as a secret production-scoped Netlify variable.
- Published the audited `main` history to the user-created public GitHub repository,
  `MutinyForGood/nonprofit-acronym-generator`, and verified the local and remote
  commit SHAs match.
- Connected the existing Netlify production site to that GitHub repository. Netlify
  added its deploy key and notification hooks, watches `main`, and now builds every
  push with `npm run build` through the Next.js adapter.
- Completed revision 7 loading cadence: doubled each rotating loading phrase from
  1.1 seconds to 2.2 seconds while preserving one-at-a-time replacement and the
  stable reduced-motion experience.
- Completed revision 8 mission variety: added 96 unique phrases spanning authenticity
  and centering, brand and marketing, corporate transformation, strategy consulting,
  nonprofit impact, and growth activation. Each request now gives the four candidates
  distinct, category-balanced 12-term palettes and four different mission voices.
  Candidate validation also rejects institutional artifacts that end mid-thought.
- Completed revision 9 acronym variety: replaced the 21-word preference loop and 10
  static prompt examples with a 131-word bank, deterministically shuffled to a fresh
  16-word subset per request. All comic words now receive equal structural scoring.
  Live samples produced GRUNT, PUFF, WHOMP, and ZOOM instead of recurring FUDGE/HONK.
  Artifact guidance and validation were also tightened to avoid character-limit clips.
- Completed revision 10 deep generation variety: expanded mission language to 250
  equally eligible phrases across eight categories, added 120 institutional name terms
  and 48 mission voices, and introduced fresh server-side entropy for every request.
  Category-balanced mission and name palettes are shuffled before prompting, removing
  the positional bias that made early authenticity and brand phrases recur. Previously
  common phrases such as “brand salience” remain available but carry no bonus or fixed
  position. Three identical-cause live probes produced BINGO, PANTS, and CPRI with
  different names, structures, and jargon bundles.

## Validation log

| Milestone | Command | Result |
| --- | --- | --- |
| 1 | `test -f PLAN.md && test -f STATUS.md` | PASS |
| 2–4 | `npm run typecheck` | PASS |
| 2–4 | `npm run lint` | PASS |
| 2–4 | `npm run test:unit` | PASS — superseded by 21-test revision suite |
| 4 | `npm run test:api` | PASS — 8 tests |
| 5 | `npm run test:e2e` | PASS — 7 tests, 3 visual-only tests skipped as designed |
| 5 | `npm run test:e2e:visual` | PASS — 3 viewports, 6 screenshots inspected |
| 6 | `npm run eval:live` | PASS — 13/13 outputs, 13 model calls |
| 6 | `npm run lint` | PASS |
| 6 | `npm run typecheck` | PASS |
| 6 | `npm test` | PASS — superseded by the post-launch revision validation below |
| Revision 2 | `npm run test:unit` | PASS — 21 tests |
| Revision 2 | `npm run test:api` | PASS — 8 tests |
| Revision 2 | `npm run test:e2e` | PASS — 7 flows |
| Revision 2 | `npm run test:e2e:visual` | PASS — 3 viewports |
| Revision 2 | `npm run eval:live` | PASS — 13/13, 13 calls, no repairs |
| Revision 2 | `npm run lint` | PASS |
| Revision 2 | `npm run typecheck` | PASS |
| Revision 2 | `npm test` | PASS — 21 unit, 8 API, 7 browser |
| Revision 2 | `npm run build` | PASS |
| Revision 2 | Built-client secret scan | PASS |
| Revision 3 | `npm run lint` | PASS |
| Revision 3 | `npm run typecheck` | PASS |
| Revision 3 | `npm run test:unit` | PASS — 21 tests |
| Revision 3 | `npm run test:api` | PASS — 8 tests |
| Revision 3 | `npm run test:e2e` | PASS — 7 flows |
| Revision 3 | `npm run test:e2e:visual` | PASS — 3 viewports inspected |
| Revision 3 | `npm run build` | PASS |
| Revision 3 | Built-client secret scan | PASS |
| Revision 4 | `npm run lint` | PASS |
| Revision 4 | `npm run typecheck` | PASS |
| Revision 4 | `npm run test:unit` | PASS — 21 tests |
| Revision 4 | `npm run test:api` | PASS — 8 tests |
| Revision 4 | `npm run test:e2e` | PASS — 8 flows, including centered expansion |
| Revision 4 | `npm run test:e2e:visual` | PASS — compact/expanded desktop plus tablet/mobile |
| Revision 4 | `npm run build` | PASS |
| Revision 4 | Built-client secret scan | PASS |
| Revision 5 | `npm run lint` | PASS |
| Revision 5 | `npm run typecheck` | PASS |
| Revision 5 | `npm run test:unit` | PASS — 21 tests |
| Revision 5 | `npm run test:api` | PASS — 9 tests |
| Revision 5 | `npm run test:e2e` | PASS — 8 flows |
| Revision 5 | Live `POST /api/generate` | PASS — HTTP 200 in 13.37s |
| Revision 5 | `npm run build` | PASS |
| Revision 5 | Built-client secret scan | PASS |
| Revision 6 | `npm run lint` | PASS |
| Revision 6 | `npm run typecheck` | PASS |
| Revision 6 | `npm run test:unit` | PASS — 22 tests |
| Revision 6 | `npm run test:api` | PASS — 9 tests |
| Revision 6 | `npm run test:e2e` | PASS — 9 flows, including one-at-a-time replacement |
| Revision 6 | `npm run test:e2e:visual` | PASS — landing/loading/result at 3 viewports |
| Revision 6 | `npm run build` | PASS |
| Revision 6 | Built-client secret scan | PASS |
| Deployment | Netlify production build/deploy | PASS — deploy `6a91ad20674c4ed26d9c8b4e` |
| Deployment | Public `GET /` | PASS — HTTP 200 |
| Deployment | Public `POST /api/generate` | PASS — HTTP 200 in 14.60s |
| Deployment | Post-deploy `npm run lint` | PASS — `.netlify/**` excluded as generated output |
| Deployment | Post-deploy `npm run typecheck` | PASS |
| Revision 7 | `npm run lint` | PASS |
| Revision 7 | `npm run typecheck` | PASS |
| Revision 7 | `npm run test:unit` | PASS — 22 tests |
| Revision 7 | `npm run test:api` | PASS — 9 tests |
| Revision 7 | `npm run test:e2e` | PASS — 9 flows, including 2.2s replacement cadence |
| Revision 7 | `npm run test:e2e:visual` | PASS — 3 viewports inspected |
| Revision 7 | `npm run build` | PASS |
| Revision 7 | Netlify production deploy | PASS — deploy `6a91aeda99ce0c050776fabe`, public HTTP 200 |
| Revision 8 | `npm run lint` | PASS |
| Revision 8 | `npm run typecheck` | PASS |
| Revision 8 | `npm run test:unit` | PASS — 25 tests |
| Revision 8 | `npm run test:api` | PASS — 9 tests |
| Revision 8 | Live localhost generation | PASS — 3/3 HTTP 200; captured RUG and HONK missions use distinct jargon bundles |
| Revision 8 | `npm run test:e2e` | PASS — 9 flows |
| Revision 8 | `npm run build` | PASS |
| Revision 8 | Post-polish lint/typecheck/API/build | PASS |
| Revision 8 | Netlify production deploy | PASS — deploy `6a91b11af57b8f114dddcdd5` |
| Revision 8 | Public `POST /api/generate` | PASS — MELD in 14.53s with a complete flourish |
| Revision 9 | `npm run lint` | PASS |
| Revision 9 | `npm run typecheck` | PASS |
| Revision 9 | `npm run test:unit` | PASS — 30 tests |
| Revision 9 | `npm run test:api` | PASS — 9 tests |
| Revision 9 | Live localhost generation | PASS — GRUNT, PUFF, WHOMP, and ZOOM observed across rotated requests |
| Revision 9 | `npm run test:e2e` | PASS — 9 flows |
| Revision 9 | `npm run build` | PASS |
| Revision 9 | Netlify production deploy | PASS — deploy `6a91b3f9ad48163053551e5e` |
| Revision 9 | Public `POST /api/generate` | PASS — TOOT in 19.46s with a complete artifact |
| Revision 10 | `npm run lint` | PASS |
| Revision 10 | `npm run typecheck` | PASS |
| Revision 10 | `npm run test:unit` | PASS — 33 tests |
| Revision 10 | `npm run test:api` | PASS — 9 tests |
| Revision 10 | Same-cause live variation | PASS — BINGO, PANTS, and CPRI; no repeated mission bundle |
| Revision 10 | `npm run test:e2e` | PASS — 9 flows |
| Revision 10 | `npm run build` | PASS |
| Revision 10 | Netlify production deploy | PASS — deploy `6a91b658b551c9424d93a8bf` |
| Revision 10 | Public same-cause variation | PASS — BOGUS then STOMP with different names and mission bundles |
| Revision 10 | Public two-request concurrency | PASS — BAGEL and HUFF, both HTTP 200 in 9.67s/13.13s |
| Release | GitHub `main` verification | PASS — local and remote SHA `1d8d303ccf0adeeb60830d08b0e533650bf8ec04` |
| Release | Netlify Git integration | PASS — GitHub deploy key and notification hooks configured for `main` |
| 6 | `npm run build` | PASS — static `/`, dynamic `/api/generate` |
| 6 | `npm audit --omit=dev` | PASS — 0 vulnerabilities |
| 6 | Built-client secret scan | PASS |

## Decisions

- Build from scratch with Next.js 16, React 19, strict TypeScript, Zod, the official
  OpenAI SDK, Vitest, and Playwright.
- Use an editorial, type-led design with no generated or decorative imagery.
- Use deterministic mocked generation for automated tests and reserve real API use
  for the capped, opt-in live evaluation.
- Pin ESLint 9 for compatibility with the current `eslint-config-next`; ESLint 10
  currently breaks the bundled React rule context API.
- Use Terra low reasoning for the latency-sensitive interaction. A one-cause probe
  measured Terra medium at 28.86s/$0.026696, Terra low at 13.28s/$0.012798, and Luna
  low at 11.07s/$0.001305; the follow-up production-path request confirmed Terra low
  at 13.37 seconds without sacrificing the existing validation pipeline.

## Known limitations / blockers

- The application is live with no critical implementation or deployment blocker.
  Continuous Git-backed deploys are active from the public GitHub `main` branch.
- The bundled in-memory rate limiter is deliberately best effort and not shared
  across serverless instances. README documents replacing it with a durable store
  for high-volume production use.
- The authorized `OPENAI_API_KEY` was copied from AI STOCK DASH into the Git-ignored
  local `.env.local` with owner-only permissions (`600`). It was never printed or
  added to a tracked file.

## Visual evidence

- `test-results/visual--visual-desktop-1440x900-landing-and-result-chromium/`
- `test-results/visual--visual-tablet-768x1024-landing-and-result-chromium/`
- `test-results/visual--visual-mobile-390x844-landing-and-result-chromium/`

The landing and result images in each directory were inspected after the final
short-desktop layout repair. Generated screenshots are ignored by Git.

## Demo

Run `npm run dev`, open `http://localhost:3000`, enter a cause, then use
“Launch Another Nonprofit” to reset into another rotating landing-copy combination.

# N.A.G. — The Nonprofit Acronym Generator

N.A.G. turns one sincere human problem into an unreasonably overbuilt fictional
nonprofit identity: a validated acronym, matching expansion, jargon-rich mission,
and exactly one insider institutional flourish.

The application is a one-page Next.js microsite built for Mutiny. Its satire targets
funding structures, boards, measurement culture, donor language, and impossible
staffing expectations—not people experiencing the cause.

Production: [nonprofit-acronym-generator.netlify.app](https://nonprofit-acronym-generator.netlify.app)

Source repository: [MutinyForGood/nonprofit-acronym-generator](https://github.com/MutinyForGood/nonprofit-acronym-generator)

## Requirements

- Node.js 20.9 or newer
- npm
- An OpenAI API key for real generation

## Local setup

```bash
npm install
cp .env.example .env.local
```

Add your server-side key to `.env.local`:

```text
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-5.6-terra
```

Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The browser never receives the
API key; all OpenAI traffic goes through `POST /api/generate` on the Node.js server.

## Model configuration

`OPENAI_MODEL` is configurable and defaults to `gpt-5.6-terra`.
`OPENAI_REASONING_EFFORT` defaults to `low` for the latency-sensitive interaction.
The integration uses the official OpenAI JavaScript SDK, the Responses API,
`responses.parse()`, and a strict Zod Structured Outputs schema. If the configured
model is unavailable in an account, choose another current model that supports the
Responses API and Structured Outputs rather than silently falling back in application
code.

Optional server controls:

```text
OPENAI_REASONING_EFFORT=low
OPENAI_REQUEST_TIMEOUT_MS=45000
NAG_RATE_LIMIT_MAX=12
NAG_RATE_LIMIT_WINDOW_MS=60000
```

The in-memory rate limiter is a documented development/first-deployment seam. It is
best effort only: serverless instances do not share memory. Replace the `RateLimiter`
implementation in `src/server/rate-limit.ts` with a durable shared store before using
the app for high-volume or abuse-sensitive production traffic.

## Architecture

- `src/components/generator.tsx` owns the client state machine: landing, loading,
  result, error, retry, cancellation, and reset. It preserves up to 12 acronyms
  across launches so a session does not keep founding FUDGE. The centered N.A.G.
  wordmark expands into the full product name on desktop hover and keyboard focus.
- `src/lib/landing-copy.ts` contains 36 insider questions and 48 rotating example
  causes. Questions rotate on reset and placeholders rotate while the input is idle.
- `src/lib/acronym-copy.ts` contains 131 unique comic-word acronyms. A deterministic
  shuffle driven by fresh server-side entropy supplies only 16 per request, so the
  model receives a new working set instead of repeatedly anchoring on static examples.
- `src/lib/loading-copy.ts` contains more than 130 nonprofit-insider loading lines and
  the randomized staged-sequence builder. The interface replaces one status at a time;
  each status remains visible for approximately 2.2 seconds, and reduced-motion users
  receive one stable, non-animated status.
- `src/server/prompt.ts` is the single immutable generation prompt. Raw cause text is
  serialized into a separate user message and is always treated as untrusted data.
  A fresh server-side variation seed rotates comic-word versus bureaucratic-initialism
  mode and the requested institutional-artifact category—even when the same cause is
  submitted in a new session. It maintains 250 corporate/nonprofit/marketing phrases,
  120 institutional name-building terms, and 48 writing voices. Every request gets
  four shuffled, category-balanced 16-term mission palettes and four shuffled 12-term
  name palettes; no phrase or category is favored by its position.
- `src/server/openai-provider.ts` contains the Responses API and Structured Outputs
  boundary. It asks for four candidates in one call.
- `src/lib/candidate.ts` validates letter-map integrity, mapped-word order, acronym
  length, prior-result avoidance, mission/flourish bounds, and recognizable-name
  collisions, then ranks valid candidates deterministically. Comic words receive
  equal structural scoring; FUDGE, HONK, and other former favorites have no bonus.
- `src/server/generate.ts` selects the best valid candidate and makes exactly one
  repair call only when the initial four candidates all fail.
- `src/app/api/generate/route.ts` validates body size and input, clamps absurdity,
  normalizes prior acronyms, applies timeout/rate limiting, and returns one safe
  public identity or a typed in-voice error.
- `scripts/eval-live.ts` runs the opt-in, hard-capped real-model quality evaluation.

The public request shape is:

```json
{
  "cause": "clean water",
  "absurdityLevel": 3,
  "previousAcronyms": []
}
```

The server normalizes whitespace, accepts 2–120 Unicode characters, clamps the level
to 0–3, and accepts at most 12 normalized prior acronyms. The public experience always
requests level 3: full absurdity, with no restrained mode or incremental reroll.

## Validation commands

Install the Playwright browser once after dependencies:

```bash
npx playwright install chromium
```

Run individual gates:

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run test:api
npm run test:e2e
npm run test:e2e:visual
npm run build
```

Or run the automated test suites together:

```bash
npm test
```

Unit coverage includes input normalization and bounds, acronym normalization,
letter-map/connector integrity, candidate ranking and rejection, prior-acronym
avoidance, absurdity clamping, loading sequences, typed errors, and the rate-limit
seam. API contract tests use an injected fake provider and cover data/instruction
separation, schema enforcement, repair behavior, safe public output, invalid input,
timeouts, and rate limits. Playwright intercepts only `/api/generate`, exercising the
real client UI and payloads without spending tokens.

`npm run test:e2e:visual` captures landing and result screenshots at 1440×900,
768×1024, and 390×844. The normal browser suite separately verifies no overflow at
the 320px minimum.

## Live prompt evaluation

Live evaluation is opt-in and exits without making requests when `OPENAI_API_KEY` is
missing:

```bash
npm run eval:live
```

The default run covers ten distinct causes plus three additional clean-water launches,
all at the maximum absurdity setting and sharing one global acronym history.
It has a hard ceiling of 15 model calls including repair calls, normally uses 13, and
writes the human-readable report to `eval-reports/latest.md` (ignored by Git). The
fixture bank contains 15 broad/specific causes in `scripts/eval-fixtures.ts`.

The report checks:

- Structured field validity and exact acronym/letter-map integrity
- Comic-word versus bureaucratic-initialism mix
- Same-cause acronym repetition
- Missions above 65 words
- Exact duplicated flourishes
- Repeated seven-word mission openings
- Full identities for qualitative human review

Use `LIVE_EVAL_MAX_CALLS` to lower the ceiling; values above 15 are clamped to 15.
The evaluator never writes API secrets or provider authorization data.

## Deployment

The production site is deployed on Netlify at
[nonprofit-acronym-generator.netlify.app](https://nonprofit-acronym-generator.netlify.app).
Netlify automatically packages the App Router page and `/api/generate` server route
with its current Next.js runtime.

To recreate or update the deployment:

1. Import `MutinyForGood/nonprofit-acronym-generator` into Netlify, or link this
   checkout with the Netlify CLI.
2. Add `OPENAI_API_KEY` as a secret production environment variable.
3. Set `OPENAI_MODEL`, `OPENAI_REASONING_EFFORT`, and the timeout/rate-limit controls
   shown above.
4. Use the default build command, `npm run build`.
5. Publish the `.next` output through Netlify's Next.js adapter.
6. After deployment, submit a cause and exercise reset, timeout/error retry, and a
   narrow mobile viewport.

The initial production deployment was published with Netlify CLI to site ID
`4c9be158-61fb-4653-a3cc-99472f26789f`. The site is now connected to the public
GitHub repository and automatically builds pushes to `main`. A manual production
deployment remains available when needed:

```bash
npx netlify-cli deploy --build --prod --site 4c9be158-61fb-4653-a3cc-99472f26789f
```

Do not add `NEXT_PUBLIC_` to the API key. Do not commit `.env.local`, generated
evaluation reports, Playwright browser profiles, or test/build artifacts.

## Manual demo path

1. Enter a specific cause and generate its acronym, exact expansion, mission, and
   one institutional flourish.
2. Choose “Launch Another Nonprofit” and enter another cause to show the rotating
   questions and examples.
3. To see the empty state, submit a blank input. To exercise an API retry during
   development, temporarily use an invalid model name and restore it afterward.

Implementation decisions, milestone criteria, validation evidence, and remaining
limitations are tracked in `PLAN.md` and `STATUS.md`.

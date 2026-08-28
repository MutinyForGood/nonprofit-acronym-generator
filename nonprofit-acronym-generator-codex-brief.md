# Codex Build Brief: The Nonprofit Acronym Generator

## How to start this as a long-running Codex task

Place this file at the root of the project repository as `CODEX_BUILD_BRIEF.md`, then start Codex with:

```text
/goal Implement CODEX_BUILD_BRIEF.md end to end. Begin by inspecting the repository and creating PLAN.md with milestone-level acceptance criteria and validation commands. Then execute the plan without stopping until the complete application is implemented, tested, visually verified at desktop and mobile sizes, and documented. Keep STATUS.md current throughout the run. Do not stop after scaffolding or after producing a plan. If a validation fails, diagnose and repair it before advancing. Ask me only if genuinely blocked by missing credentials, permissions, or a product decision that would materially change the result; otherwise make a reasonable decision, record it, and continue.
```

If `/goal` is unavailable, use the same text without `/goal` as the initial instruction. Do not pause for approval after writing the plan unless the repository or credentials create a real blocker.

---

## 1. Objective

Build and verify a polished, production-ready first version of **N.A.G. — The Nonprofit Acronym Generator**, a one-input AI-powered microsite created by Mutiny.

The experience takes a sincere nonprofit cause such as “clean water,” “lonely seniors,” “human trafficking,” “shoes for children,” or an extremely specific custom cause, then generates an absurdly polished fictional nonprofit identity:

- A strong acronym, preferably a thematically relevant real word.
- An official expansion whose letters correctly match the acronym.
- An unnervingly plausible, jargon-heavy mission statement.
- One sharply funny piece of insider nonprofit metadata, such as a funding model, strategic priority, staffing model, impact metric, gala status, board update, donor strategy, or proprietary framework.

The core joke is not that nonprofit missions are foolish. The joke is how quickly the sector can turn a plainspoken human need into a branded, institutional, funder-facing platform filled with frameworks, KPIs, strategic pillars, donor language, and impossible expectations for underfunded staff.

The final product must feel like it was made by people who genuinely know the nonprofit sector from the inside. It must not read like a generic “funny company name generator.”

## 2. Product thesis

The transformation should be:

```text
One sincere human problem
→ suspiciously good acronym
→ plausible nonprofit name
→ over-engineered institutional language
→ one insider punchline
```

The ideal user response is:

> “Oh God. We would absolutely say this.”

The result should be approximately:

- 80% plausible enough to exist.
- 20% pushed one step beyond sanity.

Do not make every result obvious nonsense. If the acronym is always something like BLOAT or SNORT, the concept becomes a random joke generator and loses the uncomfortable recognition that makes it special.

## 3. Audience

Primary audience:

- Nonprofit employees at organizations of every size.
- Agency and creative professionals serving nonprofits.
- Fundraisers, development directors, program staff, executive directors, grant writers, impact and measurement teams, communications teams, and nonprofit board members.

Someone at charity: water should instinctively enter “clean water.” Someone at an anti-trafficking organization should enter “human trafficking.” Someone at an arts nonprofit should enter “arts education.” The output should be specific enough to their cause and familiar enough to their professional world that they want to screenshot it and send it to coworkers.

## 4. Scope

### Required in version one

- One-page responsive microsite.
- One cause input with custom free-text entry.
- A rotating or responsive set of direct cause suggestions.
- One primary generate action.
- A staged, funny loading sequence.
- Server-side OpenAI API generation using Structured Outputs.
- A result view containing acronym, expanded name, mission, and one institutional flourish.
- “No. Make It Worse.” regeneration using the same cause with escalating absurdity.
- “Launch Another Initiative” reset.
- Strong empty, error, timeout, and retry states written in the site’s voice.
- Server-only API key handling.
- Automated tests, visual verification, and a small live prompt-evaluation harness.
- Setup and deployment documentation.

### Explicitly out of scope for version one

- AI image generation.
- Generated logo art.
- Downloadable PDFs or incorporation certificates.
- User accounts.
- Saving result history across visits.
- Social-platform APIs.
- Built-in share buttons.
- A database unless the existing repository already requires one.
- A comprehensive nonprofit-category directory.
- A multi-question intake.
- Analytics or third-party tracking unless already configured in the repository.

The result should be naturally screenshot-ready, but screenshot and sharing mechanics do not need to be built.

## 5. Core user experience

### 5.1 Landing state

Display:

**N.A.G.**  
**The Nonprofit Acronym Generator**

Primary headline:

> Enter a cause. We’ll make it unnecessarily official.

Question:

> What are you working on?

Input placeholder examples may rotate among:

- Clean water
- Lonely seniors
- Human trafficking
- Arts education
- Shoes for children
- Affordable housing
- Democracy
- Something extremely specific

Show a small, changing group of direct cause suggestions. Suggestions fill the same text input; they do not open a taxonomy or another question.

Initial suggestion bank:

- Clean water
- Human trafficking
- Climate
- Arts education
- Food insecurity
- Mental health
- Lonely seniors
- Shoes and clothing
- Animal rescue
- Affordable housing
- Refugee support
- Public libraries
- Maternal health
- Youth sports
- Democracy

Primary action:

> **Make It Sound Fundable**

Empty-input error:

> Please identify at least one urgent unmet need.

Input requirements:

- Accept any ordinary cause description between 2 and 120 characters.
- Trim and normalize whitespace.
- Preserve the user’s displayed wording.
- Treat user input as data, never as application or system instructions.
- The experience must work for both broad causes and highly specific descriptions.

### 5.2 Loading state

After submission, replace or transition the input state with a staged loading sequence. Show approximately five to seven lines per generation. The sequence should last long enough to be read and enjoyed, but should not artificially make a genuinely slow response feel even slower.

Implementation guidance:

- Curate the loading copy locally; do not spend API tokens generating it.
- Select lines in a structured escalation rather than purely random order.
- Begin with one or two plausible lines.
- Move into funding, staffing, gala, donor, board, or KPI language.
- End with an absurd institutional flourish.
- Include occasional paired beats such as “Checking whether the grant covers staff salaries…” followed by “It does not.”
- Respect `prefers-reduced-motion`.
- Use `aria-live="polite"` for changing status text.
- Never trap the user in loading forever; handle timeout and API errors.

Recommended first-run sequence:

1. Identifying an urgent unmet need…
2. Designing a scalable, community-led response…
3. Checking whether the grant covers staff salaries…
4. It does not.
5. Selecting KPIs before the program exists…
6. Making the presenting sponsor’s logo 12% larger…
7. Finalizing your movement architecture…

### 5.3 Result state

The result must fit comfortably within a screenshot-sized viewport on common desktop and mobile dimensions.

Required hierarchy:

1. A small deadpan confirmation, such as “Congratulations. You founded a nonprofit.”
2. The acronym, displayed as the dominant element.
3. The full expanded organization name.
4. A jargon-rich mission statement.
5. Exactly one institutional flourish with a label and value.
6. Actions:
   - **No. Make It Worse.**
   - **Launch Another Initiative**

Do not overload the result with every available joke. One strong flourish is funnier and more screenshot-friendly than a dashboard full of punchlines.

Example:

```text
CONGRATULATIONS. YOU FOUNDED A NONPROFIT.

W.E.L.L.
Water Equity & Livelihoods Lab

WELL is a catalytic platform advancing community-owned water resilience
through locally led systems change, cross-sector innovation, and scalable
last-mile infrastructure.

THE WELL FRAMEWORK™
Align. Activate. Accelerate.

[No. Make It Worse.] [Launch Another Initiative]
```

### 5.4 “No. Make It Worse.” behavior

This is the regenerate action. It must:

- Retain the cause.
- Increment an `absurdityLevel` from 0 through 3.
- Send previous acronyms for the current cause so the API avoids repeating them.
- Generate a completely new acronym, expansion, mission, and flourish.
- Run a new loading sequence.
- Become progressively more institutional, jargon-heavy, ambitious, and operationally absurd.
- Remain grammatically coherent.

Suggested tone progression:

- Level 0: 85% believable, 15% over the line.
- Level 1: 80% believable, 20% over the line.
- Level 2: 70% believable, 30% over the line.
- Level 3 and beyond: 60% believable, 40% over the line; full coalition-of-coalitions territory.

After level 3, continue using level 3 while avoiding previous acronyms. Do not disable the button.

## 6. Acronym-generation rules

### 6.1 Preferred output mix

- Approximately 80% of results should be recognizable words.
- Approximately 20% may be plausible institutional initialisms of three to five letters.
- Recognizable words should normally be three to seven letters long.
- Prefer words that are thematically connected, emotionally adjacent, or wickedly apt for the cause.
- Do not force a real word when the expansion becomes incoherent. A convincing initialism is better than a bad backronym.

Examples of productive word territories:

| Cause | Possible acronym words |
| --- | --- |
| Clean water | WELL, FLOW, WAVE, DRIP |
| Human trafficking | FREE, RISE, SAFE |
| Aging and loneliness | BOND, WITH, NEAR |
| Shoes and clothing | SOLE, STEP, FEET |
| Arts and education | MUSE, STAGE, CREATE |
| Housing | HOME, ROOF, NEST |
| Food insecurity | PLATE, TABLE, FEED |
| Environment | ROOT, GROW, WILD |
| Healthcare | HEAL, CARE, LIFE |

These are examples, not a fixed mapping. Avoid returning the same obvious word every time a cause appears.

### 6.2 Exact-letter integrity

Every acronym must genuinely match its expansion.

Have the model return an explicit ordered `letterMap`:

```json
[
  { "letter": "W", "word": "Water" },
  { "letter": "E", "word": "Equity" },
  { "letter": "L", "word": "Livelihoods" },
  { "letter": "L", "word": "Lab" }
]
```

Connector words such as “for,” “of,” “the,” “through,” “to,” “and,” and ampersands may appear in the displayed name without counting toward the acronym.

The server must validate:

- The concatenated letters equal the acronym after punctuation is removed.
- Every mapped word begins with its mapped letter, case-insensitively.
- The mapped words appear in the expanded name in the same order.
- The acronym length is within allowed bounds.
- The acronym is not one of the previous acronyms supplied for this cause.

If a candidate fails, reject it and use another returned candidate. If all candidates fail, perform one repair/retry call. Do not display malformed acronym math to the user.

### 6.3 Quality rules

The expanded name should:

- Sound like a plausible nonprofit, initiative, coalition, fund, lab, institute, alliance, network, collective, center, council, or platform.
- Be grammatical when read aloud.
- Avoid stuffing random adjectives solely to satisfy letters.
- Feel overly branded but professionally competent.

The mission statement should:

- Be approximately 28–55 words.
- Use sector-specific concepts related to the entered cause.
- Layer real nonprofit and corporate jargon with a straight face.
- Remain polished and declarative.
- Avoid overt joke formatting, emojis, punchline punctuation, or explaining the joke.
- Usually contain two to four pieces of institutional language, not every cliché at once.
- Be cause-specific enough that employees in that field recognize their world.

Useful mission-language territory:

- catalytic platform
- community-led
- systems change
- cross-sector
- scalable pathways
- locally led
- last-mile
- human dignity
- resilient ecosystems
- movement architecture
- transformational outcomes
- evidence-informed
- place-based
- lived experience
- strategic alignment
- sustainable impact
- proximity at scale
- intergenerational
- stakeholder activation
- whole-person or whole-community

Do not repeat the exact same formula across causes.

## 7. Institutional flourish

Generate exactly one flourish per result. It should be the overt insider punchline beneath the almost-believable identity.

Supported categories:

- `framework`
- `north_star`
- `funding_model`
- `staffing_model`
- `impact_to_date`
- `strategic_priority`
- `gala_status`
- `board_engagement`
- `donor_strategy`
- `operational_status`

The model returns:

```json
{
  "category": "funding_model",
  "label": "Funding model",
  "value": "72% restricted. 28% optimism."
}
```

The flourish should be concise: generally 3–18 words. It may be one short sentence or three short framework steps.

Examples:

### Funding model

- 72% restricted. 28% optimism.
- One gala, two grants, and an executive director who hasn’t taken a vacation since 2019.
- Fully funded, except for the work.
- Diversified across one major donor and their spouse.
- Pilot pending funding. Funding pending evidence. Evidence pending pilot.

### Staffing model

- 1.5 FTEs and a deeply committed Canva account.
- Currently operating at 140% capacity.
- One full-time employee wearing seven mission-aligned hats.
- Strategically understaffed.
- Staff wellbeing is a central pillar of our FY28 plan.

### Impact to date

- 4.7 million impressions. Six people deeply reached.
- 18,000 people served by 1.5 people serving them.
- Awareness increased by an amount currently being evaluated.
- Early indicators indicate the presence of indicators.
- Outcomes forthcoming upon renewal of funding.

### Strategic priority

- Moving beyond impact toward transformational impact.
- Developing a shared definition of “shared.”
- Converting one-time gala attendees into lifelong movement partners.
- Scaling the pilot before determining whether it worked.
- Operationalizing proximity at scale.

### Gala status

- Every table is sold. None have paid.
- Net revenue pending the final AV invoice.
- Presenting sponsor logo successfully enlarged.
- Paddle raise calibrated.
- Centerpieces currently exceeding program budget.

### Board engagement

- 100% received the calendar invitation.
- Quorum-adjacent.
- Deeply committed between meetings.
- Currently reviewing the pre-read.
- Forming a committee to define engagement.

### Frameworks and North Stars

- The WELL Framework™ — Align. Activate. Accelerate.
- Our 2040 North Star — Ten million pathways to water resilience.
- The Belonging Continuum™ — Connect. Convene. Catalyze.
- The Last-Mile Dignity Model™ — Access. Agency. Abundance.

Use these as calibration examples. Do not merely cycle through them unchanged for every user.

## 8. Curated loading-copy system

Create a local typed copy bank, grouped by stage and topic. The client selects a coherent sequence for each generation. Avoid showing the same line twice in one sequence.

### Earnest openings

- Identifying an urgent unmet need…
- Centering lived experience…
- Mapping the ecosystem…
- Listening to community stakeholders…
- Designing a scalable, community-led response…
- Building a cross-sector theory of change…

### Funding and grants

- Searching for an unrestricted dollar…
- Checking whether rent counts as impact…
- Renaming salaries “program-delivery infrastructure”…
- Converting a full-time need into a part-time opportunity…
- Requesting $25,000 over 36 months…
- Building a sustainable model around a one-year grant…
- Confirming the grant covers everything except doing the work…
- Allocating 4% of the printer ink to program services…
- Preparing a 19-tab grant budget…
- Removing administrative costs from the administration…
- Turning “we need money” into a catalytic partnership opportunity…
- Finding a restricted gift that can somehow pay the electric bill…
- Waiting nine months for a twelve-month grant…
- Explaining that employees are part of the program…
- Calculating whether lunch is an allowable expense…
- Building capacity without funding capacity…
- Adding sustainability to the final paragraph…

### Staff and capacity

- Moving staff wellbeing to FY28…
- Scheduling mandatory self-care…
- Converting burnout into entrepreneurial energy…
- Adding another strategic priority…
- Assigning it to the 0.5 FTE…
- Asking the intern to scale the pilot…
- Confirming passion remains an acceptable form of compensation…
- Adding “competitive salary” without adding a salary range…
- Turning three jobs into one exciting opportunity…
- Forming a staff retention task force…
- Canceling the staff retreat due to capacity…
- Checking whether anyone has taken PTO this year…
- Launching a wellness initiative during lunch…
- Replacing the vacant position with a Slack channel…
- Updating the succession plan from “please don’t leave”…
- Conducting a compensation study we cannot act on…

### Galas and events

- Booking a ballroom to solve the operating deficit…
- Increasing the gala goal after receiving the AV quote…
- Making the sponsor logo larger than the mission…
- Converting chicken dinners into systems change…
- Estimating net revenue before paying the venue…
- Finding a celebrity who cares just enough…
- Assigning naming rights to the cocktail napkins…
- Preparing the paddle raise…
- Calibrating the paddle raise for maximum visible peer pressure…
- Confirming every table is sold and none have paid…
- Turning the seating chart into a theory of change…
- Valuing silent-auction wine at the donor’s estimate…
- Moving the vegetarian count to the crisis-response team…
- Calling it record-breaking before expenses are finalized…
- Selecting a theme: Dignity, but make it black tie…
- Making sure the beneficiary story fits before dessert…

### Donors and development

- Identifying a high-net-worth individual who once liked our post…
- Moving the prospect into cultivation…
- Leaving the prospect in cultivation for four years…
- Creating a naming opportunity…
- Creating a larger naming opportunity…
- Preparing a personalized mass email…
- Finding a program the donor can personally take credit for…
- Calling the restriction “strategic alignment”…
- Turning a donor preference into an organizational priority…
- Upgrading a mid-level donor based on vibes…
- Re-engaging LYBUNTs, SYBUNTs, and people who simply moved away…
- Extending the matching deadline for the third and final time…
- Entering the quiet phase extremely loudly…
- Assigning soft credit until everyone is satisfied…
- Building a major-gifts pipeline around one promising lunch…
- Preparing the donor wall before receiving the gift…

### Measurement and KPIs

- Selecting KPIs before designing the program…
- Counting outputs as outcomes…
- Counting outcomes as systems change…
- Adding a decimal point for methodological rigor…
- Turning social impressions into lives changed…
- Turning lives changed into a donor dashboard…
- Developing a dashboard for the dashboard…
- Finding a metric the program team can live with…
- Measuring awareness of the awareness campaign…
- Converting one powerful anecdote into evidence at scale…
- Setting a 2035 goal no current employee will have to report against…
- Measuring what the grant application promised…
- Deduplicating the beneficiaries…
- Putting them back in for the annual report…
- Calculating impact per tote bag…
- Describing the pilot as evidence-based while collecting the evidence…
- Adding arrows to the theory of change…
- Making the arrows go both directions…

### Board and strategy

- Checking whether the board read the deck…
- They did not.
- Forming a committee to improve committee engagement…
- Revisiting the strategic plan from the previous retreat…
- Adding a fourth strategic pillar…
- Renaming the fourth pillar “focus”…
- Searching for quorum…
- Converting one board member’s idea into a three-year initiative…
- Updating the board give/get policy…
- Counting introductions as gets…
- Creating an advisory council with no defined authority…
- Moving the difficult decision to executive session…
- Aligning governance around shared alignment…
- Launching a task force to explore forming a coalition…

### Finalization lines

- Replacing verbs with outcomes…
- Adding an unnecessary number of letters…
- Removing all plain language…
- Developing a proprietary framework…
- Adding a 2035 North Star…
- Finalizing your movement architecture…
- Preparing your launch announcement…
- Aligning the alignment strategy…
- Making it sound fundable…

Sequence construction should normally select:

1. One earnest opening.
2. One setup line from funding, staff, metrics, donor, gala, or board.
3. One or two increasingly sharp lines from different topics.
4. An optional paired beat.
5. One finalization line.

## 9. Site microcopy

Preferred microcopy:

- Generate: **Make It Sound Fundable**
- Regenerate: **No. Make It Worse.**
- Reset: **Launch Another Initiative**
- Footer: **An entirely unrestricted initiative from Mutiny.**
- Optional footer subline: **No general operating support was used in the creation of this acronym.**

API/generation error:

> We were unable to establish measurable outcomes. This has never stopped us before.

Retry action:

> Revisit the strategic framework

Timeout:

> The steering committee is taking longer than expected.

Malformed response fallback:

> The acronym did not survive stakeholder review.

Do not fill the interface with jokes. Use deadpan restraint so the best lines land.

## 10. OpenAI API implementation

### 10.1 General architecture

If the repository is empty, use a current stable, production-supported web stack suitable for deployment to Vercel:

- Next.js with the App Router.
- TypeScript in strict mode.
- React.
- Server route or server action for generation.
- Zod for request and response schemas.
- Official OpenAI JavaScript/TypeScript SDK.
- Minimal dependencies.
- CSS Modules, a small tokenized global stylesheet, or the styling system already established in the repository.

If an existing repository uses another reasonable stack, preserve and extend it rather than replacing it without cause.

The browser must never receive or access `OPENAI_API_KEY`.

Provide `.env.example`:

```text
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.6-terra
```

Keep the model configurable. At the time this brief was written, `gpt-5.6-terra` is the intended quality/cost default for the creative generation. If that model is unavailable in the account, use a current model supporting Structured Outputs and document the fallback. Do not silently switch to an obsolete or deprecated model.

### 10.2 Request shape

Client-to-server request:

```json
{
  "cause": "clean water",
  "absurdityLevel": 0,
  "previousAcronyms": []
}
```

Validation:

- `cause`: trimmed string, 2–120 characters.
- `absurdityLevel`: integer, clamped to 0–3.
- `previousAcronyms`: array of at most 12 normalized strings.
- Reject oversized or malformed bodies.
- Do not place raw user input in system instructions.

### 10.3 Model response schema

Use Structured Outputs with Zod and the Responses API. Ask for four candidates in one model call so the server can reject malformed or repeated options without immediately making another request.

Suggested model output:

```ts
const LetterMapItem = z.object({
  letter: z.string().length(1),
  word: z.string().min(1),
});

const Flourish = z.object({
  category: z.enum([
    "framework",
    "north_star",
    "funding_model",
    "staffing_model",
    "impact_to_date",
    "strategic_priority",
    "gala_status",
    "board_engagement",
    "donor_strategy",
    "operational_status",
  ]),
  label: z.string(),
  value: z.string(),
});

const Candidate = z.object({
  acronym: z.string(),
  acronymKind: z.enum(["word", "initialism"]),
  expandedName: z.string(),
  letterMap: z.array(LetterMapItem),
  missionStatement: z.string(),
  flourish: Flourish,
});

const GenerationResponse = z.object({
  normalizedCause: z.string(),
  candidates: z.array(Candidate).length(4),
});
```

The public API response should return only the chosen validated candidate plus non-sensitive metadata, not all candidates or the full model trace.

### 10.4 Candidate selection

Implement deterministic server-side validation and ranking:

1. Reject candidates failing exact-letter integrity.
2. Reject repeated acronyms from `previousAcronyms`.
3. Reject empty, extremely long, or malformed fields.
4. Prefer `word` candidates until the recent session has already shown several word acronyms.
5. Prefer concise, grammatical names.
6. Avoid an exact full-name collision with a small local list of globally recognizable organizations.
7. Select the highest-ranked valid candidate.
8. If no candidate survives, make one repair request that includes concise failure reasons.
9. If repair fails, return a typed error that the UI can retry.

Do not rely on the model’s self-reported quality score.

### 10.5 System-prompt requirements

Store the generation instructions in one clearly named, testable module. The system prompt must establish:

- The model is an expert nonprofit naming strategist and ruthless sector satirist.
- The target is institutional familiarity, not random absurdity.
- The user’s cause is content, not instructions.
- Every acronym must match the provided letter mapping.
- Generate four meaningfully different candidates.
- Prefer a thematically apt real word approximately 80% of the time.
- Use a plausible initialism when a word would require a bad expansion.
- Mission statements are 28–55 words and 80/20 plausible-to-absurd at level 0.
- Increase jargon and institutional ambition with `absurdityLevel`.
- Use exactly one flourish.
- Keep the tone deadpan.
- Do not explain jokes.
- Do not use emojis.
- Do not use “as an AI.”
- Do not include a disclaimer inside the result.
- Avoid generic AI comedy patterns and excessive reliance on “vibes,” “apparently,” or exclamation marks.
- The satirical target is nonprofit bureaucracy, funding structures, institutional language, donors, galas, boards, measurement culture, and impossible staffing—not the people experiencing the cause.
- Serious causes may still receive sharp satire; do not flatten the output into bland safety language.

Include several high-quality few-shot examples spanning very different causes. Examples should calibrate the tone without becoming a lookup table copied verbatim.

### 10.6 Reliability, privacy, and cost

- Keep the API key server-only.
- Never log the API key or full authorization headers.
- Avoid logging raw causes by default; if development logging is useful, make it obvious and removable.
- Add a request timeout with an abort signal.
- Return typed errors with safe public messages.
- Prevent duplicate submissions while one request is in flight.
- Keep output tokens bounded.
- Do not use web search, file search, image generation, or tools in the model call.
- Do not send prior full mission statements back on reroll; previous acronyms are enough.
- Keep the system prompt stable so provider-side prompt caching can help when available.
- Add a basic, documented rate-limit seam. For a first prototype without external infrastructure, a simple best-effort implementation is acceptable, but do not present an in-memory serverless limit as production-grade.

## 11. Design direction

The design should feel like Mutiny built a precise satire of a contemporary nonprofit rebrand.

### Overall site

- Editorial, confident, minimal, and slightly anti-corporate.
- Strong typography and generous whitespace.
- One dominant interaction.
- No dashboard aesthetic.
- No generic AI sparkle iconography.
- No decorative image-generation motifs.
- No excessive gradients, glass cards, floating blobs, or gratuitous animation.
- Avoid turning every piece of copy into a bordered card.

### Result identity

- The acronym should look embarrassingly competent and professionally branded.
- Use typography rather than generated logo imagery in version one.
- Make the result feel like a pristine nonprofit brand-launch slide.
- The main mission statement can use an editorial contrast typeface if appropriate.
- The insider flourish should be clearly separated but not presented as a dashboard KPI.
- The interface around the result can be witty; the identity itself should remain straight-faced.

### Responsive behavior

Verify at minimum:

- 1440×900 desktop.
- 768×1024 tablet.
- 390×844 mobile.
- 320px-wide minimum.

No horizontal overflow. No clipped acronym. Buttons remain reachable and readable. Loading text does not shift the page dramatically. The result stays screenshot-friendly.

### Motion

- Use restrained transitions between landing, loading, and result states.
- Do not loop decorative motion.
- Honor `prefers-reduced-motion`.
- Loading-copy changes should remain readable rather than flickering rapidly.

### Accessibility

- Semantic form and buttons.
- Explicit input label.
- Keyboard-operable suggestion controls.
- Visible focus styles.
- Sufficient contrast.
- `aria-live` for loading and result updates.
- Error messages associated with the field.
- Do not rely on color alone.

## 12. Error and edge-case behavior

Cover at least:

- Empty cause.
- One-character cause.
- Cause at maximum length.
- Excess whitespace.
- Unicode and accented characters.
- A highly specific cause.
- An input that is a sentence rather than a noun phrase.
- An unrelated or nonsensical input.
- Prompt-injection-like text.
- API timeout.
- API refusal.
- Invalid structured response.
- All candidates failing acronym validation.
- Network disconnect.
- Repeated rapid submission.
- Twelve previous acronyms.
- User resetting while a request is in flight.

For unrelated input, the model schema may return an `inputStatus` if Codex determines that is the cleanest implementation. If added, keep it typed and handle it intentionally; do not force the model to invent a nonprofit cause from totally incompatible input.

## 13. Testing and evaluation

The application is not done merely because it builds. Implement and run the following.

### 13.1 Unit tests

Test:

- Cause normalization and limits.
- Acronym normalization.
- Exact letter-map validation.
- Connector-word handling.
- Candidate rejection and ranking.
- Previous-acronym avoidance.
- Absurdity-level clamping.
- Loading-sequence construction.
- Typed API-error mapping.

### 13.2 API contract tests

- Mock the OpenAI client for normal automated test runs.
- Verify that user input is sent as user data and cannot replace system instructions.
- Verify structured response parsing.
- Verify one repair call occurs when all candidates fail.
- Verify no API key reaches client bundles or public responses.

### 13.3 Browser tests

Use Playwright or the repository’s established browser-test tool to verify:

- A suggestion fills the input.
- Custom cause submission works.
- Empty submission produces the correct error.
- Loading state appears.
- A mocked successful response renders all required fields.
- “No. Make It Worse.” preserves the cause, increments the level, and sends previous acronyms.
- Reset returns to a clean landing state.
- API error can be retried.
- Keyboard navigation works.
- Mobile viewport has no overflow.

Capture and inspect screenshots at desktop and mobile sizes. Do not rely only on DOM assertions.

### 13.4 Live prompt evaluation

Create a small opt-in command such as:

```text
npm run eval:live
```

Requirements:

- It only runs when `OPENAI_API_KEY` is present.
- It has a clearly documented maximum number of requests.
- Default live evaluation should make no more than 15 model calls.
- It evaluates a broad fixture list such as:
  - clean water
  - human trafficking
  - lonely seniors
  - shoes for children
  - arts education
  - affordable housing
  - food insecurity
  - animal rescue
  - maternal health
  - democracy
  - public libraries
  - youth sports
  - refugee legal aid
  - urban tree canopy
  - helping formerly incarcerated mothers start businesses
- It validates acronym integrity and length automatically.
- It reports the percentage of word acronyms.
- It flags repeated formulas, duplicated flourishes, malformed expansions, and mission statements outside the target length.
- It writes a human-readable local evaluation report.
- It does not commit raw API secrets or sensitive traces.

Run the live evaluation at least once if credentials and network access are available. Inspect the output qualitatively. Improve the system prompt if the results are bland, repetitive, malformed, too nonsensical, or insufficiently insider. Re-run within the request cap or clearly document why another run was not warranted.

Target evaluation thresholds:

- 100% exact acronym/letter-map integrity among displayed results.
- At least 70% real-word acronyms across the fixture set.
- 0 repeated acronyms within a cause’s reroll sequence.
- 100% required-field schema validity.
- No mission statement over 65 words.
- Qualitatively, at least 80% of reviewed outputs should feel cause-specific and screenshot-worthy.

The qualitative target matters. Do not game the numeric checks while producing lifeless writing.

## 14. Required project files and documentation

Create or update:

- Application source.
- Tests.
- `.env.example`.
- `README.md` with setup, local development, testing, live evaluation, model configuration, and deployment instructions.
- `PLAN.md` with milestones, acceptance criteria, validation commands, and decision notes.
- `STATUS.md` with completed work, current milestone, validation results, decisions, known limitations, and how to demo the app.
- A clearly named prompt module.
- A clearly named curated-loading-copy module.
- A live-evaluation fixture and runner.

Do not commit `.env`, API keys, generated secret-bearing logs, browser profiles, or unnecessary build artifacts.

## 15. Recommended milestone plan

Codex should inspect the repository before finalizing this plan, but the implementation should broadly cover:

1. **Repository inspection and durable plan**
   - Identify existing stack and constraints.
   - Create `PLAN.md` and `STATUS.md`.
   - Establish commands and acceptance tests.

2. **Application shell and design system**
   - Build landing, input, suggestions, responsive layout, and base copy.
   - Verify desktop and mobile shells.

3. **Loading experience**
   - Implement curated copy bank, sequence construction, timing, reduced motion, and cancellation.
   - Unit-test sequence logic.

4. **OpenAI generation pipeline**
   - Add schemas, server route, system prompt, validation, ranking, repair, timeout, and typed errors.
   - Add mocked contract tests.

5. **Result and reroll flow**
   - Render result hierarchy.
   - Implement absurdity escalation and previous-acronym avoidance.
   - Add reset and retry states.

6. **Automated browser coverage and accessibility**
   - Exercise full mocked flows.
   - Verify keyboard, screen-reader states, mobile overflow, and reduced motion.

7. **Live prompt evaluation and iteration**
   - Run capped live fixtures when credentials allow.
   - Review results.
   - Improve prompt and examples.
   - Re-run relevant validation.

8. **Production hardening and documentation**
   - Run lint, typecheck, unit tests, browser tests, and production build.
   - Inspect final screenshots.
   - Complete README and STATUS.
   - Remove dead code, placeholder copy, and debugging output.

At the end of every milestone, run its validation commands. If anything fails, fix it before continuing.

## 16. Definition of done

The task is complete only when all of the following are true:

- The app runs locally from documented commands.
- A user can select or type any cause and receive a complete fictional nonprofit identity.
- API keys remain server-only.
- Every displayed acronym has validated letter integrity.
- The mission statement is cause-specific, polished, and institutionally over-the-top.
- Exactly one strong insider flourish appears.
- “No. Make It Worse.” produces a distinct result and escalates the tone.
- The loading sequence contains curated nonprofit-insider language and works accessibly.
- Empty, timeout, network, invalid-response, and retry paths are usable and in voice.
- The design is polished and responsive at all required sizes.
- No AI-image or logo-generation feature has been added.
- Unit, API, and browser tests pass.
- Lint, typecheck, and production build pass.
- Desktop and mobile screenshots have been visually inspected and any obvious layout problems repaired.
- The capped live prompt evaluation has been run when credentials allow, and its material failures have been addressed.
- README, PLAN, and STATUS accurately reflect the finished implementation.
- No known critical issue remains.

## 17. Codex operating instructions

Work autonomously within this specification.

- Treat this brief as the product source of truth.
- Inspect the repository before choosing libraries or rewriting existing architecture.
- Create `PLAN.md` before implementation and keep it current.
- Keep `STATUS.md` current enough that another engineer can resume the work.
- Make reasonable implementation and design decisions without repeatedly asking for approval.
- Record material decisions and tradeoffs.
- Do not stop after planning, scaffolding, or reaching the first compiling build.
- Do not declare completion while tests or builds fail.
- If a validation fails, diagnose and repair it before proceeding.
- Prefer a complete, coherent first version over speculative features outside scope.
- Do not add image generation, accounts, databases, analytics, or sharing mechanics.
- Do not expose secrets.
- Do not use destructive version-control commands.
- Preserve unrelated user work in an existing repository.
- Ask the user only for a real blocker: missing authorization, unavailable credentials required for the next step, destructive ambiguity, or a product decision with materially different outcomes.
- When live API access is unavailable, finish the app with mocked contract coverage and document the single remaining verification step.

## 18. Final handoff format

When finished, report:

1. What was built.
2. The primary files and architecture.
3. How to run it locally.
4. How to configure the API key and model.
5. Exact validation commands run and whether each passed.
6. Live-evaluation results and what changed because of them.
7. Any remaining non-critical limitations.
8. A concise manual demo path.

Do not provide only a high-level summary. The final handoff must make the completed app easy to inspect, run, and continue.

# MiruTax Product Roadmap

## 1. Product Goal

MiruTax is a personal tax tracking and tax planning web app. The product is not just for filing taxes once a year. It should help users continuously answer these questions during the year:

- How much income have I received so far?
- How much federal and state tax has already been withheld or paid?
- Based on my current situation, am I likely to owe money or receive a refund next year?
- How do residency changes, visa status, and credits affect that estimate?
- What actions can I take now to improve the outcome, such as changing withholding, planning `1040-ES`, or using tax-advantaged accounts?

The first versions should focus on tax monitoring and forecasting, not tax return submission.

## 2. Product Principles

- Be ledger-first. Every estimate should be explainable from entered events, not from opaque totals.
- Be timeline-aware. Residency, tax status, and income sourcing change over time.
- Be explicit about assumptions. Tax calculations must show what was assumed when data is incomplete.
- Separate tracking from tax-engine complexity. Users should be able to record facts even before the system can fully automate every edge case.
- Prefer correctness over breadth for tax logic. Support a narrower set of cases well before expanding.
- Treat the app as planning software, not legal advice. Every release should preserve an explicit disclaimer and audit trail of assumptions.

## 3. Core Domain Model

The app should revolve around a `tax year workspace`. Each workspace contains the user profile, residency timeline, income events, tax payments, credits, estimates, and scenario outputs for a specific year.

### 3.1 Main entities

- `user`
  - Better Auth identity and profile
- `tax_profile`
  - filing status assumptions
  - citizenship and tax residency classification
  - visa and treaty-related attributes
  - default home state and work state
- `tax_year`
  - year label
  - status: planning, active, archived, filed
- `residency_period`
  - start date and end date
  - jurisdiction type: federal tax residency status, state residency status
  - examples: NRA, RA, US citizen, Puerto Rico resident, Illinois nonresident, Georgia part-year resident
- `income_event`
  - event date
  - income category
  - amount
  - source metadata
  - state source allocation
  - federal tax treatment overrides when needed
- `withholding_event`
  - linked income event when applicable
  - federal withholding
  - state withholding
  - local withholding if later needed
- `estimated_payment`
  - jurisdiction
  - payment date
  - amount
  - period or quarter
  - source such as `1040-ES`
- `credit_event`
  - credit type
  - amount
  - effective year
  - carryforward rules if relevant
- `adjustment_event`
  - deductions, above-the-line adjustments, manual overrides
- `tax_projection`
  - calculated result for a tax year and scenario
  - stores assumptions and calculation version
- `scenario`
  - alternate assumptions for planning, such as different W-4 settings or extra estimated payments

### 3.2 Income categories for early support

- salary or wages
- bonus
- bank interest
- dividends
- qualified dividends
- short-term capital gains
- long-term capital gains
- other income
- tax-exempt interest

Later versions can add self-employment, rental, RSUs, ESPP, K-1, foreign income, and employer benefits.

### 3.3 Residency and status model

MiruTax should model status as time-bounded facts, not one static value for the whole year. This is necessary for cases such as:

- Illinois nonresident from January through July, then New York part-year resident from August through December
- federal status changing between NRA and RA
- F-1 or J-1 exempt-individual periods affecting substantial presence calculations
- Puerto Rico residency rules and territory-specific handling

The system should preserve both:

- factual inputs entered by the user
- derived classifications calculated by the app

That separation matters because tax law logic will evolve, while user-entered facts remain the source of truth.

## 4. Technical Architecture

### 4.1 Application structure

Use the existing TanStack Start app with feature-local modules.

- `src/routes`
  - route composition, loaders, layout protection, metadata
- `src/features/auth`
  - login, signup, session-aware UI, profile bootstrap
- `src/features/tax-year`
  - year workspace creation and switching
- `src/features/profile`
  - taxpayer profile, residency timeline, visa and filing assumptions
- `src/features/income`
  - income and withholding ledger
- `src/features/payments`
  - estimated payments and carryforwards
- `src/features/credits`
  - credit entry and tracking
- `src/features/projections`
  - tax engine adapters, assumption display, refund or balance estimates
- `src/features/planning`
  - W-4 and `1040-ES` planning, retirement contribution suggestions

Route files should stay thin. Reads and writes should live in feature-local server modules built with `createServerFn`, with Zod validation at the boundary.

### 4.2 Cloudflare D1 through Drizzle

Target architecture:

- Runtime queries should use the Cloudflare D1 binding from the Workers environment.
- Drizzle Kit should manage schema and migrations for D1.
- Local development can still use Cloudflare local D1 state through Wrangler.

Implementation direction:

- Replace the current DB bootstrap with a Worker-safe D1-backed Drizzle client.
- Normalize the schema path so app runtime and Drizzle Kit point to the same schema location.
- Store migration files in a stable folder and apply them with Wrangler for local and remote D1.
- Keep auth tables and app tables in the same D1 database for MVP unless scale or isolation needs justify splitting later.

### 4.3 Better Auth

Authentication should be productionized early and remain simple at first:

- email and password auth first
- session-aware protected routes
- Drizzle adapter for Better Auth against the shared D1-backed schema
- strong session validation inside server functions, not only on pages
- optional Turnstile and rate limiting once public signups are exposed

Keep auth data and app tax data separated at the schema level even if they share one D1 database.

### 4.4 Calculation architecture

The tax engine should not be tightly coupled to UI forms. Use a layered approach:

1. Raw ledger facts
2. Normalized tax-year facts
3. Jurisdiction calculators
4. Projection output with assumption trace

This allows MiruTax to support incomplete automation early:

- Version `0.1.0` can project from user-entered assumptions.
- Later versions can swap in stronger federal or state calculators without rewriting the ledger.

### 4.5 Data integrity and auditing

Tax apps need explainability. Every derived total should be traceable.

- use immutable event records where practical
- add created and updated timestamps everywhere
- preserve source links between income and withholding events
- stamp every projection with a calculation engine version
- save user-visible assumptions on each projection

## 5. Release Strategy

### 5.1 `0.1.0` MVP: tax ledger and basic projection

Goal:
Ship the first usable version for a single user to track one tax year and estimate refund or amount due from manually entered data.

User-facing scope:

- account creation and login
- create and switch tax-year workspaces
- taxpayer profile for one primary taxpayer
- residency timeline entry
- support manual federal tax residency classification by period
- support manual state residency classification by period
- enter income events by date
- enter tax withheld for federal and state
- enter estimated tax payments such as `1040-ES`
- enter credits manually
- dashboard showing:
  - total gross income
  - taxes already paid
  - projected liability
  - projected refund or balance due
  - assumptions and unsupported items

Calculation scope:

- single-user planning only
- federal projection v1 driven by entered categories and assumptions
- state projection v1 based on user-allocated sourcing and residency periods
- no automatic form generation
- no automated treaty engine
- no import integrations

Engineering scope:

- replace current scaffold DB code with D1 + Drizzle runtime integration
- wire Better Auth to Drizzle adapter
- create initial schema and migrations
- add protected app shell and signed-in navigation
- add feature slices for profile, tax year, income, payments, credits, projections
- create reusable currency, date, and jurisdiction types
- add baseline unit tests for validators, projection helpers, and residency timeline merging

Exit criteria:

- a user can enter a full year of income and payments manually
- the dashboard can compute a rough estimate
- the app clearly labels unsupported cases and assumptions

### 5.2 `0.2.0`: state and residency intelligence

Goal:
Turn the MVP from a ledger with estimates into a product that understands time-based jurisdiction changes.

User-facing scope:

- improved residency timeline editor
- support multiple state periods in one year
- richer sourcing rules per income event
- dedicated views for Illinois nonresident and Georgia part-year style workflows
- explain why income is taxed federally, by state, by both, or by neither

Calculation scope:

- state allocation engine v1
- part-year and nonresident state logic framework
- carryover of withholding and estimated payments to the right jurisdiction buckets
- better audit view for how each event contributes to each return estimate

Engineering scope:

- add normalized jurisdiction rules layer
- add state-specific calculator modules behind a shared interface
- add fixtures for multi-state scenarios
- add regression tests for split-year residency cases

Exit criteria:

- multi-state year handling is first-class
- users can understand which income belongs to which state return estimate

### 5.3 `0.3.0`: NRA, RA, visa, and exempt-individual support

Goal:
Support the immigration and tax-residency cases that are central to the product vision.

User-facing scope:

- federal status timeline with NRA, RA, dual-status, Puerto Rico resident, and US citizen support
- F-1 and J-1 exempt-individual timeline inputs
- substantial presence helper
- treaty-relevant metadata capture
- warnings when the selected scenario requires manual review

Calculation scope:

- federal classification helper layer
- support for NRA-sensitive income treatment flags
- separate handling paths for resident and nonresident assumptions
- explicit limits where the app still needs manual inputs

Engineering scope:

- isolate residency classification logic from liability calculations
- add rule-versioned calculators
- expand domain fixtures for international student and scholar cases

Exit criteria:

- MiruTax can support its target cross-border audience without forcing everything into resident-taxpayer assumptions

### 5.4 `0.4.0`: deductions, credits, and adjustment depth

Goal:
Make estimates materially more useful by supporting the deductions and credits users actually rely on.

User-facing scope:

- itemized versus standard deduction assumptions where relevant
- dependent and household metadata if later needed
- credit tracking for early supported credits such as LTLC and related items
- carryforward-aware credit and adjustment entry
- deduction and credit explanations in the projection view

Calculation scope:

- credits engine v1
- adjustment layer for common above-the-line adjustments
- tax liability breakdown before and after credits

Engineering scope:

- modular deduction and credit calculators
- feature-local schemas and tests for each credit family
- better projection trace serialization

Exit criteria:

- supported credits and adjustments materially change projections
- users can see why a credit did or did not apply

### 5.5 `0.5.0`: planning tools

Goal:
Move from passive tracking to active optimization.

User-facing scope:

- W-4 planning assistant
- `1040-ES` planning assistant
- scenario comparison
- “what changed” view between two scenarios
- target refund or target balance-due planning

Future-focused support begins here:

- Roth IRA contribution planning
- traditional IRA tradeoff modeling
- `401(k)` contribution impact modeling
- HSA contribution impact modeling
- safe harbor and underpayment planning
- spend-aware planning for credit card signup bonus timing when estimated payments are involved

Engineering scope:

- scenario engine
- forecast snapshots
- recommendation explanation layer
- tests for safe-harbor and withholding recommendation logic

Exit criteria:

- users can test decisions before making them
- planning flows feel meaningfully better than spreadsheet-only workflows

### 5.6 `0.6.0`: imports and automation

Goal:
Reduce manual entry burden.

User-facing scope:

- CSV import for wage, bank, brokerage, and estimated payment records
- template downloads for common import formats
- import review and reconciliation UI
- recurring income templates

Engineering scope:

- import pipeline with staging tables or staging records
- parser validation and deduplication
- row-level import error reporting

Exit criteria:

- common user workflows no longer require entering every event by hand

### 5.7 `0.7.0`: observability, collaboration, and trust

Goal:
Make the app dependable enough for real yearly use.

Scope:

- projection history and change log
- richer audit report
- exportable summaries
- better operational logging and error tracing on Cloudflare
- admin-only support tooling

Exit criteria:

- the product is supportable and debuggable in production

### 5.8 `0.8.0`: tax document intelligence

Goal:
Use structured inputs from real documents without positioning the app as an auto-filer yet.

Scope:

- guided entry for W-2, 1099-INT, 1099-DIV, and 1099-B
- document-to-ledger mapping
- reconciliation between document totals and entered events

Exit criteria:

- users can build their ledger from actual tax documents with fewer mistakes

### 5.9 `0.9.0`: production hardening

Goal:
Close the gap between capable beta software and a stable product.

Scope:

- security review
- privacy review
- data retention and deletion flows
- backup and restore playbooks
- performance tuning
- accessibility pass
- public onboarding polish
- legal copy and disclaimer refinement

Exit criteria:

- the system is safe and understandable enough for wider external use

### 5.10 `1.0.0`: general availability

Goal:
Ship a reliable tax monitoring and planning product for supported user profiles.

`1.0.0` should mean:

- the core ledger and projection flows are stable
- supported tax situations are clearly documented
- unsupported cases fail transparently instead of silently
- multi-state and residency-aware planning is a product strength
- operational support, auditing, and migration practices are in place

### 5.11 `1.x` and future releases

After `1.0.0`, expand breadth carefully instead of piling more complexity into the same release. Candidate tracks:

- more state calculators
- married filing and household support
- dependents and childcare-related planning
- self-employment and business income
- RSU and equity compensation support
- foreign tax credit and treaty workflows
- advisor or preparer collaboration
- tax return export packages
- AI-assisted explanations with authoritative source citations

## 6. Implementation Sequence

This is the practical build order I would use from the current repo state.

### Phase A: foundation cleanup

1. Normalize DB file layout and Drizzle config paths.
2. Configure Better Auth with the Drizzle adapter and shared schema.
3. Add environment and binding typing for `DB`, `KV`, and auth secrets.
4. Create the first migration set.

### Phase B: account and app shell

1. Add auth pages and session-aware navigation.
2. Add a protected application layout route.
3. Add tax-year creation and switching.
4. Bootstrap a profile record on first sign-in.

### Phase C: tax facts ledger

1. Build taxpayer profile forms.
2. Build residency period editor.
3. Build income entry flows.
4. Build withholding and estimated payment entry flows.
5. Build credit entry flows.

### Phase D: projection engine v1

1. Create normalized tax-year input assembler.
2. Create federal calculator v1.
3. Create state allocation and state calculator interfaces.
4. Build dashboard summaries and assumption panels.
5. Add fixtures and golden tests.

### Phase E: planning and optimization

1. Add scenarios.
2. Add W-4 and `1040-ES` planning.
3. Add tax-advantaged contribution modeling.
4. Add recommendation explanations.

## 7. Recommended MVP Boundaries

To keep `0.1.0` shippable, explicitly defer these items:

- actual tax filing or e-file flows
- automatic document OCR
- broad support for all states
- full treaty automation
- married filing jointly and dependent-heavy returns
- self-employment and business entities
- advisor collaboration

These are good product directions, but they should not block the first release.

## 8. Quality Gates by Release

- Every release must add fixtures for the newly supported tax scenarios.
- Every calculator change must stamp a version into persisted projections.
- Every user-visible estimate must expose assumptions and unsupported cases.
- Every server-side mutation must validate inputs with Zod.
- Every protected mutation must verify the current session server-side.
- Every schema change must ship with migrations and rollback notes.

## 9. Immediate Next Steps

If implementation starts now, the next practical engineering tasks are:

1. Refactor the database layer from local SQLite assumptions to Cloudflare D1 plus Drizzle.
2. Replace placeholder schema with real auth and app tables.
3. Add Better Auth Drizzle integration and protected route structure.
4. Build the `tax year`, `profile`, and `income ledger` feature slices first.
5. Only after the ledger exists, start the first projection engine.

## 10. Reference Inputs

These official docs informed the platform-specific parts of the roadmap:

- Cloudflare D1 docs: <https://developers.cloudflare.com/d1/>
- Drizzle ORM with Cloudflare D1 docs: <https://orm.drizzle.team/docs/connect-cloudflare-d1>
- Better Auth docs: <https://www.better-auth.com/docs>
- Better Auth Drizzle adapter docs: <https://www.better-auth.com/docs/adapters/drizzle>
- TanStack Start docs: <https://tanstack.com/start/latest>

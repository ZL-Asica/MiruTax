# MiruTax Versioned Backlog

This document tracks what is already implemented, what is currently in scope,
and what should land in later versions. Treat it as the execution-facing
companion to [Product Roadmap](product-roadmap.md).

## `0.0.1` Foundation

Status: done on `feature/d1-auth-foundation`, ready for PR

Implemented:

- Cloudflare D1 wired through Drizzle ORM and Drizzle Kit migrations
- Better Auth connected to the shared D1-backed schema
- protected TanStack Start app shell with signed-in dashboard routing
- tax-year workspace schema, server functions, validation, create flow, and list
- shadcn-based auth and dashboard foundation UI
- loading skeletons and pending states for auth and dashboard flows
- Cloudflare Turnstile on sign-up with server-side verification
- local development auth origin handling for the repo's common dev ports
- baseline schema and validation coverage for the tax-year feature

Follow-up after merge:

- keep this version closed; new product features should build on a new branch
- avoid expanding foundation-only scope on the same PR unless it is a blocker

## `0.1.0` MVP

Status: implemented on `feature/tax-year-workspaces-mvp`, ready for PR after review

Target outcome:

- one user can track a full tax year, record what they already paid, and see a
  rough projected refund or amount due with explicit assumptions

Completed on active feature branches:

- taxpayer profile defaults
  - filing status assumption
  - federal tax residence assumption
  - visa category default
  - default home and work state settings
- residency timeline
  - federal tax status periods
  - state residency periods
  - split-year and part-year flows
- income ledger
  - salary, bonus, interest, dividends, qualified dividends
  - short-term and long-term capital gains
  - tax-exempt interest and other income
- tax-paid tracking
  - federal and state withholding events
  - estimated payments such as `1040-ES`
  - jurisdiction-aware payment totals
- credits and adjustments
  - manual credit entry, including LTLC-style inputs
  - deduction and manual override support
- projection v1
  - rough federal liability estimate
  - rough state liability estimate
  - explicit unsupported-case warnings and assumption trace
- dashboard v1
  - totals for gross income, taxes paid, projected liability, and refund or due
  - breakdown views that tie totals back to ledger events
- guardrails
  - disclaimer and non-legal-advice messaging
  - regression tests for timeline merging and projection helpers

Follow-up after merge:

- improve the rough projection rates with a versioned calculation engine
- add edit/delete flows for year-owned ledger events
- tighten state-specific sourcing and residency explanations

## `0.2.0` Residency And State Intelligence

Status: planned

Features:

- better residency timeline editor with overlap and gap handling
- event-level state sourcing rules
- Illinois nonresident and Georgia part-year style workflows
- clearer explanations for why income is taxed federally, by state, by both, or
  by neither
- state allocation engine v1 with stronger audit output

## `0.3.0` Planning Tools

Status: planned

Features:

- W-4 planning helpers to reduce or increase withholding intentionally
- `1040-ES` planning with quarter-aware suggestions
- scenario planning for different pay, withholding, or payment strategies
- comparison views across scenarios before year-end
- recommendation surfaces that are traceable back to assumptions

## `0.4.0` Tax-Advantaged Accounts

Status: planned

Features:

- Roth IRA contribution guidance
- traditional IRA contribution guidance
- 401(k) and workplace retirement planning support
- HSA contribution tracking and planning
- tax impact previews for contribution changes inside the planning workflow

## `0.5.0` Imports And Operational Quality

Status: planned

Features:

- CSV or statement import for common income and withholding records
- better audit history and projection versioning
- notification or reminder hooks for estimated payments and year-end checks
- stronger test matrix for residency, sourcing, and projection regressions

## `1.0.0` First Complete Planning Release

Status: planned

Release bar:

- strong single-user yearly tax tracking for common W-2 and investment cases
- explainable federal and supported-state projections
- reliable handling of split-year residency and status changes
- practical planning support for withholding, estimated payments, and major
  tax-advantaged account choices
- stable docs, auditability, and production-ready operational safeguards

## Post-`1.0.0`

Candidates:

- treaty-aware NRA workflows
- Puerto Rico-specific planning flows
- more states and sourcing rules
- equity compensation, rental, self-employment, and foreign income support
- reminders tied to credit card open-bonus spending plans and tax cash-flow
  timing

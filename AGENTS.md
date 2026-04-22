# AGENTS.md

Use this file as the working contract for future Codex runs in this repository. Inspect first, then change. Prefer small, coherent edits that match the existing TanStack Start structure instead of broad cleanup passes.

## Repo Overview

- This is a TanStack Start + Vite application.
- Runtime and tooling:
  - React 19 + TypeScript
  - Vite + `@tanstack/react-start`
  - Tailwind CSS v4 with shadcn/ui-based components in `src/shared/ui`
  - Better Auth for auth
  - Cloudflare D1 for database
  - Cloudflare KV for key-value storage
  - Vitest + Testing Library for unit/component tests
- Package manager: `pnpm`

## Source Layout

- `src/routes`: file-based TanStack Router routes. `/_authed` gates authenticated pages. Keep route files focused on routing, loaders, and page composition.
- `src/features`: domain code by feature.
  - `auth`: login/signup flows, redirect helpers, current-user lookups
  - `account`: profile editing and avatar upload flow
  - `home`: marketing/homepage UI
- `src/shared`: cross-feature code only.
  - `config`: env/constants
  - `cloudflare`: Cloudflare API helpers
  - `server`: server-only helpers and route functions
  - `lib`: generic helpers and utilities
  - `ui`: shadcn/ui-based components
  - `components`: layout/branding components
- `src/routeTree.gen.ts`: generated files; do not hand-edit unless the task is explicitly about generated output

## Architecture Expectations

- Prefer feature-local code over expanding `src/shared`. If logic is only used by `account`, keep it under `src/features/account`.
- Keep UI and domain logic separated:
  - route files compose pages and loaders
  - `createServerFn` modules own server-side reads/writes
  - client components call server functions through `useServerFn`
  - schemas and parsing helpers stay close to the feature that owns them
- Preserve existing alias usage (`@/...`) and current naming style.
- Remove dead imports or clearly obsolete code when already in scope, but do not turn a focused fix into a repo-wide cleanup.
- Code only works on the sever side should never be imported into client code. And all server related code should be clearly marked as such and kept in `src/shared/server` or the relevant feature server folder (e.g. `src/features/account/server`).

## UI and UX Expectations

- Prefer shadcn/ui components before building custom primitives.
- When touching screens or shared controls, improve interaction quality:
  - add meaningful motion
  - use loading skeletons for route transitions and async sections
  - provide clear pending/disabled states for buttons, inputs, and submissions
- For forms, use TanStack Form and keep validation explicit and close to the owning feature.
- Avoid oversized feature files. Split hooks, schemas, server functions, and UI composition into smaller focused modules when the feature grows beyond a simple screen.
- Use Turnstile anywhere bot protection is appropriate, especially on account-creation or other public-facing submission flows. Development and local agent testing may use a documented bypass, but production paths should keep the protection in place.

## Server, Client, and Secrets

- Be strict about server/client boundaries:
  - Never leak any server-side secrets, or raw `process.env` access into client code.
  - Favor optimistic, local-first interaction design by default; do not block user-visible updates on server or database round trips unless correctness strictly requires it.
- Auth redirect behavior is intentional. Preserve the sanitized `next` redirect flow when touching auth or protected routes.

## Database and Schema Safety

- Treat schema changes as high-risk:
  - keep them tightly scoped
  - avoid casual reshaping of Supabase-managed/auth-backed tables
  - check related server functions and selectors for drift

## Validation Commands

- Relevant day-to-day commands:
  - `pnpm run typecheck`
  - `pnpm run lint`
  - `pnpm run test:unit`
  - `pnpm run build`
- Husky already enforces:
  - pre-commit: `npx nano-staged` and `pnpm run typecheck`
  - pre-push: `pnpm run lint:fix`, `pnpm run typecheck`, `pnpm run test`, `pnpm build`
- Repository-level expectation: after modifying TS files, run `pnpm test` when tests are available.

## Testing Expectations

- Prefer focused Vitest coverage near the code you touched.
- Add or update tests when you change:
  - pairing logic
  - realtime hooks
  - input validation/parsing
  - route-level behavior with auth or redirects
- For UI-only copy/layout tweaks, tests are optional unless behavior or accessibility changes.

## Change Scope Rules

- Inspect the relevant feature files before editing. Do not start by reshaping the repo.
- Keep changes tightly scoped to the feature or bug being addressed.
- Avoid broad refactors unless explicitly requested.
- Preserve current behavior unless the task is a bug fix or behavior change.
- If a helper is only useful in one feature, keep it there instead of promoting it to `shared`.

## Commits and Branches

- Keep commits small, coherent, and scoped to one logical change.
- Prefer conventional commits such as:
  - `feat(federal-tax): ...`
  - `fix(federal-tax): ...`
  - `refactor(federal-tax): ...`
  - `test(federal-tax): ...`
  - `chore(federal-tax): ...`
- Do not mix unrelated UI cleanup, schema changes, and feature logic changes in a single commit unless they are inseparable.

- When work naturally separates, use multiple commits instead of one large catch-all commit.
- Each commit message should make sense on its own, and commit bodies should use short bullet points for the important changes.

- Do not assume `main` is always the correct base branch.
- Use the branch requested in the task or the current active integration branch.

- For local integration work, prefer a normal merge over rebasing or rewriting history unless there is a concrete reason not to.
- When renaming or merging branches, report exactly what was renamed, what was merged, and the resulting local branch state.

- Before presenting work as ready, state clearly:
  - what commits were created
  - what branch the work is on
  - what validation passed
  - whether any known unrelated failures remain

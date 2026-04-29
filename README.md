# ClearPay — Take-Home Exercise

Welcome, and thank you for spending time on this. This exercise asks you to build a small but real slice of a multi-role expense-reimbursement platform called **ClearPay**.

We are not testing how fast you type. We are testing how you think about types, state, authorization, testing, and the trade-offs of working with an AI coding assistant on a tight clock.

---

## What you are building

**ClearPay** is an internal tool where employees submit expense reports and approvers review them. A report moves through a state machine (`DRAFT → SUBMITTED → APPROVED | REJECTED → PAID`), every transition is recorded in an immutable audit log, and totals are summed with Decimal-safe math.

The full functional spec is in **[SPEC.md](./SPEC.md)** — read that first.

---

## Tech stack (mandatory)

The starter scaffold is wired up so you can drop straight into the stack we use in production:

| Layer | Tool | Why |
|---|---|---|
| Monorepo | **Turborepo + pnpm workspaces** | Shared types between API and web |
| Language | **TypeScript (strict)** | No `any`, no `as` assertions |
| API | **NestJS 10** | Module / controller / service / DTO split |
| Validation | **class-validator** on DTOs at the controller boundary | |
| Web | **React Router v7** (framework mode) | Server `loader` + `action`, `<Form method="post">` |
| Styling | **Tailwind CSS** | Utility classes; meet WCAG 2.2 AA |
| DB | **PostgreSQL 16 + Prisma** | Schema lives in `packages/db` |
| Money | **decimal.js** | Never store money as `number` |
| Tests | **Jest** for API services + **Playwright** for UI journeys | We do not unit-test React components — exercise them through Playwright |

You may not swap any of these. If something feels missing (a logger, a form library, a UI kit) you may add it — note the choice in your `NOTES.md`.

---

## Scope (what to build today)

Aim for **6–8 hours**, including reading and writing notes. The "must-have" list is what we score against; the "stretch" list is only if you finish early.

### Must-have

- **Auth**: email + password sign-up / sign-in, session cookie, two roles (`EMPLOYEE`, `APPROVER`). Seed at least one of each.
- **Prisma schema**: `User`, `ExpenseReport`, `ExpenseLineItem`, `AuditEvent`, with the state enum and indexes on hot lookups.
- **API endpoints (NestJS)**:
  - `POST /reports` — create draft (employee)
  - `PATCH /reports/:id` — edit draft (owner only, while `DRAFT`)
  - `POST /reports/:id/submit` — `DRAFT → SUBMITTED`
  - `POST /reports/:id/decision` — approve or reject with a note (`SUBMITTED → APPROVED | REJECTED`); approver may not decide their own report
  - `GET /reports` — role-aware (employees see own; approvers see anything `SUBMITTED`)
  - `GET /reports/:id` — detail with line items + audit trail
- **Web app (React Router v7)**:
  - `/sign-in`, `/sign-up`
  - `/reports` — list, role-aware
  - `/reports/new` — create draft with line items
  - `/reports/:id` — detail; submit / approve / reject buttons gated by role + state
  - Tailwind-styled, semantic markup, keyboard accessible
- **Tests**:
  - At least **3 Jest service-level tests** — happy path + one forbidden transition + one authorization rule.
  - At least **1 Playwright journey** — employee submits, approver approves, employee sees the new state.

### Stretch (only if time)

- File upload for receipts (local disk is fine)
- CSV export of approved reports
- Pagination on `/reports`
- Real-time toast on approval (SSE)

---

## Suggested time budget

| Slice | Time |
|---|---|
| Read SPEC, sketch schema + state machine | 30 min |
| Prisma schema + auth scaffolding | 60 min |
| API endpoints + service tests | 120 min |
| Web routes + forms | 120 min |
| One Playwright journey | 45 min |
| Write `NOTES.md`, polish, commit | 30 min |

If you fall behind, **cut scope, do not cut tests**. We would rather see a smaller, fully-tested slice than a sprawling, half-tested one.

---

## AI tools — encouraged, but show your work

You are encouraged to use Claude Code, Cursor, Copilot, or ChatGPT. Most of our team does. **What we want to see is your judgment**, not raw typing speed.

In your submission, please include a `NOTES.md` with:

- Two or three non-trivial prompts you used and why
- One or two AI suggestions you **rejected** and why
- Any place where the AI got something subtly wrong that you had to correct

Submissions where it's obvious the candidate pasted AI output without reading it score poorly on the "AI collaboration" axis.

---

## How we evaluate

The full rubric is in **[EVALUATION.md](./EVALUATION.md)**. The short version:

| Dimension | Weight |
|---|---|
| Architecture & monorepo hygiene | 15% |
| Type safety | 15% |
| State-machine correctness & authorization | 15% |
| TDD evidence (commit history) | 15% |
| Frontend UX & accessibility | 15% |
| Database modeling | 10% |
| AI collaboration (`NOTES.md`) | 10% |
| Communication (your README) | 5% |

---

## Getting started

See **[SETUP.md](./SETUP.md)** — should take ~10 minutes from a clean machine.

```bash
pnpm install
pnpm db:migrate
pnpm dev
```

You'll need a Postgres instance reachable at the `DATABASE_URL` in your `.env`. The simplest path is Docker — e.g. `docker run --name clearpay-postgres -e POSTGRES_USER=clearpay -e POSTGRES_PASSWORD=clearpay -e POSTGRES_DB=clearpay -p 5433:5432 -d postgres:16`. You can also run the apps themselves in containers if you prefer; a local Node + pnpm workflow is fine too.

---

## Submitting

1. Push to a private GitHub repo and add the email we sent you as a collaborator.
2. Include a top-level `SUBMISSION.md` (a short README of what you actually built — what's done, what's not, known issues, decisions).
3. Include `NOTES.md` (AI usage notes — see above).
4. Make sure `pnpm install && pnpm db:migrate && pnpm dev` works on a fresh checkout.
5. Commit history matters — small, focused commits are better than one giant "initial implementation".

Good luck — we're looking forward to reading your code.

# ClearPay — Evaluation Rubric

This is the rubric we score against. We're sharing it so expectations are transparent — there are no trick questions.

Each dimension is scored 0–4. Weights below convert to a final score.

| Dimension | Weight | 0 | 2 | 4 |
|---|---|---|---|---|
| **Architecture & monorepo hygiene** | 15% | Apps reach into each other's source; no shared types | Workspaces wired but shared types live in `apps/*` | Clean Turbo graph, shared types in `packages/*`, no cross-app imports, sensible `tsconfig` references |
| **Type safety** | 15% | `any` / `as` everywhere, DTOs unvalidated | Some boundary validation, `any` only in seams | Strict mode honored; DTOs validated with class-validator; no `any` or assertions; explicit return types on exports |
| **State-machine correctness & authorization** | 15% | Forbidden transitions allowed; auth checks only on controllers | Some forbidden transitions blocked; mixed enforcement | All forbidden transitions rejected with clear errors; auth checks live in the service layer; "approver decides own report" rejected |
| **TDD evidence** | 15% | One commit, no tests, or tests added at the end | Some tests, mostly after the code | Commit history shows tests landing with or before code; tests are behavior-driven (mock the repository, not Prisma); state-machine rules are tested |
| **Frontend UX & accessibility** | 15% | Forms broken, no error states, color-only signals | Forms work, basic styling, partial keyboard support | Idiomatic loaders/actions, form errors associated with inputs, full keyboard navigation, visible focus, status badges have text labels |
| **Database modeling** | 10% | Money as `Float`, no indexes, missing relations | Reasonable schema, some indexes | `Decimal` for money, indexes on `status` and `submitterId`, sensible foreign keys, append-only audit table |
| **AI collaboration (`NOTES.md`)** | 10% | No notes or "I used Claude for everything" | Notes describe a few prompts | Notes show critical thinking — prompts include context, suggestions were rejected with reasoning, AI mistakes caught and corrected |
| **Communication (`SUBMISSION.md`)** | 5% | Empty or "see code" | What's done, what's not | What's done, what's not, decisions made, trade-offs, what you'd do with another day |

## Auto-fail conditions

We won't score the rubric if any of these are true:

- `pnpm install && pnpm db:migrate && pnpm dev` does not work on a fresh checkout
- Passwords stored in plaintext
- Authorization missing entirely (any signed-in user can act on any report)
- The exercise was clearly copy-pasted from a public template without adaptation

## What we are explicitly **not** scoring

- Visual polish beyond accessibility minimums
- Number of features beyond the must-have list
- Bundle size, lighthouse scores, perf
- Whether you used Cursor vs Claude vs Copilot — pick whatever you're fastest in

## Calibration

A "great" submission completes the must-have list, has a clean commit history with tests landing alongside code, scores 3+ on every dimension, and includes a thoughtful `NOTES.md`. That's roughly 85% — we don't expect 100%. We expect signal.

A "fail" submission either trips an auto-fail or scores 1 or below on more than two dimensions.

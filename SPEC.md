# ClearPay — Functional Spec

This is the product brief. Treat it the way you'd treat a Linear ticket from a PM: requirements are firm where stated, but you own the implementation choices.

## Users and roles

Two roles, set at sign-up time:

- **`EMPLOYEE`** — submits expense reports
- **`APPROVER`** — reviews submitted reports and approves or rejects them

A user has exactly one role. Don't model role hierarchies. Don't model "admins". The seed script must create at least one user of each role.

## Domain entities

| Entity | Notes |
|---|---|
| **`User`** | id, email (unique, case-insensitive), hashed password, role, createdAt |
| **`ExpenseReport`** | id, submitterId, title, status (enum), submittedAt, decidedAt, decidedById, decisionNote, createdAt, updatedAt |
| **`ExpenseLineItem`** | id, reportId, category (enum: `TRAVEL`, `MEALS`, `LODGING`, `SUPPLIES`, `OTHER`), description, amount (Decimal), incurredOn (date) |
| **`AuditEvent`** | id, reportId, actorId, eventType (enum: `CREATED`, `UPDATED`, `SUBMITTED`, `APPROVED`, `REJECTED`, `PAID`), payload (JSON), createdAt |

`ExpenseReport.status` enum: `DRAFT`, `SUBMITTED`, `APPROVED`, `REJECTED`, `PAID`.

## State machine

```
       create
         │
         ▼
      ┌─────┐   submit   ┌──────────┐
      │DRAFT│ ─────────► │SUBMITTED │
      └─────┘            └──────────┘
                          │        │
                  approve │        │ reject
                          ▼        ▼
                     ┌────────┐ ┌────────┐
                     │APPROVED│ │REJECTED│
                     └────────┘ └────────┘
                          │
                   mark   │  (manual; out of scope to implement
                   paid   │   the trigger UI, but the transition
                          ▼   APPROVED → PAID must exist in the
                       ┌────┐ service layer + audit log)
                       │PAID│
                       └────┘
```

Forbidden transitions must throw a clear, typed error. Examples:

- Editing a report that is not `DRAFT` → reject
- Submitting a non-`DRAFT` report → reject
- Deciding (approve/reject) anything that is not `SUBMITTED` → reject
- An employee acting on a report they don't own → reject (`403`-equivalent)
- An approver deciding their own report → reject

## Validation rules

- `title`: 1–120 chars, trimmed
- Each line item amount: positive, max 2 decimal places, max 100,000.00
- A report must have **at least one** line item before it can be `SUBMITTED`
- `decisionNote` required when rejecting; optional when approving
- Email: standard email format; lowercase before storing
- Password: min 10 chars; you may add complexity rules if you'd like — note them in `NOTES.md`

## Authorization rules

Authorization belongs in the **service layer**, not only on the controller. We will check.

- Only the report's `submitterId` can `PATCH` or `submit` a draft.
- Only `APPROVER`s can call `decision`. They cannot decide their own reports.
- `GET /reports` is role-aware:
  - `EMPLOYEE` sees only their own reports (any status).
  - `APPROVER` sees all reports in `SUBMITTED` status, plus any reports they have decided on (so they can scroll back).
- `GET /reports/:id` — same visibility as the list, plus the submitter can always see their own.

## Audit log

Every state transition writes a row to `AuditEvent`:

- `CREATED` when a draft is created
- `UPDATED` when a draft is edited
- `SUBMITTED`, `APPROVED`, `REJECTED`, `PAID` on the corresponding transitions

The audit log is append-only. No update or delete endpoints.

## API surface

All endpoints under `/api`. JSON in / JSON out. Use HTTP status codes properly (`401` for unauthenticated, `403` for forbidden, `409` for state-machine violations, `422` for validation).

```
POST   /api/auth/sign-up        { email, password, role }
POST   /api/auth/sign-in        { email, password }
POST   /api/auth/sign-out
GET    /api/auth/me

POST   /api/reports             { title, lineItems? }
GET    /api/reports
GET    /api/reports/:id
PATCH  /api/reports/:id         { title?, lineItems? }   # full replacement of lineItems is fine
POST   /api/reports/:id/submit
POST   /api/reports/:id/decision  { decision: 'APPROVE' | 'REJECT', note? }
```

You may add other endpoints if you need them for the UI. Document them in `SUBMISSION.md`.

## Web routes

```
/sign-in
/sign-up
/reports          → list (role-aware)
/reports/new      → create draft + add line items
/reports/:id      → detail; show audit trail; show submit / approve / reject buttons gated by role + state
```

The list view should show, at minimum: title, submitter (for approvers), status badge, total amount, last activity.

The detail view should show the audit trail in chronological order with actor names.

## Accessibility

- All interactive controls reachable by keyboard
- Visible focus styles (don't strip them with Tailwind's `focus:outline-none` without replacement)
- Form fields associated with `<label>`s
- Error messages programmatically associated (`aria-describedby` or similar) with their inputs
- Status badges have a text label, not just color

We will tab through the app during review. Color alone is not enough.

## Out of scope

These are explicitly out of scope. **Do not implement them.** If you have time, see the stretch list in the README.

- Email notifications
- Real receipt OCR / file storage in cloud (local disk is fine for stretch)
- Multi-currency
- Approval chains / multiple approvers
- Soft delete / archiving
- Real-time collaboration

## Edge cases worth thinking about

You don't need to solve all of these — but if you have time, the polished submissions handle them:

- Two approvers race to decide the same report. What happens?
- An employee tries to PATCH a report mid-submission.
- A user signs in on two tabs and the session cookie is rotated.
- Line items with a sum just over the max — where do you cap?
- Decimal rounding when summing 100 line items.

Pick one or two to handle and note your choice in `SUBMISSION.md`.

# API integration tests

Put `*.integration.spec.ts` files here. Pattern:

1. Build a NestJS test module with the real modules under test.
2. Connect to a real (test) Postgres — not mocks. Wipe state in `beforeEach`.
3. Hit endpoints via `supertest`.
4. Assert on HTTP status + response body.

Co-locate **service-level** behavior tests with the service file
(`reports.service.spec.ts` next to `reports.service.ts`). Reserve this
directory for cross-module integration tests that exercise the full DI graph.

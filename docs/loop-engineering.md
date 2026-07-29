# Loop Engineering Protocol

How Claude Code should work through any feature or change in this repo. Two loops, combined: a **TDD loop** for business logic, and a **spec/acceptance loop** for whole features. Neither is optional — passing tests without meeting acceptance criteria, or meeting criteria manually without tests, is not "done."

---

## The Protocol

For any non-trivial change:

1. **Read the spec.** Find (or write, if missing) the feature's acceptance criteria — see template below.
2. **Write/update tests first**, at the layer the change actually lives in:
   - Business logic (hierarchy resolution, search filtering, permission checks, auth) → Rust unit/integration tests in `db`/`api`
   - New/changed data contract → update `utoipa` annotations, regenerate the TS client, let `tsc` surface every call site affected
   - New/changed user-facing flow → a Playwright scenario expressing the acceptance criteria
3. **Implement** the minimum needed to pass what you just wrote.
4. **Run the full verification chain** (below) — not just the tests for the file you touched.
5. **Fix until clean.** Do not stop at "tests I wrote pass" — the whole chain must be green.
6. **Report** what changed, what was verified, and any acceptance criteria that couldn't be automated (rare — flag and explain why).

A feature is done when its acceptance criteria pass end-to-end, not when the code compiles.

---

## Verification Chain

**Backend (`api/`)**
```bash
cargo check
cargo clippy --all-targets -- -D warnings
cargo test
```

**Frontend (`web/`)**
```bash
npm run generate:api-types   # re-sync contract first — catches drift immediately
npm run typecheck
npm run lint
npm run test
```

**Cross-cutting (whenever a user-facing flow changed)**
```bash
docker compose up -d postgres redis api web
npm run test:e2e             # Playwright against the real running stack
```

Claude Code should run the relevant subset for the layer(s) touched, and the full chain (including e2e) before reporting a feature complete.

---

## Feature Spec Template

Every feature spec (in a PR description, an issue, or a scratch note) should include:

```markdown
## Feature: <name>

### Acceptance Criteria
- [ ] Given <context>, when <action>, then <observable outcome>
- [ ] ...

### Out of scope
- <explicitly excluded behavior, to prevent scope creep during implementation>

### Verification
- Unit/integration: <what gets tested at the db/api layer>
- E2E: <the Playwright scenario(s) that prove the criteria, if user-facing>
```

Example — the core speed requirement:

```markdown
## Feature: Fast cocktail creation

### Acceptance Criteria
- [ ] Given a logged-in user on the create-cocktail screen, when they fill in name,
      method, glassware, ice (chips), and 3 ingredient lines via keyboard only,
      then the spec saves successfully in under 60 seconds of interaction time.
- [ ] Given ingredient autocomplete is invoked, then results appear in under 200ms.

### Verification
- E2E: `web/e2e/create-cocktail-speed.spec.ts` — scripted interaction with timing
  assertions against both the 60s and 200ms budgets.
```

---

## Why This Combination

- **TDD loop** gives Rust's compiler + `sqlx`'s compile-time query checks a tight, cheap-to-run feedback loop for correctness at the logic/data layer — most mistakes never reach a running test.
- **Spec/acceptance loop** guards against the failure mode of an agent optimizing for "tests pass" while missing the actual user-facing requirement (e.g. correct data, wrong timing; correct timing, wrong data).
- The **contract sync step** (`generate:api-types` before `typecheck`) is what keeps the two-language split from silently drifting — it converts a backend change that breaks the frontend into an immediate, local build failure instead of a bug discovered later.

---

## Definition of Done Checklist

- [ ] Acceptance criteria written or already existed
- [ ] Tests written before/alongside implementation, not after as an afterthought
- [ ] Full verification chain green (not just the touched package)
- [ ] Contract regenerated if the API surface changed, and frontend compiles against it
- [ ] No new `unwrap()`/`expect()`, no new `any` types, no hand-edits under `generated/`
- [ ] Mix Masters Classics / system-org invariants unaffected unless the change is specifically about them

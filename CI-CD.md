# CI/CD

GitHub Actions validates changes; Vercel remains the only deployment owner.
No deployment token or production credentials are needed in GitHub Secrets.

## Checks

`.github/workflows/ci.yml` runs on pull requests targeting `main`, pushes to
`main`, and manual dispatch. Node comes from `.nvmrc`; npm is pinned to 12.2.2.

- **Quality, tests and build:** installs all three lockfiles with `npm ci`, then
  runs architecture boundaries, ESLint (zero warnings), all TypeScript configs,
  Stylelint, Prettier, Jest, server HTTP/unit tests, isolated MongoDB integration
  tests, both production builds and artifact validation.
- **Cypress:** installs only the client, caches npm and the Cypress binary,
  starts Vite, waits for readiness, and runs all specs in Chrome. Each spec runs
  in a fresh browser process to avoid an observed runner crash between specs;
  any failure stops the job. Failure
  screenshots are retained for seven days. Existing specs mock API/auth and
  import Vite source fixtures; they are not live-provider acceptance tests.
- **CI Required:** succeeds only when both jobs succeed, including after a
  dependency fails or is skipped. Keep this name stable in external settings.

MongoDB integration tests spawn their own temporary database using the pinned,
SHA-256-verified MongoDB 8.0.17 Ubuntu binary. They never use Atlas. No migrations,
Telegram delivery, Clerk production sessions or paid AI requests run in CI.
The quality job skips the unused Cypress binary download. npm caches are keyed
by lockfiles; `node_modules` is not shared between jobs. All checks run for every
change to keep this small repository's configuration straightforward.

Actions are pinned to release commit SHAs. Permissions are `contents: read`,
checkout does not retain credentials, and each job has a timeout. New runs
cancel older runs of the same event/ref. No privileged `pull_request_target`
workflow executes untrusted PR code.

## Enable main protection (manual)

After the first workflow run, open GitHub Settings → Rules → Rulesets and create
an active branch ruleset for `main`:

1. Require a pull request before merging.
2. Require **CI Required**, selecting GitHub Actions as the expected source.
3. Require branches to be up to date before merging.
4. Block force pushes and branch deletion; keep bypass permissions restricted.
5. Require a reviewer if a collaborator is available. A solo author cannot
   approve their own PR, so do not create an impossible approval requirement.

Do not enable merge queue without adding and validating a `merge_group` trigger.

## Enable gated Vercel releases (manual)

The YAML alone does **not** gate Vercel. Before relying on automatic releases:

1. Confirm Vercel Git Integration points to this repository and production
   branch `main`. Keep the existing root build configuration.
2. In Settings → Build and Deployment → Deployment Checks, add the GitHub
   check **CI Required**. Keep automatic production domain assignment enabled.
3. Confirm the installed npm version in a Vercel build is 12.2.2; the manifest's
   `packageManager` field by itself is not an installation command.
4. Keep one deployment owner: do not add a deploy hook or a second GitHub CLI
   deployment workflow. Restrict manual/Force Promote permissions.

Vercel may build while CI runs; production traffic moves only after the required
check passes for that deployment's commit. The `push` run checks the actual
`main` commit, rather than relying only on the PR merge-ref result. A cancelled
or failed CI run must leave its deployment unpromoted. Check this in the dashboard
when enabling the gate. If Deployment Checks are unavailable for the account,
do not assume branch protection alone gates post-merge releases; keep releases
manual until an alternative is agreed.

See [Vercel Deployment Checks](https://vercel.com/docs/deployment-checks).

## Environment and previews

Keep application secrets in Vercel's environment settings, scoped separately to
Production and Preview: `MONGODB_URI`, `CLERK_SECRET_KEY`, optional
`OPENAI_API_KEY`, `TELEGRAM_BOT_TOKEN`, and `PRODUCT_NOTIFICATIONS_CRON_SECRET`.
Configure the matching Clerk publishable keys and other settings described in
`server/.env.example` and `client/.env.example`. Never put secrets in `VITE_*`:
those values are included in the public browser bundle. For this same-origin
deployment, leave `VITE_API_URL` empty.

PR previews can use Vercel Git Integration, with a separate database and Clerk
test instance. Disable outbound notifications and paid AI unless deliberately
testing them. Review untrusted/fork PRs before allowing secret-bearing previews.
The GitHub CI itself needs no secrets and does not use previews.

## Rollback

In Vercel, select a previously working production deployment and use Instant
Rollback. Verify the homepage and catalog afterward. `/api/health` alone does
not prove that database queries work. Rollback changes the application version,
not MongoDB data or environment settings. Avoid automatic destructive migrations.
After rollback, verify auto-assignment status before resuming releases; restore
normal promotion only for a checked commit. Do not Force Promote a failing build.

See [Instant Rollback](https://vercel.com/docs/instant-rollback).

## Verify and troubleshoot

Locally, select the project Node/npm versions, run `npm ci` and
`npm run install:apps`, then:

```sh
npm run check:architecture
npm run lint
npm run typecheck
npm run lint:styles
npm run format:check
npm test
# Set MONGODB_TEST_BINARY to an installed local mongod executable first.
npm run test:mongodb
npm run build
npm run check:build
```

For Cypress, start `npm --prefix client run dev` in a separate terminal with
`VITE_API_URL` and `VITE_CLERK_PUBLISHABLE_KEY` empty, then run
`npm --prefix client run test:e2e -- --browser chrome`. No production API is needed.
To reproduce the CI's isolated browser processes, run
`node client/scripts/run-e2e-ci.cjs` instead. Use a clean checkout without local
`.env` files for parity with CI: Windows PowerShell can remove an environment
variable when assigning an empty string, allowing Vite to load the local value.

Open a PR and verify both jobs and CI Required. Introduce a temporary type error
on that PR branch: CI must fail and merging must be blocked. Remove the error
and rerun. With explicit release authorization, verify in Vercel that a pending
or failing check prevents promotion, and a successful check releases the matching
`main` SHA. Test two successive pushes to confirm an older cancelled run cannot
publish stale code. Do not intentionally break production to test the gate.

Inspect the failing Actions step before retrying; do not disable tests to get a
green badge. If local NVM reports `NVM4306`, repair or reinstall the trusted npm
installation through your normal toolchain process. If native modules cannot
load, a successful clean installation is needed before judging test results.

Later improvements, only when needed: Dependabot for npm/actions, a read-only
deployed catalog smoke test, and test-duration-based splitting. Update pinned
action SHAs and MongoDB checksums deliberately when upgrading them.

## Initial local validation — 2026-12-07

Clean `npm ci` succeeded for all three lockfiles in isolated temporary folders.
ESLint, TypeScript, Stylelint, Prettier, architecture checks, both builds, build
artifact validation and actionlint passed. Jest passed 379 tests. The isolated
Cypress launcher passed all 58 tests in eight specs.

After fixing request cancellation, the server suite passed 80 tests and MongoDB
8.0.17 integration passed all 29. The product service now returns a safe
`AbortError` immediately on cancellation, keeps forwarding the signal to the
driver, removes its abort listener, and handles late driver rejection. A new
regression test covers cancellation before a slow query settles; the previously
conflicting unit expectation now requires the same safe error as integration
tests. Server lint, typecheck, build, artifact checks and formatting passed again.

The first local Cypress run also exposed a Chrome runner crash between specs,
addressed by the isolated CI launcher, and a catalog scroll assertion failure at
1280px. All 23 catalog tests passed on the subsequent run with client environment
values explicitly isolated from local `.env` files. CI must remain blocking when
a required test fails; these results are not
evidence of a green GitHub run. No GitHub ruleset or Vercel production settings
were changed as part of the local implementation.

The clean installs reported existing dependency audit findings: client 27
(including one high and one critical), server 10 (including one high and one
critical). These counts can overlap and change with advisory updates. Review
`npm audit` separately before updating dependencies; no automatic force-fix was
applied during CI setup.

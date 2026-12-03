# Skillora cloud release

## Infrastructure

- GitHub: https://github.com/BitWolf-Technologies/skillora
- Render workspace: My Workspace; three free Node web services in Singapore.
- Next.js dashboard, Express API, and Flutter Web browser demo are independently built from `main`.
- Atlas: dedicated Skillora project, `skillora-demo` free AWS Singapore cluster, database `skillora`.
- Application database user has readWrite permission only on `skillora`, scoped to that cluster.
- All database credentials remain in Render secrets. Browser clients use same-origin API proxies and secure HttpOnly session cookies.

## Reproducible deployment

Import the root `render.yaml` as a Blueprint, review the three services, and provide MONGODB_URI securely when approving its initial sync. The generated DEMO_PASSWORD is a secret; public visitors use the role picker without needing a password.

The API runs the compiled idempotent migration before listening. Each visitor receives a separate seeded workspace through Try Live Demo; a global shared seed is unnecessary. Render references supply exact public hostnames to API origin checks and frontend proxies. Automatic redeploys wait for GitHub checks to pass.

The Flutter service builds with the pinned Flutter SDK using `scripts/build-flutter-web.sh` and serves it with `scripts/serve-mobile.mjs`. This server proxies /api to Express over HTTPS and serves bundled original course media/resources. It avoids cross-site browser cookie restrictions.

Use Render's environment editor for secrets and its logs for operational errors. For changed Blueprint fields, commit, push, review the plan, and apply the sync. The Blueprint remains the source of truth for non-secret configuration.

## Operations and limitations

Free Render services sleep when idle; initial requests can take longer. Atlas free storage is limited. Run `npm run db:cleanup` against this dedicated database regularly to remove expired visitor records; workspace expiry alone does not cascade to tenant collections. Follow docs/BACKUP_RECOVERY.md for backup guidance if present, and the backup section in README.md. Free-tier backups require an external scheduled export; managed backups and restore rehearsals have not been provisioned by this release.

Native Android/iOS builds are outside this hosting release.

## Verified release — 2026-12-03

- Web: https://skillora-web-bw.onrender.com
- Flutter: https://skillora-mobile-bw.onrender.com
- API readiness: https://skillora-api-bw.onrender.com/api/health
- Atlas management (account access required): https://cloud.mongodb.com/v2/6b1160971a7aa70e9d4d96c4#clusters
- Render Blueprint: https://dashboard.render.com/blueprint/exs-dc8nioff3r2c73feuh50
- Passing quality gates: https://github.com/BitWolf-Technologies/skillora/actions/runs/47127741376
- Application commit: `874b9980773ce5aaa45e0da2227dd0b1d1aac4d1`.

All three Render deployments reached `live`. The current Blueprint plan reports no infrastructure changes. The API origin-host values were explicitly resolved after the initial failed web build; they match the Blueprint's service references. Atlas allows Render Singapore outbound ranges 74.220.52.0/24 and 74.220.60.0/24, rather than public access from every address.

The Blueprint summary still retains `error` from its initial failed sync. Its latest no-changes plan and the three successful service deployment records are the verified current state; consult each service's Deploys page when checking release health.

Remote CI passed lint, TypeScript, the production dependency audit (zero vulnerabilities), Render schema validation, 23 unit/API tests, all three browser workflows, Flutter analysis/unit/widget tests and both frontend production builds.

All three Playwright workflows passed against the live public web origin and Atlas. They exercised instructor course publishing; student discovery/enrollment; original video playback; saved bookmarks; lesson completion; a server-graded 100% quiz; instructor monitoring; admin category/content-report actions; certificate download/reference verification; persisted results after reload; mobile layout/profile validation; dark mode and keyboard dialog dismissal.

The live Flutter JavaScript build passed a real-browser student-dashboard and session-reload check at 390px with no page errors or horizontal overflow. Separate live API checks verified readiness, secure HttpOnly SameSite cookies, validation, rejected untrusted origins, distinct visitor workspaces, cross-workspace read rejection and blocked student editing. These checks create only fictional visitor workspaces, which expire after 24 hours.

Initial Linux dependency and CI server-cleanup failures were corrected before this release. The application commit passed all gates; later documentation-only commits do not change the deployed application.

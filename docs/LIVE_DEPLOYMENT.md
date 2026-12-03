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

Cloud release verification and final public URLs are recorded below after the services are live. Native Android/iOS builds are outside this hosting release.

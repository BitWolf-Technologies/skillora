# Backup and recovery

Use a dedicated demonstration database. Never point local seed, reset, cleanup or tests at a business production database.

## Backup policy

Enable a backup option supported by the chosen Atlas tier and define retention with the owner. Atlas backup capabilities differ by deployment tier; use the current [Atlas backup/restore reference](https://www.mongodb.com/docs/atlas/backup-restore-cluster/) rather than assuming every cluster provides point-in-time restore. Keep encrypted exports in a restricted location if using MongoDB Database Tools. Do not commit exports or connection strings.

For a database-scoped manual export, use mongodump with the URI supplied securely through your shell environment and archive/gzip options. For a consistent replica-set-wide backup while writes continue, evaluate mongodump --oplog using the current Database Tools documentation and permissions; it cannot simply be combined with every scoped export option. Alternatively pause writes for a maintenance export or use Atlas snapshots.

Record the application commit, migration version, backup timestamp, target database and retention policy. Treat fictional demo data as disposable; the simplest recovery can be a new empty database, migration and freshly generated visitor workspaces. The original seed generator is version-controlled.

## Recovery rehearsal

1. Restore to a **new isolated database/cluster**, never overwrite the live one during a drill.
2. Restrict restore credentials and network access. Keep the restored service offline until session and tenant expiry have been reviewed.
3. Run npm run db:migrate to verify required indexes and inspect the Migration collection.
4. Verify compound unique indexes, course/category/instructor references, enrollment ownership, progress lesson IDs, quiz references and certificate uniqueness.
5. Revoke restored sessions before opening the service. Run npm run db:cleanup to remove expired/orphaned tenant data.
6. Execute the learner → lesson → quiz → progress → instructor workflow and a cross-tenant authorization check.
7. Switch the backend URI only after validation; keep a rollback configuration until the cutover is confirmed.

Workspace TTL can delete its parent before dependent records. Daily cleanup explicitly deletes expired/orphaned records in every tenant collection. Expiry is also checked during authentication, so cleanup timing does not grant continued access.

Recovery-time and recovery-point objectives require a hosting/backup agreement and are not claimed by this demonstration. A documented recovery procedure is not evidence that a cloud restore drill has been performed.

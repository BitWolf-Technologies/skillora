# Development progress

## Sidebar scrolling update — 2026-12-04

- Enabled vertical scrolling within the fixed sidebar and prevented sidebar content from shrinking on short screens. Scroll containment keeps scrolling at the sidebar's boundary from moving the page.
- Added a browser regression covering short desktop and mobile viewports, reaching the footer by scrolling, and keyboard access to profile settings.
- Verified: local lint, type checking and production build passed; GitHub Actions run 47383248778 passed all quality gates, including all four browser workflows. Render web deployment dep-dc9f6ouc6qcc73fepqf0 reached live on commit 1a45e09.
- The focused regression passed against https://skillora-web-bw.onrender.com at 1280×500 and 390×500 (20.4 seconds): independent scrolling, visible footer controls and keyboard navigation to profile settings.

## Completed features

- Updated the web and Flutter theme on 2026-12-01: Vibrant Violet #7C3AED, Deep Purple #4C1D95, Amber Yellow #FBBF24, Soft Lavender #F5F3FF and Dark Violet #2E1065. Dark mode uses readable companion tones.
- Palette verification: web/API lint and type checks, Flutter analysis, and both frontend production builds passed. The running web preview's computed theme variables match all five requested colours.

- Next.js learner workspace: onboarding/demo access, personalized dashboard, catalog/category search, filtering/sorting/pagination, course detail/enrollment, resume learning, video/text lessons, resources, bookmarks, timed assessments, feedback/history, progress, certificates, notifications and profile.
- Instructor workspace: authorized course creation/editing, modules/lessons/resources, quiz builder, draft/published state, learner records, completion/score reporting and question difficulty.
- Administrator workspace: users/roles/access status, categories, course review, platform analytics and content reports.
- Flutter learner app using Material 3, Riverpod, GoRouter, Dio, secure native token storage, browser cookie restoration, theme preferences, learning charts and portable management insights.
- Express/Mongoose REST API with server sessions, bcrypt, Zod validation, tenant/role/ownership checks, CSRF/origin controls, rate limits, Helmet, transactional business operations and audit logs.
- Seeded private workspaces with 200 students, 12 instructors, 20 courses, 8 categories, 120 original sample lessons and 50 quizzes. Safe reset, session revocation, expiry and orphan cleanup.
- Original course artwork, branded launcher icons, captioned H.264 introduction, practice worksheet and bundled licensed typography.
- Migration/seed/cleanup commands, API and architecture documentation, backup/recovery procedures, Render Blueprint, API Dockerfile, Vercel/Atlas/mobile deployment instructions and GitHub Actions.

## Under development

- None. Implementation and local release verification are complete.

## Remaining features

- No application feature implementation is pending. Public hosting and native binary validation require the deployment environments documented below.

## Discovered and resolved issues

- Resolved dependency setup stalls using the available MongoDB binary and Flutter cache; disabled automatic MongoDB download during package installation.
- Fixed ambiguous browser selectors and Flutter navigation/scroll timing in integration tests.
- Updated Flutter 3.50 Material imports and SDK constraints; corrected screen syntax and lifecycle issues.
- Fixed video disposal during lesson changes, result/next-lesson scrolling, session-expiry handling and account-specific cache invalidation.
- Added progress invalidation when returning from a quiz using Back navigation.
- Replaced per-enrollment reporting queries with grouped database aggregations.
- Locked category/course writes to protect reference and enrollment consistency during concurrent changes.
- Restricted foreign instructor draft previews and removed lesson bodies from bookmark DTOs.
- Fixed local replica-set restarts with a stable name/port and persistent data directory; verified existing sessions and learning records after a full restart.
- Bundled the official licensed Roboto fallback in the application to avoid a missing local SDK asset. Replaced unsupported decorative glyphs with bundled Material icons.

## Testing results

| Check                                 | Actual result                                                                                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web/API lint                          | Passed                                                                                                                                                |
| Web/API TypeScript                    | Passed                                                                                                                                                |
| Vitest/Supertest                      | 23 passed against an independent real MongoDB replica set                                                                                             |
| Playwright                            | 3 passed: author/publish/learn/certificate; student/instructor/admin workflow with actual video playback; mobile layout/profile/theme/keyboard dialog |
| Flutter analysis                      | Passed, no issues                                                                                                                                     |
| Flutter unit/widget                   | 4 passed                                                                                                                                              |
| Flutter real API integration          | Passed: discover/enrol/complete lesson, score 100%, return to 22% calculated progress                                                                 |
| Express and Next.js production builds | Passed                                                                                                                                                |
| Flutter JavaScript production build   | Passed with local engine assets, branded icons, bundled fonts and licenses                                                                            |
| Compiled Flutter browser smoke        | Passed: student dashboard rendered, zero runtime errors, zero external requests, no horizontal overflow at 390px                                      |
| Production dependency audit           | 0 vulnerabilities                                                                                                                                     |
| Render Blueprint                      | Passed current official JSON-schema validation                                                                                                        |
| Local restart persistence             | Passed: saved session and calculated progress survived web/API/database restart                                                                       |

Authorization, malformed identifiers/HTML/origins, workspace isolation, enrollment uniqueness, duplicate completion/submission, answer secrecy, attempt expiry/limits, certificate eligibility, sequential access, authorized editing, assessment locking, category integrity, access changes and safe reset are covered by automated tests.

## Known limitations

- Certificates are fictional, with no accreditation. External email/SMS/push/payment services are intentionally not connected; notifications are in-app records.
- Flutter Web targets JavaScript/CanvasKit. The secure-storage web plugin prevents WebAssembly compilation; this does not block the verified JavaScript build.
- Android SDK is absent in this Windows environment; APK/App Bundle builds were not run. iOS compilation/signing requires macOS/Xcode and was not run. Platform source projects and build instructions are included. Configure private signing before distribution; the generated local Android release configuration uses a debug key.
- Full course authoring/admin controls are in Next.js; Flutter provides the learner experience and management insights.
- Public workspaces expire after 24 hours. Schedule daily cleanup because parent TTL does not cascade. Local rate limits are process-local; use a shared limiter for multiple backend instances.
- Assessment requirements lock once learners enroll. New curriculum versions should be separate courses.

## Deployment status

- Current local web/API preview: http://localhost:3280 (API port 4380); the default ports are occupied by RetailIQ and were left untouched.
- Actual compiled Flutter Web demo: http://localhost:3300.
- MongoDB data persists in .demo/mongo-data-v1 on the stable local replica-set port 27029.
- GitHub published: https://github.com/BitWolf-Technologies/skillora.
- Render deployed on 2026-12-03: https://skillora-web-bw.onrender.com, https://skillora-mobile-bw.onrender.com and https://skillora-api-bw.onrender.com/api/health. All three deploys reached `live` on application commit `874b998`.
- Atlas database deployed in the dedicated Skillora project: `skillora-demo`, AWS Singapore, database `skillora`. Migration 001 applied; per-visitor seeds and writes verified. Application user is scoped to this database/cluster; network access allows only Render Singapore egress ranges.
- Remote GitHub Actions run 47127741376 passed: lint, type checking, production audit (0 vulnerabilities), deployment schema validation, 23 unit/API tests, production builds, three browser workflows, Flutter analysis/tests/build.
- Live Playwright: all three workflows passed against Render and Atlas (1.5 minutes): course publishing, enrollment, video playback, bookmarks, lesson completion, grading, instructor reporting, admin actions, certificate download/verification, persistence, mobile profile validation and theme/navigation.
- Live compiled Flutter: student dashboard and secure-cookie session restoration passed at 390px, with zero page errors and no horizontal overflow. Live API checks verified isolated visitors, blocked cross-workspace reads and student course edits, origin rejection, validation and secure HttpOnly cookies.
- Resolved release issues: incomplete platform-specific dependencies in the Windows lockfile; CI server cleanup hanging after all browser tests passed; initial API origin references incomplete after the first web build failed. The portable lockfile, graceful shutdown and exact public-host configuration are verified.
- Free services can sleep. Automated cleanup scheduling and managed backups are not provisioned; follow the operations documentation. Native APK/iOS release builds remain unverified as documented above.
- Render's Blueprint summary retains the initial sync's error status, despite a subsequent no-changes infrastructure plan and successful current deployments for all three services. Release health is verified from the service deploy records and live tests.

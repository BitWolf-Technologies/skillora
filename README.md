# Skillora

**Live:** [Web dashboard](https://skillora-web-bw.onrender.com) · [Flutter browser demo](https://skillora-mobile-bw.onrender.com) · [API health](https://skillora-api-bw.onrender.com/api/health)

Select **Try Live Demo** to enter an isolated workspace, then use **Live demo** to switch roles. [Cloud deployment details](docs/LIVE_DEPLOYMENT.md) include the release verification and operating limitations. Free hosting can take longer to wake after inactivity.

A complete mobile-first learning platform demonstration developed by **BIT-WOLF**, with a responsive Next.js learner workspace, instructor course management, administrator tools, a Flutter application and an Express/MongoDB backend.

All people, businesses, ratings and historical activity are fictional. Each visitor receives an isolated, expiring database workspace. No real emails, SMS, push notifications or payments are sent. Certificates are clearly identified demonstrations with no accreditation.

## Start locally

Use Node.js 24 LTS and npm. MongoDB requires a replica set or Atlas for transactions.

    npm ci
    npm run build
    npm run demo -- --production

Open **http://localhost:3200** and select **Try Live Demo**. The launcher starts a real MongoDB replica set, applies indexes/migration 001, and launches the compiled API on port 4200 and Next.js on port 3200. The first run downloads MongoDB if needed; set MONGOMS_SYSTEM_BINARY to an existing mongod executable to skip that download. Database files persist under .demo/mongo-data-v1. Keep the terminal open and press Ctrl+C to stop.

For development against your own replica set:

    cp .env.example .env
    # Set MONGODB_URI in .env.
    npm run db:migrate
    npm run dev

PowerShell: use Copy-Item .env.example .env. The API reads root .env. Set API_URL in the web hosting environment before building if the API address changes, because Next.js compiles rewrites into its build. The demo launcher supports WEB_PORT and PORT overrides; update API_URL before rebuilding for a different API port.

## Demo accounts and walkthrough

| Role          | Email                    | Local demonstration password |
| ------------- | ------------------------ | ---------------------------- |
| Student       | student@skillora.demo    | SkilloraDemo!2026            |
| Instructor    | instructor@skillora.demo | SkilloraDemo!2026            |
| Administrator | admin@skillora.demo      | SkilloraDemo!2026            |

Start a workspace first. Accounts are workspace-scoped, with no global shared login. **Live demo** is the convenient role sign-in experience. Password authentication is available through POST /api/auth/login within the workspace and is integration-tested. Production uses the configured DEMO_PASSWORD, never the local password above.

1. Enter as Student, Alex Morgan. Explore courses and search **Typography**.
2. Enrol in **Typography for digital products**, open a lesson, save a bookmark and mark it complete.
3. Take **Foundation check-in**. The server grades your answers and returns a score and explanations.
4. Revisit My learning to see persistent progress. Required quizzes count toward course completion.
5. Finish all six required lessons and pass each required quiz. A unique SK-DEMO certificate becomes available for SVG download and verification.
6. Use **Live demo → Instructor**, then Students. Search **Alex Morgan** and inspect activity, calculated progress and results. Olivia owns Design systems and Typography.
7. Create a course with modules, lessons, resources and quizzes. Save a draft or publish. Switch back to Student to discover and complete it.
8. Switch to Administrator to review courses, manage users and access, edit categories and resolve content reports.
9. **Live demo → Reset demo** restores only your private workspace after confirmation and revokes its old sessions.

Instructors manage and report on their own courses. Other published courses can be previewed; management endpoints and assessment keys remain restricted. Existing course requirements and assessments lock after enrollment to preserve earned progress. Create a new course for a different curriculum.

## Stack and structure

| Layer    | Technologies                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web      | Next.js App Router, React, TypeScript, Tailwind CSS 4, shadcn conventions/Radix Dialog and Slot, Lucide, TanStack Query, React Hook Form, Zod, Recharts, Sonner |
| Mobile   | Flutter, Dart, Material 3, Riverpod, GoRouter, Dio, Secure Storage, Shared Preferences, FL Chart, Video Player                                                  |
| API      | Express, TypeScript, Mongoose, bcrypt, Zod, Helmet, CORS, rate limits, opaque server-side sessions                                                              |
| Database | MongoDB ObjectId relationships, embedded curriculum/questions, unique and compound indexes, aggregations, transactions, atomic writes and audits                |
| QA       | Vitest, Supertest, Playwright, Flutter unit/widget/integration tests                                                                                            |

Zustand, Socket.IO, Redis and BullMQ are unnecessary here: REST transactions and query invalidation synchronize progress, and no external background jobs execute.

- apps/api/src: config, models, middleware, validators, services, controllers, routes and scripts.
- apps/api/test: unit, database integrity and API integration tests.
- apps/web/src: App Router, shared components, role-specific views and API utilities.
- apps/web/e2e: real browser workflow and responsive checks.
- apps/mobile/lib: core API, models, providers, screens and reusable widgets.
- apps/mobile/test and integration_test: Flutter checks.
- docs: architecture, REST contract, deployment, recovery and verification.
- scripts: local servers and original media generation.

Each seed includes **200 students, 12 instructors, 1 administrator, 20 courses, 8 categories, 120 lessons and 50 quizzes**, plus meaningful historical enrollments, progress and attempts. Original sample lessons cover design, development, marketing, business, communication, analytics, photography and personal growth. Cover artwork is original CSS/SVG/Flutter drawing. The original 12-second silent sample video includes captions and a full text lesson. The MP4 uses H.264 for broad playback compatibility. Regenerate the source using node scripts/generate-media.mjs with Playwright Chromium installed, then run node scripts/transcode-media.mjs with FFmpeg installed (or set FFMPEG_PATH).

## Flutter app and browser demonstration

Local validation uses Flutter 3.50.1 / Dart 3.14. Use the committed pubspec.lock.

    cd apps/mobile
    flutter pub get
    flutter analyze
    flutter test
    flutter build web --release --no-web-resources-cdn --dart-define=API_BASE_URL=/api --dart-define=WEB_URL=http://localhost:3300
    cd ../..
    npm run demo:mobile

Keep the API/demo launcher running. Open **http://localhost:3300** for the actual Flutter Web app. The static server proxies /api and serves lesson assets. Native tokens use platform Secure Storage. Browser tokens remain in memory with HttpOnly cookie restoration. Only theme preferences use Shared Preferences.

Android emulator:

    flutter run -d emulator-5554 --dart-define=API_BASE_URL=http://10.0.2.2:4200/api --dart-define=WEB_URL=http://10.0.2.2:3200

Use your computer's LAN address on a physical device. Android debug permits local HTTP. Release builds require HTTPS:

    flutter build apk --release --dart-define=API_BASE_URL=https://api.example.com/api --dart-define=WEB_URL=https://learn.example.com
    flutter build appbundle --release --dart-define=API_BASE_URL=https://api.example.com/api --dart-define=WEB_URL=https://learn.example.com

Android SDK/JDK are required. The generated release signing configuration uses a debug key for local demonstration; configure a private keystore before distribution and keep signing secrets out of Git.

On macOS with Xcode/CocoaPods:

    flutter build ios --release --no-codesign --dart-define=API_BASE_URL=https://api.example.com/api --dart-define=WEB_URL=https://learn.example.com

Open ios/Runner.xcworkspace, select a development team and configure signing to archive. Native build instructions are not claims of compiled APK/iOS artifacts. Flutter supplies complete learner workflows and portable management insights; full course authoring and administration are in Next.js.

## Quality and operations

    npm run lint
    npm run typecheck
    npm test
    npm run build
    npm run test:e2e

Install the browser once using npx playwright install chromium. Playwright starts the local production demo if needed. API tests create their own replica set and never use your deployment database. Flutter tests require no backend except the explicit integration suite.

    npm run db:migrate
    npm run db:seed
    npm run db:cleanup

Seed creates an optional independent reference workspace. Public visitors seed their own data automatically. Run cleanup daily: parent TTL does not cascade through child collections. See [API](docs/API.md), [architecture](docs/ARCHITECTURE.md), [deployment](docs/DEPLOYMENT.md), [backup/recovery](docs/BACKUP_RECOVERY.md), [verification](docs/VERIFICATION.md) and [development progress](DEVELOPMENT_PROGRESS.md).

## Known boundaries

- Fictional sample education and certificates; no accreditation, registration, password recovery, real payments or external delivery.
- Credited time sums completed lesson durations; it does not measure time watching a video.
- Public workspaces expire after 24 hours. Complete dataset cloning is intentional; monitor storage and traffic and run orphan cleanup daily.
- Rate limiting uses a process-local store; add a shared limiter for multiple instances.
- The web CSP permits Next.js inline bootstrap code; a regulated deployment should add a nonce-based policy.
- Android/iOS builds and signing require platform toolchains; see actual verification results before claiming support has been tested.
- Flutter Web targets JavaScript/CanvasKit. The secure-storage plugin currently prevents WebAssembly builds; the JavaScript production build is supported.
- Cloud resources are configured for deployment but are not provisioned merely by running local tests.

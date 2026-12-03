# Verification evidence

The intended story is: a visitor enters a private student workspace, discovers/enrolls in a course, completes a lesson, submits a server-graded assessment, sees saved progress, and switches to an authorized instructor to inspect that activity. Additional gates cover certificate eligibility, role boundaries and reset isolation.

## Repeatable commands

    npm run lint
    npm run typecheck
    npm test
    npm run build
    npm run test:e2e

The API suite uses an independent replica set. Set MONGOMS_SYSTEM_BINARY to an existing mongod to avoid a first-run binary download. Playwright uses port 3200 and the real production API; it does not replace endpoints with mocks.

    cd apps/mobile
    flutter analyze
    flutter test
    flutter build web --release --no-web-resources-cdn --dart-define=API_BASE_URL=/api --dart-define=WEB_URL=http://localhost:3300

The Flutter integration test connects to the real API. With the local demo running and ChromeDriver on port 4444:

    flutter drive --driver=test_driver/integration_test.dart --target=integration_test/app_test.dart -d web-server --web-port=3310 --browser-name=chrome --headless --dart-define=API_BASE_URL=http://localhost:4200/api --dart-define=WEB_URL=http://localhost:3200

The local launcher allows origins 3200, 3300 and 3310. A physical-device integration run can instead use flutter test integration_test/app_test.dart -d DEVICE and appropriate HTTPS/LAN API defines.

## Actual results

Local verification completed on 2026-11-30 with Node 26.13.0, Flutter 3.50.1 and Dart 3.14. The deployment configuration targets Node 24 LTS. MongoDB tests used an independent actual replica set.

| Boundary                                 | Result and evidence                                                                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Browser → API → database                 | 3 Playwright tests passed against production Next.js/Express; no endpoint mocks                                                                                                |
| Authoring → enrollment → certificate     | Created and published a course, completed requirements, downloaded SVG and verified its reference                                                                              |
| Student → instructor → administrator     | Submitted a quiz, observed the same student's score as the authorized instructor, managed categories and resolved a report                                                     |
| Learning consistency/security            | 23 Vitest/Supertest checks passed, including duplicate requests, time limits, eligibility, role/tenant isolation, private drafts and bookmark DTOs                             |
| Native-independent Flutter logic/UI      | 4 unit/widget tests passed; analysis reported no issues                                                                                                                        |
| Flutter → real API → calculated progress | Integration passed through enrollment, completion, 100% grading and 22% progress after Back navigation                                                                         |
| Production assets/rendering              | Next.js, Express and Flutter JavaScript release builds passed; compiled Flutter dashboard smoke had no runtime errors or external requests and no horizontal overflow at 390px |
| Restart recovery                         | Saved session and progress remained valid after restarting the web/API/database stack                                                                                          |
| Dependencies/infrastructure              | npm production audit: zero vulnerabilities; Blueprint passed the official current JSON schema                                                                                  |

Android/iOS packaging, Docker image execution, GitHub Actions and public cloud deployments were not run in this environment. Flutter's JavaScript build is verified; the current secure-storage plugin prevents WebAssembly compilation. These limits are also recorded in DEVELOPMENT_PROGRESS.md.

See DEVELOPMENT_PROGRESS.md for the latest completed gates, failures fixed, native toolchain limits and deployment status. Screenshots and local execution traces live in ignored .demo and test-results directories. CI configuration is included, but a local run does not claim that GitHub Actions or a cloud deployment has executed.

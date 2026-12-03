# Skillora implementation roadmap

## Architecture and decisions

The mandatory stack overrides the older project-specific React Native/Postgres specification. npm workspaces contain `apps/web` (Next.js App Router, React, TypeScript, Tailwind, shadcn-style Radix components, TanStack Query, React Hook Form, Zod and Recharts), `apps/api` (Express, TypeScript, Mongoose, Zod, bcrypt, Helmet and opaque server-side sessions), and `apps/mobile` (Flutter, Material 3, Riverpod, GoRouter, Dio, Secure Storage, Shared Preferences and FL Chart). MongoDB must run as a replica set. The browser uses same-origin `/api` through a Next.js rewrite; native clients use the Express REST API. No direct database access from clients. No external email, payment, messaging or video hosting account is required.

## Database and relationships

Every business document belongs to a Workspace. Each public demo creates a private, expiring workspace with fictional seed data. User has a role and optional Student/Instructor profile, with unique workspace/email indexes. Course references its Instructor and CourseCategory and embeds ordered Module → Lesson → LessonResource documents with ObjectIds. Quiz references Course and embeds Question → QuestionOption documents; answer keys are excluded from learner DTOs. Enrollment references User/Course; LessonProgress and Bookmark reference User/Course/embedded Lesson. QuizAttempt embeds QuizAnswer and references User/Quiz/Course. Certificate references User/Course/Enrollment and has a unique verification reference. Notification references User. ContentFlag references reporter/course. AuditLog records actor/action/entity. Session stores a hashed opaque token and references a workspace/user. Compound unique indexes enforce enrollment, progress, bookmark, certificate and attempt consistency. TTL indexes expire sessions and workspaces; an explicit cleanup command removes expired tenant data. Integer values store prices in minor units.

Transactions protect demo initialization/reset, course writes, progress updates, grading and certificate issuance. Versioned migrations establish indexes. Analytics use tenant-scoped MongoDB aggregations rather than fixed metrics.

## Roles and permissions

- Student: published catalog, own enrollments, progress, bookmarks, timed quiz attempts, certificates, profile, notifications and content reports.
- Instructor: own courses, curriculum and quizzes, enrollments, performance and question difficulty. Cannot edit another instructor's course.
- Administrator: workspace analytics, users/roles and access status, categories, published course review and flagged content.
- Public demo role switching permits only the three designated demo accounts in the current workspace. Account suspension and role changes cannot remove the designated demo accounts. No real external service executes.

## Folder structure

`apps/api/src/{config,models,middleware,validators,services,controllers,routes,scripts}`; `apps/api/test`; `apps/web/src/{app,components,lib}`; `apps/web/e2e`; `apps/mobile/lib/{core,models,providers,screens,widgets}`; `apps/mobile/{test,integration_test}`; `docs`; `scripts`; `.github/workflows`.

## Navigation

Student: welcome/demo access, overview, discover/category search, course detail, lesson player, quiz/result history, my learning, bookmarks, certificates, notifications and profile. Instructor: overview, course list/editor (curriculum, resources and quiz builder), learners and analytics. Administrator: overview, users, categories, courses and content reports. Global role switch, theme switch and private workspace reset.

## REST API

- `GET /api/health`; `POST /api/demo`, `/api/demo/role`, `/api/demo/reset`.
- `POST /api/auth/login`, `/api/auth/logout`; `GET /api/auth/me`; `PATCH /api/profile`.
- `GET /api/categories`, `/api/courses`, `/api/courses/:id`; `POST /api/courses/:id/enroll`.
- `GET /api/learning`, `/api/learning/:courseId`; `POST /api/learning/:courseId/lessons/:lessonId/view`, `/complete`.
- `GET/POST/DELETE /api/bookmarks[/:courseId/:lessonId]`.
- `GET /api/quizzes/:id`; `POST /api/quizzes/:id/attempts`; `POST /api/attempts/:id/submit`; `GET /api/quizzes/:id/history`.
- `GET /api/certificates`, `/api/certificates/:reference`; `GET /api/notifications`; `PATCH /api/notifications/:id`.
- `GET /api/dashboard`, `/api/analytics`, `/api/learners`.
- `POST /api/manage/courses`; `PUT /api/manage/courses/:id` (complete nested curriculum/quiz editor); `POST /api/flags`.
- `GET/PATCH /api/admin/users[/:id]`; `POST/PATCH/DELETE /api/admin/categories[/:id]`; `GET/PATCH /api/admin/flags[/:id]`.

## Milestones

1. [x] Establish architecture, schema, project structure, roles, navigation and endpoints.
2. [x] Implement models, migrations, meaningful seed data and isolated demo sessions.
3. [x] Implement secure APIs, learning/quiz/certificate logic and aggregated reporting.
4. [x] Build responsive Next.js learner, instructor and admin experiences.
5. [x] Build Flutter learner app and browser-compatible API integration.
6. [x] Add critical unit/integration/browser/Flutter tests; run lint, typecheck and production builds.
7. [x] Document setup, walkthrough, deployment, backup/recovery, simulations and limitations.

## Acceptance gates

Verify learner → discovery → enrollment → lesson completion → server-graded quiz → persisted progress → instructor reporting. Test duplicate completion and quiz submission, answer secrecy, timed assessment, certificate eligibility, tenant isolation, suspended users, unauthorized course editing, server validation and course publishing. Verify responsive desktop/mobile layouts and keyboard-accessible dialogs. Track evidence and unresolved limitations in DEVELOPMENT_PROGRESS.md.

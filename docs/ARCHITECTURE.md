# Architecture and security

Browser → Next.js same-origin /api rewrite → Express authentication/validation → tenant-scoped service → transactional Mongoose write → MongoDB → response and TanStack Query invalidation. Flutter uses the same REST boundary through Dio; clients never receive database credentials.

## Data relationships

| Aggregate / collection   | Relationship and integrity rules                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Workspace                | Private demo tenant, expiry and TTL                                                                               |
| User                     | Unique workspace/email; role; active status; bcrypt hash excluded by default                                      |
| Student, Instructor      | Optional profile extensions with unique workspace/user reference; User.role is authoritative                      |
| CourseCategory           | Unique workspace/slug                                                                                             |
| Course                   | Workspace, category and instructor references; ordered embedded Module → Lesson → LessonResource with ObjectIds   |
| Enrollment               | Unique workspace/user/course; last viewed lesson and completion timestamp                                         |
| LessonProgress, Bookmark | Unique workspace/user/course/embedded lesson                                                                      |
| Quiz                     | Course reference; embedded Question → QuestionOption, with manager-only answer keys                               |
| QuizAttempt              | User/Quiz/Course; unique workspace/user/quiz/number; immutable server assessment snapshot and embedded QuizAnswer |
| Certificate              | Unique workspace/user/course and globally unique random verification reference                                    |
| Notification             | User-owned in-app messages and read state                                                                         |
| ContentFlag              | Reporter/Course with administrator review status                                                                  |
| AuditLog                 | Workspace, actor, action, entity and limited details                                                              |
| Session                  | SHA-256 token digest, User/Workspace, expiry and TTL                                                              |
| Migration                | Applied version and timestamp                                                                                     |

Modules, lessons, resources, questions, options and answers are embedded bounded aggregates. Services validate references to embedded documents. Prices are integer minor units; the demonstration enrolls for free.

## Learning consistency

Progress is floor(100 × (completed required lessons + passed required quizzes) / (required lessons + required quizzes)). All required items must be satisfied before issuing a certificate. Duplicate completion does not credit time twice. Multi-document transactions cover enrollment, progress, grading, certificate/notification issuance, course writes and demo reset. Compound unique indexes enforce the same invariants independently.

The server snapshots assessment questions, keys, pass score and time limit when an attempt begins. It excludes keys/explanations from learner DTOs. Expired attempts score zero and count toward the limit. Duplicate submission returns the stored result. Refresh resumes an active unexpired attempt. Course requirements and assessments lock after enrollment so earned progress cannot silently change.

Reports use database aggregates for trends, score averages, pass rates, question difficulty and enrollment popularity. Grouped lesson and pass sets calculate completion eligibility. Instructor reports scope to owned courses. UTC defines reporting days and learning streaks.

## Security boundaries

Session tokens are random 256-bit values; only SHA-256 digests are stored. Browser cookies are HttpOnly, SameSite=Lax and Secure in production. Native tokens use Flutter Secure Storage; Flutter Web uses in-memory tokens and credentialed cookies. Theme is the only Shared Preferences value. Passwords use bcrypt cost 12.

Every business query starts with the authenticated workspace. Controllers also enforce role, enrollment and ownership. Cross-tenant IDs return unavailable resources. Permission updates revoke sessions. Demo switching selects only designated accounts; these accounts cannot be suspended or demoted. Reset revokes every old session in the workspace.

Zod rejects malformed IDs, unsafe URLs, invalid assessment keys, HTML in plain text, excessive lengths and invalid enums. Search input is escaped before constructing regular expressions. Mutations require JSON and a custom client header; supplied Origins must match the allowlist. CORS permits only configured origins and headers. Helmet, request size limits, rate limiting and browser security headers provide additional controls.

Editable resources use local paths or HTTPS. The API never fetches user-supplied links. No file upload or real external delivery exists. Audit logs avoid credentials and tokens. Production startup rejects insecure cookies or the default demonstration password.

The local replica-set launcher and memory-server test dependency are development tools. Production uses Atlas. TTL revokes access, while explicit daily cleanup removes child records. For a commercial system add organization provisioning, verified identity/recovery, content versioning, private signed media, distributed limits, monitoring and agreed retention policies.

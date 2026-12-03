# REST API reference

Base path: /api. JSON errors contain a message. Statuses: 400 validation, 401 inactive/expired session, 403 forbidden, 404 unavailable resource, 409 business/integrity conflict, 415 content type, 429 rate limit, 500 generic internal failure.

Mutations require Content-Type: application/json and X-Skillora-Client: web or mobile. Browsers send the HttpOnly cookie; native clients use Authorization: Bearer TOKEN. Mobile demo/reset responses return a token for secure native storage.

## Authentication

| Method | Path         | Contract                                             |
| ------ | ------------ | ---------------------------------------------------- |
| GET    | /health      | Database readiness; 503 if unavailable               |
| POST   | /demo        | Optional role; creates isolated workspace/session    |
| GET    | /auth/me     | Public user, workspace and expiry                    |
| POST   | /auth/login  | email/password; requires workspace session           |
| POST   | /auth/logout | Revoke current session                               |
| POST   | /demo/role   | role: student, instructor or admin                   |
| POST   | /demo/reset  | confirm: RESET; replaces workspace data and sessions |
| PATCH  | /profile     | name, bio                                            |

Demo creation is limited to 20/IP/hour, login/reset to 30/IP/15 minutes and all API traffic to 500/IP/minute, using process-local stores. Default session and workspace lifetime is 24 hours.

## Catalog and student learning

| Method | Path                                           | Contract                                                      |
| ------ | ---------------------------------------------- | ------------------------------------------------------------- |
| GET    | /categories                                    | Workspace categories                                          |
| GET    | /courses                                       | Paginated published catalog                                   |
| GET    | /courses/:id                                   | Detail, public curriculum/quizzes, own enrollment/progress    |
| POST   | /courses/:id/enroll                            | Student; idempotent enrollment                                |
| GET    | /learning                                      | Own enrolled courses and calculated progress                  |
| GET    | /learning/:courseId                            | Enrolled lesson content, completed IDs, bookmarks and quizzes |
| POST   | /learning/:courseId/lessons/:lessonId/view     | Last viewed lesson, sequential access enforcement             |
| POST   | /learning/:courseId/lessons/:lessonId/complete | Duplicate-safe completion and eligibility                     |
| GET    | /bookmarks                                     | Own saved lessons                                             |
| POST   | /bookmarks                                     | courseId, lessonId                                            |
| DELETE | /bookmarks/:courseId/:lessonId                 | Remove own bookmark                                           |
| GET    | /certificates                                  | Own certificates                                              |
| GET    | /certificates/:reference                       | Own workspace verification                                    |
| GET    | /notifications                                 | Most recent 50 own messages                                   |
| PATCH  | /notifications/:id                             | Mark read                                                     |
| POST   | /flags                                         | course, reason                                                |

Catalog query fields: page (1+), limit (1–50), search (max 120), category ObjectId, level (Beginner/Intermediate/Advanced), sort (popular/newest/title). Response: items, total, page, pages. Popular catalog ordering is editorial featured/rating order; analytics popularity counts enrollments.

## Assessments

| Method | Path                  | Contract                                                               |
| ------ | --------------------- | ---------------------------------------------------------------------- |
| GET    | /quizzes/:id          | Enrolled student; no correct answers/explanations                      |
| POST   | /quizzes/:id/attempts | Start/resume; returns _id, number, expiresAt and public quiz           |
| POST   | /attempts/:id/submit  | answers array of question ObjectId and selectedOption zero-based index |
| GET    | /quizzes/:id/history  | Own attempt history                                                    |

Submission returns attempt (_id, score, passed, number, submittedAt, expired) and feedback (question, prompt, explanation, correctOption, options, selectedOption). The server owns scores, timing and pass status. Unknown/duplicate questions and unavailable option indexes are rejected. Expired attempts grade as unanswered. Completed attempts are immutable.

## Instructor and administrator

| Method | Path                   | Contract                                                    |
| ------ | ---------------------- | ----------------------------------------------------------- |
| GET    | /dashboard             | Role-specific calculated metrics                            |
| GET    | /analytics             | Instructor/admin reports                                    |
| GET    | /learners              | Paginated enrollment/activity rows; search, optional course |
| GET    | /courses?manage=true   | Own courses for instructor, all for admin                   |
| GET    | /courses/:id?edit=true | Answer keys only for authorized managers                    |
| POST   | /manage/courses        | Instructor creates course                                   |
| PUT    | /manage/courses/:id    | Owner/admin transactional curriculum/quiz update            |
| GET    | /admin/users           | Searchable paginated users, optional role                   |
| PATCH  | /admin/users/:id       | role and/or active; revoke sessions                         |
| POST   | /admin/categories      | name, color hexadecimal                                     |
| PATCH  | /admin/categories/:id  | name, color                                                 |
| DELETE | /admin/categories/:id  | Reject if referenced by courses                             |
| PATCH  | /admin/courses/:id     | reviewed, optional status                                   |
| GET    | /admin/flags           | Most recent 100 reports                                     |
| PATCH  | /admin/flags/:id       | status: open/resolved/dismissed                             |

Course payload: title, subtitle, description, category, level, status, color, art, sequential, objectives, modules, quizzes. Modules contain title and lessons. Lessons contain title, type, content, optional videoUrl, durationMinutes, required and resources (title/url/kind). Quizzes contain title, passScore, timeLimitSeconds, maxAttempts, required and questions (prompt/type/options with text/correctOption/explanation).

Preserve existing nested _id values during editing; omit IDs for new documents. New published courses need required lessons and an assessment. Once learners are enrolled, requirements and quizzes cannot change. Exact enums and bounds live in apps/api/src/validators/index.ts.

Workspace IDs are identifiers, not credentials. Never share cookie/token values or place them in URLs.

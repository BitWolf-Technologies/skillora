import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { app } from "../src/app.js";
import {
  connect,
  tenantModels,
  Workspace,
  Course,
  Enrollment,
  LessonProgress,
  Quiz,
  QuizAttempt,
  Certificate,
  User,
  CourseCategory,
} from "../src/models/index.js";
import { env } from "../src/config/env.js";
let repl: MongoMemoryReplSet;
let cookie: string;
let workspace: string;
let course: any;
let quiz: any;
let outsiderCookie: string;
const cached = path.join(
  os.homedir(),
  ".cache",
  "mongodb-binaries",
  "mongod.exe",
);
const headers = { "X-Skillora-Client": "web" };
const call = (
  method: "get" | "post" | "put" | "patch" | "delete",
  url: string,
  body?: any,
  c = cookie,
) =>
  request(app)
    [method](`/api${url}`)
    .set(headers)
    .set("Cookie", c || "")
    .send(body);
beforeAll(async () => {
  repl = await MongoMemoryReplSet.create({
    binary: {
      ...(fs.existsSync(cached) ? { systemBinary: cached } : {}),
      version: "7.0.24",
    },
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });
  await connect(repl.getUri());
  await Promise.all([...tenantModels, Workspace].map((m) => m.createIndexes()));
  const demo = await call("post", "/demo", {});
  expect(demo.status, demo.text).toBe(201);
  cookie = demo.headers["set-cookie"][0].split(";")[0];
  workspace = demo.body.workspace;
  const other = await call("post", "/demo", {});
  outsiderCookie = other.headers["set-cookie"][0].split(";")[0];
  const catalog = await call("get", "/courses?limit=20");
  course = catalog.body.items.find(
    (c: any) => c.title === "Design systems, from the ground up",
  );
  const detail = await call("get", `/courses/${course._id}`);
  course = detail.body;
  quiz = course.quizzes[0];
});
afterAll(async () => {
  await mongoose.disconnect();
  await repl?.stop();
});
describe("database integrity and demo seed", () => {
  it("creates the requested fictional dataset", async () => {
    expect(await User.countDocuments({ workspace, role: "student" })).toBe(200);
    expect(await User.countDocuments({ workspace, role: "instructor" })).toBe(
      12,
    );
    expect(await Course.countDocuments({ workspace })).toBe(20);
    expect(await CourseCategory.countDocuments({ workspace })).toBe(8);
    expect(await Quiz.countDocuments({ workspace })).toBe(50);
    const courses = await Course.find({ workspace });
    expect(
      courses.flatMap((c) => c.modules.flatMap((m: any) => m.lessons)).length,
    ).toBe(120);
  });
  it("enforces scoped uniqueness on enrollments", async () => {
    const e = await Enrollment.findOne({ workspace });
    await expect(
      Enrollment.create({
        ...e!.toObject(),
        _id: new mongoose.Types.ObjectId(),
      }),
    ).rejects.toMatchObject({ code: 11000 });
  });
});
describe("security boundaries", () => {
  it("requires authentication and rejects invalid IDs/HTML/origins", async () => {
    expect((await request(app).get("/api/learning")).status).toBe(401);
    expect((await call("get", "/courses/bad")).status).toBe(400);
    expect(
      (await call("patch", "/profile", { name: "<script>", bio: "" })).status,
    ).toBe(400);
    expect(
      (
        await call("post", "/demo/role", { role: "admin" }).set(
          "Origin",
          "https://attacker.example",
        )
      ).status,
    ).toBe(403);
    expect((await request(app).post("/api/demo").send({})).status).toBe(403);
  });
  it("isolates courses, quizzes, certificates and mutations across visitors", async () => {
    expect(
      (await call("get", `/courses/${course._id}`, undefined, outsiderCookie))
        .status,
    ).toBe(404);
    expect(
      (await call("post", `/courses/${course._id}/enroll`, {}, outsiderCookie))
        .status,
    ).toBe(404);
    expect(
      (await call("get", `/quizzes/${quiz._id}`, undefined, outsiderCookie))
        .status,
    ).toBe(404);
  });
  it("denies student course management and instructor administration", async () => {
    expect(
      (await call("put", `/manage/courses/${course._id}`, {})).status,
    ).toBe(403);
    await call("post", "/demo/role", { role: "instructor" });
    expect((await call("get", "/admin/users")).status).toBe(403);
    const foreign = await Course.findOne({
      workspace,
      instructor: { $ne: course.instructor._id },
    });
    expect(
      (
        await call(
          "put",
          `/manage/courses/${foreign!._id}`,
          validCourse(foreign!),
        )
      ).status,
    ).toBe(404);
    await Course.updateOne(
      { _id: foreign!._id },
      { $set: { status: "draft" } },
    );
    expect((await call("get", `/courses/${foreign!._id}`)).status).toBe(404);
    await Course.updateOne(
      { _id: foreign!._id },
      { $set: { status: "published" } },
    );
    await call("post", "/demo/role", { role: "student" });
  });
  it("does not leak quiz answers", async () => {
    const result = await call("get", `/quizzes/${quiz._id}`);
    expect(result.status).toBe(200);
    expect(JSON.stringify(result.body)).not.toMatch(
      /correctOption|explanation/,
    );
  });
});
describe("persistent learning and certificates", () => {
  it("requires enrollment for content and assessments", async () => {
    const unenrolled = await Course.findOne({
      workspace,
      title: "Portraits in natural light",
    });
    const q = await Quiz.findOne({ workspace, course: unenrolled!._id });
    expect((await call("get", `/learning/${unenrolled!._id}`)).status).toBe(
      403,
    );
    expect((await call("post", `/quizzes/${q!._id}/attempts`, {})).status).toBe(
      403,
    );
    expect(
      (await call("post", `/courses/${unenrolled!._id}/enroll`, {})).status,
    ).toBe(201);
    expect(
      (await call("post", `/courses/${unenrolled!._id}/enroll`, {})).status,
    ).toBe(201);
  });
  it("makes duplicate lesson completions idempotent and persists resume", async () => {
    const lesson = course.modules[0].lessons[2];
    const url = `/learning/${course._id}/lessons/${lesson._id}/complete`;
    const [a, b] = await Promise.all([
      call("post", url, {}),
      call("post", url, {}),
    ]);
    expect(a.status, a.text).toBe(200);
    expect(b.status, b.text).toBe(200);
    const student = await User.findOne({
      workspace,
      role: "student",
      demoActor: true,
    });
    expect(
      await LessonProgress.countDocuments({
        workspace,
        user: student!._id,
        lesson: lesson._id,
      }),
    ).toBe(1);
    const learning = await call("get", `/learning/${course._id}`);
    expect(learning.body.enrollment.lastLesson).toBe(lesson._id);
    expect((await call("get", "/certificates")).body).toHaveLength(0);
  });
  it("persists bookmarks and rejects invalid lesson IDs", async () => {
    const lesson = course.modules[0].lessons[0];
    expect(
      (
        await call("post", "/bookmarks", {
          courseId: course._id,
          lessonId: lesson._id,
        })
      ).status,
    ).toBe(200);
    expect((await call("get", "/bookmarks")).body).toHaveLength(1);
    const savedBookmark = await call("get", "/bookmarks");
    expect(
      savedBookmark.body[0].course.modules[0].lessons[0],
    ).not.toHaveProperty("content");
    await Course.updateOne({ _id: course._id }, { $set: { status: "draft" } });
    expect((await call("get", "/bookmarks")).body[0].course).toBeNull();
    await Course.updateOne(
      { _id: course._id },
      { $set: { status: "published" } },
    );
    expect(
      (
        await call("post", "/bookmarks", {
          courseId: course._id,
          lessonId: String(new mongoose.Types.ObjectId()),
        })
      ).status,
    ).toBe(404);
    expect(
      (await call("delete", `/bookmarks/${course._id}/${lesson._id}`)).status,
    ).toBe(200);
  });
  it("grades on server, validates answers and makes duplicate submissions idempotent", async () => {
    const start = await call("post", `/quizzes/${quiz._id}/attempts`, {});
    expect(start.status, start.text).toBe(201);
    expect(JSON.stringify(start.body)).not.toMatch(/correctOption|explanation/);
    const resume = await call("post", `/quizzes/${quiz._id}/attempts`, {});
    expect(resume.body._id).toBe(start.body._id);
    expect(
      (
        await call("post", `/attempts/${start.body._id}/submit`, {
          answers: [
            {
              question: String(new mongoose.Types.ObjectId()),
              selectedOption: 0,
            },
          ],
        })
      ).status,
    ).toBe(400);
    const q = await Quiz.findById(quiz._id);
    const payload = {
      answers: q!.questions.map((x: any) => ({
        question: String(x._id),
        selectedOption: x.correctOption,
      })),
    };
    const a = await call("post", `/attempts/${start.body._id}/submit`, payload);
    expect(a.status, a.text).toBe(200);
    expect(a.body.attempt.score).toBe(100);
    expect(a.body.feedback[0].explanation).toBeTruthy();
    const b = await call("post", `/attempts/${start.body._id}/submit`, {
      answers: [],
    });
    expect(b.body.attempt.score).toBe(100);
    expect((await call("get", "/certificates")).body).toHaveLength(0);
  });
  it("enforces server-side expiry and attempt limits", async () => {
    const otherQuiz = course.quizzes[1];
    const q = await Quiz.findById(otherQuiz._id);
    q!.maxAttempts = 1;
    await q!.save();
    const start = await call("post", `/quizzes/${q!._id}/attempts`, {});
    await QuizAttempt.updateOne(
      { _id: start.body._id },
      { $set: { expiresAt: new Date(Date.now() - 1000) } },
    );
    const answer = await call("post", `/attempts/${start.body._id}/submit`, {
      answers: q!.questions.map((x: any) => ({
        question: String(x._id),
        selectedOption: x.correctOption,
      })),
    });
    expect(answer.body.attempt.score).toBe(0);
    expect(answer.body.attempt.expired).toBe(true);
    expect((await call("post", `/quizzes/${q!._id}/attempts`, {})).status).toBe(
      409,
    );
    q!.maxAttempts = 5;
    await q!.save();
  });
  it("issues exactly one certificate only after every requirement passes", async () => {
    for (const l of course.modules.flatMap((m: any) => m.lessons))
      expect(
        (
          await call(
            "post",
            `/learning/${course._id}/lessons/${l._id}/complete`,
            {},
          )
        ).status,
      ).toBe(200);
    for (const q of await Quiz.find({ workspace, course: course._id })) {
      const history = await QuizAttempt.find({
        workspace,
        quiz: q._id,
        passed: true,
      });
      const student = await User.findOne({
        workspace,
        role: "student",
        demoActor: true,
      });
      if (history.some((a) => String(a.user) === String(student!._id)))
        continue;
      const a = await call("post", `/quizzes/${q._id}/attempts`, {});
      const result = await call("post", `/attempts/${a.body._id}/submit`, {
        answers: q.questions.map((x: any) => ({
          question: String(x._id),
          selectedOption: x.correctOption,
        })),
      });
      expect(result.status, result.text).toBe(200);
    }
    const certs = await call("get", "/certificates");
    expect(certs.body).toHaveLength(1);
    expect(certs.body[0].reference).toMatch(/^SK-DEMO-/);
    const learning = await call("get", `/learning/${course._id}`);
    expect(learning.body.progress.percent).toBe(100);
    expect(learning.body.progress.complete).toBe(true);
    expect(
      (
        await call(
          "get",
          `/certificates/${certs.body[0].reference}`,
          undefined,
          outsiderCookie,
        )
      ).status,
    ).toBe(404);
    const l = course.modules[0].lessons[0];
    await call("post", `/learning/${course._id}/lessons/${l._id}/complete`, {});
    expect(await Certificate.countDocuments({ workspace })).toBe(1);
  });
  it("makes student activity visible to the authorized instructor", async () => {
    await call("post", "/demo/role", { role: "instructor" });
    const response = await call("get", "/learners?search=Alex%20Morgan");
    expect(response.status).toBe(200);
    const row = response.body.items.find(
      (e: any) => e.course._id === course._id,
    );
    expect(row.progress.percent).toBe(100);
    expect(row.attempts.some((a: any) => a.score === 100)).toBe(true);
    const stats = await call("get", "/dashboard");
    expect(stats.status, stats.text).toBe(200);
    expect(stats.body.enrollments).toBeGreaterThan(0);
  });
});
describe("course authoring and access administration", () => {
  let created: any;
  let editable: any;
  it("creates and publishes a functional course with curriculum and quiz", async () => {
    const category = await CourseCategory.findOne({ workspace });
    const response = await call(
      "post",
      "/manage/courses",
      validCourse({ category: category!._id }),
    );
    expect(response.status, response.text).toBe(201);
    created = response.body;
    expect(await Quiz.countDocuments({ course: created._id, workspace })).toBe(
      1,
    );
  });
  it("allows the owner to edit course content while preserving curriculum identifiers", async () => {
    const response = await call("get", `/courses/${created._id}?edit=true`);
    const d = response.body;
    editable = {
      title: d.title,
      subtitle: d.subtitle,
      description: d.description,
      category: d.category._id,
      status: d.status,
      level: d.level,
      color: d.color,
      art: d.art,
      sequential: d.sequential,
      objectives: d.objectives,
      modules: d.modules,
      quizzes: d.quizzes,
    };
    editable.modules[0].lessons[0].content =
      "A clear brief connects a customer problem to a measurable next step.";
    const saved = await call("put", `/manage/courses/${created._id}`, editable);
    expect(saved.status, saved.text).toBe(200);
    expect(saved.body.modules[0].lessons[0]._id).toBe(
      created.modules[0].lessons[0]._id,
    );
    expect(saved.body.modules[0].lessons[0].content).toContain(
      "measurable next step",
    );
  });
  it("enforces sequential learning", async () => {
    await call("post", "/demo/role", { role: "student" });
    await call("post", `/courses/${created._id}/enroll`, {});
    const second = created.modules[0].lessons[1];
    expect(
      (
        await call(
          "post",
          `/learning/${created._id}/lessons/${second._id}/complete`,
          {},
        )
      ).status,
    ).toBe(409);
    const first = created.modules[0].lessons[0];
    expect(
      (
        await call(
          "post",
          `/learning/${created._id}/lessons/${first._id}/complete`,
          {},
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await call(
          "post",
          `/learning/${created._id}/lessons/${second._id}/complete`,
          {},
        )
      ).status,
    ).toBe(200);
  });
  it("locks assessment requirements once a course has enrolled learners", async () => {
    await call("post", "/demo/role", { role: "instructor" });
    const altered = structuredClone(editable);
    altered.quizzes[0].questions[0].prompt = "A different assessment question";
    expect(
      (await call("put", `/manage/courses/${created._id}`, altered)).status,
    ).toBe(409);
    await call("post", "/demo/role", { role: "student" });
  });
  it("validates authentication and protects designated demo accounts", async () => {
    expect(
      (
        await call("post", "/auth/login", {
          email: "admin@skillora.demo",
          password: "wrong",
        })
      ).status,
    ).toBe(401);
    expect(
      (
        await call("post", "/auth/login", {
          email: "admin@skillora.demo",
          password: env.DEMO_PASSWORD,
        })
      ).status,
    ).toBe(200);
    const admin = await User.findOne({
      workspace,
      role: "admin",
      demoActor: true,
    });
    expect(
      (await call("patch", `/admin/users/${admin!._id}`, { active: false }))
        .status,
    ).toBe(403);
    const user = await User.findOne({
      workspace,
      role: "student",
      demoActor: false,
    });
    expect(
      (await call("patch", `/admin/users/${user!._id}`, { active: false }))
        .status,
    ).toBe(200);
    expect((await User.findById(user!._id))!.active).toBe(false);
  });
  it("supports categories, course review and report resolution", async () => {
    const c = await call("post", "/admin/categories", {
      name: "Creative thinking",
      color: "#7C3AED",
    });
    expect(c.status, c.text).toBe(200);
    expect(
      (
        await call("patch", `/admin/categories/${c.body._id}`, {
          name: "Strategic thinking",
          color: "#312E81",
        })
      ).status,
    ).toBe(200);
    expect(
      (await call("delete", `/admin/categories/${c.body._id}`)).status,
    ).toBe(200);
    expect(
      (await call("delete", `/admin/categories/${course.category._id}`)).status,
    ).toBe(409);
    expect(
      (await call("patch", `/admin/courses/${course._id}`, { reviewed: true }))
        .body.reviewed,
    ).toBe(true);
    const f = await call("get", "/admin/flags");
    expect(
      (
        await call("patch", `/admin/flags/${f.body[0]._id}`, {
          status: "resolved",
        })
      ).body.status,
    ).toBe("resolved");
  });
  it("resets only the current visitor workspace and revokes old sessions", async () => {
    expect((await call("post", "/demo/reset", { confirm: "NO" })).status).toBe(
      400,
    );
    const reset = await call("post", "/demo/reset", { confirm: "RESET" });
    expect(reset.status, reset.text).toBe(200);
    expect((await call("get", "/auth/me")).status).toBe(401);
    cookie = reset.headers["set-cookie"][0].split(";")[0];
    expect((await call("get", "/certificates")).body).toHaveLength(0);
    expect(
      (await call("get", "/auth/me", undefined, outsiderCookie)).status,
    ).toBe(200);
  });
});
function validCourse(base: any) {
  return {
    title: base.title || "A purposeful introduction",
    subtitle: "A practical course in meaningful problem solving.",
    description:
      "Learn to define a clear problem and test a useful solution with feedback.",
    category: String(base.category),
    status: "published",
    level: "Beginner",
    color: "violet",
    art: "design",
    sequential: true,
    objectives: ["Make a clear decision"],
    modules: [
      {
        title: "Foundations",
        lessons: [
          {
            title: "Begin with a problem",
            type: "text",
            content: "A clear problem gives your work purpose.",
            durationMinutes: 5,
            required: true,
            resources: [],
          },
          {
            title: "Test an idea",
            type: "text",
            content: "Use feedback to improve your next attempt.",
            durationMinutes: 5,
            required: true,
            resources: [],
          },
        ],
      },
    ],
    quizzes: [
      {
        title: "Foundations check",
        passScore: 70,
        timeLimitSeconds: 60,
        maxAttempts: 3,
        required: true,
        questions: [
          {
            prompt: "What comes first?",
            type: "multiple-choice",
            options: [
              { text: "A clear problem" },
              { text: "A list of features" },
            ],
            correctOption: 0,
            explanation: "Start with a problem.",
          },
        ],
      },
    ],
  };
}

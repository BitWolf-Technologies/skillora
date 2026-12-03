import type { Request } from "express";
import type { ClientSession } from "mongoose";
import {
  Course,
  Quiz,
  Enrollment,
  LessonProgress,
  QuizAttempt,
  Certificate,
  Notification,
  AuditLog,
} from "../models/index.js";
import { AppError, lessons, reference, scope, own } from "../utils.js";
export async function audit(
  req: Request,
  action: string,
  entity: string,
  details?: any,
  session?: ClientSession,
) {
  await AuditLog.create(
    [{ ...scope(req), actor: req.auth.user._id, action, entity, details }],
    { session },
  );
}
export async function getCourse(req: Request, id: string, manage = false) {
  const filter: any = { ...scope(req), _id: id };
  if (req.auth.user.role === "student") filter.status = "published";
  if (!manage && req.auth.user.role === "instructor")
    filter.$or = [{ status: "published" }, { instructor: req.auth.user._id }];
  if (manage && req.auth.user.role === "instructor")
    filter.instructor = req.auth.user._id;
  const course = await Course.findOne(filter);
  if (!course)
    throw new AppError(404, "Course not found or unavailable to your account.");
  return course;
}
export async function enrollment(
  req: Request,
  courseId: string,
  session?: ClientSession,
) {
  const doc = await Enrollment.findOne({
    ...own(req),
    course: courseId,
  }).session(session || null);
  if (!doc)
    throw new AppError(
      403,
      "Enrol in this course before starting a lesson or assessment.",
    );
  return doc;
}
export async function progressFor(
  workspace: any,
  user: any,
  course: any,
  session?: ClientSession,
) {
  const s = session || null;
  const required = lessons(course).filter((l) => l.required);
  const quizzes = await Quiz.find({
    workspace,
    course: course._id,
    required: true,
  }).session(s);
  const done = await LessonProgress.find({
    workspace,
    user,
    course: course._id,
    lesson: { $in: required.map((l) => l._id) },
  }).session(s);
  const passed = await QuizAttempt.distinct("quiz", {
    workspace,
    user,
    course: course._id,
    quiz: { $in: quizzes.map((q) => q._id) },
    passed: true,
    submittedAt: { $ne: null },
  }).session(s);
  const total = required.length + quizzes.length;
  return {
    percent: total
      ? Math.floor(((done.length + passed.length) / total) * 100)
      : 0,
    completedLessons: done.length,
    totalLessons: required.length,
    passedQuizzes: passed.length,
    totalQuizzes: quizzes.length,
    complete:
      total > 0 &&
      done.length === required.length &&
      passed.length === quizzes.length,
  };
}
export async function maybeCertificate(
  req: Request,
  course: any,
  session: ClientSession,
) {
  const p = await progressFor(
    req.auth.workspace,
    req.auth.user._id,
    course,
    session,
  );
  if (!p.complete) return p;
  const e = await enrollment(req, String(course._id), session);
  const existing = await Certificate.findOne({
    ...own(req),
    course: course._id,
  }).session(session);
  if (!existing) {
    await Certificate.create(
      [
        {
          ...own(req),
          course: course._id,
          enrollment: e._id,
          reference: reference(),
          issuedAt: new Date(),
          studentName: req.auth.user.name,
          courseTitle: course.title,
        },
      ],
      { session },
    );
    await Notification.create(
      [
        {
          ...own(req),
          title: "You did it! Your certificate is ready",
          message: `You completed ${course.title}. Your demonstration certificate is ready to download.`,
          kind: "certificate",
        },
      ],
      { session },
    );
    await audit(
      req,
      "certificate.issued",
      String(course._id),
      undefined,
      session,
    );
  }
  await Enrollment.updateOne(
    { _id: e._id },
    { $set: { completedAt: e.completedAt || new Date() } },
    { session },
  );
  return p;
}
export function quizPublic(quiz: any) {
  return {
    _id: quiz._id,
    course: quiz.course,
    title: quiz.title,
    passScore: quiz.passScore,
    timeLimitSeconds: quiz.timeLimitSeconds,
    maxAttempts: quiz.maxAttempts,
    required: quiz.required,
    questions: quiz.questions.map((q: any) => ({
      _id: q._id,
      prompt: q.prompt,
      type: q.type,
      options: q.options.map((o: any) => ({ _id: o._id, text: o.text })),
    })),
  };
}
export function grade(
  questions: any[],
  answers: { question: string; selectedOption: number }[],
) {
  const map = new Map(answers.map((a) => [a.question, a.selectedOption]));
  const graded = questions.map((q) => ({
    question: q._id,
    selectedOption: map.get(String(q._id)) ?? -1,
    correct: map.get(String(q._id)) === q.correctOption,
  }));
  return {
    answers: graded,
    score: Math.round(
      (graded.filter((a) => a.correct).length / questions.length) * 100,
    ),
  };
}

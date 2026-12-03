import type { Request, Response } from "express";
import {
  Course,
  User,
  Enrollment,
  LessonProgress,
  Quiz,
  QuizAttempt,
  AuditLog,
} from "../models/index.js";
import { scope, own, lessons } from "../utils.js";
import { progressFor } from "../services/learning.js";
import { pagination } from "../validators/index.js";
export async function dashboard(req: Request, res: Response) {
  if (req.auth.user.role === "student") {
    const [enrollments, completed, certificates, minutes, activity, recent] =
      await Promise.all([
        Enrollment.countDocuments(own(req)),
        LessonProgress.countDocuments(own(req)),
        (await import("../models/index.js")).Certificate.countDocuments(
          own(req),
        ),
        LessonProgress.aggregate([
          { $match: own(req) },
          { $group: { _id: null, total: { $sum: "$minutes" } } },
        ]),
        LessonProgress.aggregate([
          {
            $match: {
              ...own(req),
              completedAt: { $gte: new Date(Date.now() - 7 * 86400000) },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$completedAt",
                  timezone: "UTC",
                },
              },
              minutes: { $sum: "$minutes" },
              lessons: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        AuditLog.find({
          ...scope(req),
          actor: req.auth.user._id,
          action: {
            $in: ["lesson.completed", "quiz.submitted", "course.enrolled"],
          },
        })
          .sort({ createdAt: -1 })
          .limit(6),
      ]);
    let streak = 0;
    const days = new Set(
      (
        await LessonProgress.aggregate([
          { $match: own(req) },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$completedAt",
                  timezone: "UTC",
                },
              },
            },
          },
        ])
      ).map((x) => x._id),
    );
    const date = new Date();
    if (!days.has(date.toISOString().slice(0, 10)))
      date.setUTCDate(date.getUTCDate() - 1);
    while (days.has(date.toISOString().slice(0, 10))) {
      streak++;
      date.setUTCDate(date.getUTCDate() - 1);
    }
    res.json({
      enrollments,
      completedLessons: completed,
      certificates,
      minutes: minutes[0]?.total || 0,
      streak,
      activity,
      recent,
    });
    return;
  }
  const filter =
    req.auth.user.role === "instructor"
      ? { ...scope(req), instructor: req.auth.user._id }
      : scope(req);
  const courses = await Course.find(filter).select("_id title color modules");
  const ids = courses.map((c) => c._id);
  const match = { ...scope(req), course: { $in: ids } };
  const [
    studentCount,
    activeStudents,
    enrollments,
    completed,
    quizStats,
    popular,
    activity,
    questions,
    recent,
  ] = await Promise.all([
    req.auth.user.role === "admin"
      ? User.countDocuments({ ...scope(req), role: "student" })
      : Enrollment.distinct("user", match).then((x) => x.length),
    req.auth.user.role === "admin"
      ? User.countDocuments({
          ...scope(req),
          role: "student",
          lastActiveAt: { $gte: new Date(Date.now() - 7 * 86400000) },
        })
      : LessonProgress.distinct("user", {
          ...match,
          completedAt: { $gte: new Date(Date.now() - 7 * 86400000) },
        }).then((x) => x.length),
    Enrollment.countDocuments(match),
    LessonProgress.countDocuments(match),
    QuizAttempt.aggregate([
      { $match: { ...match, submittedAt: { $ne: null } } },
      {
        $group: {
          _id: null,
          average: { $avg: "$score" },
          attempts: { $sum: 1 },
          passed: { $sum: { $cond: ["$passed", 1, 0] } },
        },
      },
    ]),
    Enrollment.aggregate([
      { $match: match },
      { $group: { _id: "$course", enrollments: { $sum: 1 } } },
      { $sort: { enrollments: -1 } },
      { $limit: 6 },
    ]),
    Enrollment.aggregate([
      {
        $match: {
          ...match,
          createdAt: { $gte: new Date(Date.now() - 28 * 86400000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          enrollments: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    QuizAttempt.aggregate([
      { $match: { ...match, submittedAt: { $ne: null } } },
      { $unwind: "$answers" },
      {
        $group: {
          _id: { quiz: "$quiz", question: "$answers.question" },
          total: { $sum: 1 },
          correct: { $sum: { $cond: ["$answers.correct", 1, 0] } },
        },
      },
      { $sort: { correct: 1 } },
      { $limit: 12 },
    ]),
    AuditLog.find({
      ...scope(req),
      $or: [
        { entity: { $in: ids.map(String) } },
        { "details.course": { $in: ids } },
      ],
    })
      .populate("actor", "name")
      .sort({ createdAt: -1 })
      .limit(8),
  ]);
  // Recompute eligibility from current required content rather than trusting a stored percent.
  const [enrollmentDocs, progressGroups, passGroups, quizDocs] =
    await Promise.all([
      Enrollment.find(match).select("user course").lean(),
      LessonProgress.aggregate([
        { $match: match },
        {
          $group: {
            _id: { user: "$user", course: "$course" },
            lessons: { $addToSet: "$lesson" },
          },
        },
      ]),
      QuizAttempt.aggregate([
        { $match: { ...match, passed: true, submittedAt: { $ne: null } } },
        {
          $group: {
            _id: { user: "$user", course: "$course" },
            quizzes: { $addToSet: "$quiz" },
          },
        },
      ]),
      Quiz.find({ ...scope(req), course: { $in: ids } }),
    ]);
  const key = (x: any) => `${x.user}:${x.course}`;
  const progressMap = new Map(
    progressGroups.map((g) => [key(g._id), new Set(g.lessons.map(String))]),
  );
  const passMap = new Map(
    passGroups.map((g) => [key(g._id), new Set(g.quizzes.map(String))]),
  );
  const requirementMap = new Map(
    courses.map((c) => [
      String(c._id),
      {
        lessons: lessons(c)
          .filter((l) => l.required)
          .map((l) => String(l._id)),
        quizzes: quizDocs
          .filter((q) => q.required && String(q.course) === String(c._id))
          .map((q) => String(q._id)),
      },
    ]),
  );
  const completeCount = enrollmentDocs.filter((e) => {
    const requirements = requirementMap.get(String(e.course))!;
    return (
      requirements.lessons.length + requirements.quizzes.length > 0 &&
      requirements.lessons.every((l) => progressMap.get(key(e))?.has(l)) &&
      requirements.quizzes.every((q) => passMap.get(key(e))?.has(q))
    );
  }).length;
  res.json({
    students: studentCount,
    activeStudents,
    courses: courses.length,
    enrollments,
    completedLessons: completed,
    completionRate: enrollments
      ? Math.round((completeCount / enrollments) * 100)
      : 0,
    averageScore: Math.round(quizStats[0]?.average || 0),
    attempts: quizStats[0]?.attempts || 0,
    passRate: quizStats[0]?.attempts
      ? Math.round((quizStats[0].passed / quizStats[0].attempts) * 100)
      : 0,
    popular: popular.map((p) => ({
      ...p,
      title: courses.find((c) => String(c._id) === String(p._id))?.title,
    })),
    activity,
    questions: questions.map((q) => ({
      ...q,
      prompt:
        quizDocs
          .find((d) => String(d._id) === String(q._id.quiz))
          ?.questions.find((x: any) => String(x._id) === String(q._id.question))
          ?.prompt || "Archived question",
      accuracy: Math.round((q.correct / q.total) * 100),
    })),
    recent,
  });
}
export async function learners(req: Request, res: Response) {
  const p = pagination.parse(req.query);
  const filter: any = scope(req);
  if (req.auth.user.role === "instructor")
    filter.instructor = req.auth.user._id;
  const courses = await Course.find(filter);
  const match: any = {
    ...scope(req),
    course: { $in: courses.map((c) => c._id) },
  };
  if (req.query.course) {
    if (!courses.some((c) => String(c._id) === req.query.course)) {
      res.json({ items: [], total: 0, pages: 1 });
      return;
    }
    match.course = req.query.course;
  }
  let records = await Enrollment.find(match)
    .populate("user", "name email active")
    .populate("course", "title modules")
    .sort({ updatedAt: -1 })
    .lean();
  if (p.search) {
    const query = p.search.toLowerCase();
    records = records.filter(
      (e) =>
        e.user?.name.toLowerCase().includes(query) ||
        e.user?.email.toLowerCase().includes(query),
    );
  }
  const total = records.length;
  const items = await Promise.all(
    records.slice((p.page - 1) * p.limit, p.page * p.limit).map(async (e) => ({
      ...e,
      progress: await progressFor(req.auth.workspace, e.user._id, e.course),
      attempts: await QuizAttempt.find({
        ...scope(req),
        user: e.user._id,
        course: e.course._id,
        submittedAt: { $ne: null },
      })
        .select("score passed number submittedAt")
        .sort({ submittedAt: -1 }),
    })),
  );
  res.json({
    items,
    total,
    page: p.page,
    pages: Math.max(1, Math.ceil(total / p.limit)),
  });
}

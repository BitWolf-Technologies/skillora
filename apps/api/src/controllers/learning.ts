import type { Request, Response } from "express";
import { z } from "zod";
import {
  Enrollment,
  LessonProgress,
  Bookmark,
  Quiz,
  Certificate,
  Notification,
  transaction,
} from "../models/index.js";
import { AppError, scope, own, lessons } from "../utils.js";
import {
  audit,
  getCourse,
  enrollment,
  progressFor,
  maybeCertificate,
  quizPublic,
} from "../services/learning.js";
import { id } from "../validators/index.js";

export async function learning(req: Request, res: Response) {
  const enrollments = await Enrollment.find(own(req))
    .populate({
      path: "course",
      populate: [
        { path: "category", select: "name" },
        { path: "instructor", select: "name" },
      ],
    })
    .sort({ updatedAt: -1 })
    .lean();
  const items = await Promise.all(
    enrollments
      .filter((e) => e.course && e.course.status === "published")
      .map(async (e) => ({
        ...e,
        progress: await progressFor(
          req.auth.workspace,
          req.auth.user._id,
          e.course,
        ),
      })),
  );
  res.json(items);
}

export async function learningDetail(req: Request, res: Response) {
  const course = await getCourse(req, String(req.params.courseId));
  const e = await enrollment(req, String(course._id));
  const [done, bookmarks, quizzes] = await Promise.all([
    LessonProgress.find({ ...own(req), course: course._id }),
    Bookmark.find({ ...own(req), course: course._id }),
    Quiz.find({ ...scope(req), course: course._id }),
  ]);
  res.json({
    course,
    enrollment: e,
    completedLessons: done.map((d) => String(d.lesson)),
    bookmarks: bookmarks.map((b) => String(b.lesson)),
    quizzes: quizzes.map(quizPublic),
    progress: await progressFor(req.auth.workspace, req.auth.user._id, course),
  });
}

export async function lessonAction(req: Request, res: Response) {
  const course = await getCourse(req, String(req.params.courseId));
  const list = lessons(course);
  const li = list.findIndex((l) => String(l._id) === req.params.lessonId);
  if (li < 0) throw new AppError(404, "Lesson not found.");
  const lesson = list[li];
  const complete = req.path.endsWith("/complete");
  const result = await transaction(async (session) => {
    const e = await enrollment(req, String(course._id), session);
    if (course.sequential && li > 0) {
      const prior = list.slice(0, li).filter((l) => l.required);
      const count = await LessonProgress.countDocuments({
        ...own(req),
        course: course._id,
        lesson: { $in: prior.map((l) => l._id) },
      }).session(session);
      if (count < prior.length)
        throw new AppError(409, "Complete the earlier required lessons first.");
    }
    await Enrollment.updateOne(
      { _id: e._id },
      { $set: { lastLesson: lesson._id, updatedAt: new Date() } },
      { session },
    );
    if (complete) {
      const previous = await LessonProgress.findOne({
        ...own(req),
        course: course._id,
        lesson: lesson._id,
      }).session(session);
      if (!previous) {
        await LessonProgress.create(
          [
            {
              ...own(req),
              course: course._id,
              lesson: lesson._id,
              completedAt: new Date(),
              minutes: lesson.durationMinutes,
            },
          ],
          { session },
        );
        await audit(
          req,
          "lesson.completed",
          String(lesson._id),
          { course: course._id },
          session,
        );
      }
      return maybeCertificate(req, course, session);
    }
    return progressFor(req.auth.workspace, req.auth.user._id, course, session);
  });
  res.json(result);
}

export async function bookmarks(req: Request, res: Response) {
  res.json(
    await Bookmark.find(own(req))
      .populate({
        path: "course",
        match: { status: "published" },
        select:
          "title color art modules._id modules.title modules.lessons._id modules.lessons.title",
      })
      .sort({ createdAt: -1 })
      .lean(),
  );
}

export async function bookmarkAction(req: Request, res: Response) {
  const data =
    req.method === "DELETE"
      ? req.params
      : z.object({ courseId: id, lessonId: id }).parse(req.body);
  const course = await getCourse(req, String(data.courseId));
  await enrollment(req, String(course._id));
  if (!lessons(course).some((l) => String(l._id) === data.lessonId))
    throw new AppError(404, "Lesson not found.");
  const filter = { ...own(req), course: course._id, lesson: data.lessonId };
  if (req.method === "DELETE") await Bookmark.deleteOne(filter);
  else
    await Bookmark.updateOne(
      filter,
      { $setOnInsert: filter },
      { upsert: true },
    );
  res.json({ ok: true });
}

export async function certificates(req: Request, res: Response) {
  res.json(await Certificate.find(own(req)).sort({ issuedAt: -1 }));
}

export async function certificate(req: Request, res: Response) {
  const cert = await Certificate.findOne({
    ...own(req),
    reference: req.params.reference,
  });
  if (!cert) throw new AppError(404, "Certificate not found.");
  res.json({ ...cert.toObject(), demonstration: true });
}

export async function notifications(req: Request, res: Response) {
  res.json(await Notification.find(own(req)).sort({ createdAt: -1 }).limit(50));
}

export async function notificationRead(req: Request, res: Response) {
  const n = await Notification.findOneAndUpdate(
    { ...own(req), _id: req.params.id },
    { $set: { read: true } },
    { new: true },
  );
  if (!n) throw new AppError(404, "Notification not found.");
  res.json(n);
}

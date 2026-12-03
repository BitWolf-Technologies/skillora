import type { Request, Response } from "express";
import { z } from "zod";
import {
  Course,
  CourseCategory,
  Enrollment,
  Quiz,
  ContentFlag,
  transaction,
} from "../models/index.js";
import { AppError, scope, lessons } from "../utils.js";
import { audit, getCourse } from "../services/learning.js";
import { id, courseInput } from "../validators/index.js";

export async function saveCourse(req: Request, res: Response) {
  const data = courseInput.parse(req.body);
  const result = await transaction(async (session) => {
    const category = await CourseCategory.findOne({
      ...scope(req),
      _id: data.category,
    }).session(session);
    if (!category)
      throw new AppError(400, "Choose a category in your workspace.");
    // A write lock prevents a concurrent category deletion from orphaning a course.
    await CourseCategory.updateOne(
      { _id: category._id, ...scope(req) },
      { $inc: { revision: 1 } },
      { session },
    );
    let course = req.params.id
      ? await getCourse(req, String(req.params.id), true)
      : null;
    const { quizzes, ...fields } = data;
    const objectIds = fields.modules
      .flatMap((m) => [m._id, ...m.lessons.map((l) => l._id)])
      .filter(Boolean);
    if (course) {
      const oldLessonIds = lessons(course).map((l) => String(l._id));
      if (
        objectIds.some(
          (v) =>
            !oldLessonIds.includes(String(v)) &&
            !course.modules.some((m: any) => String(m._id) === v),
        )
      )
        throw new AppError(
          400,
          "Curriculum identifiers do not belong to this course.",
        );
      if (
        await Enrollment.exists({ ...scope(req), course: course._id }).session(
          session,
        )
      ) {
        const signature = (mods: any[]) =>
          mods
            .flatMap((m) => m.lessons)
            .map((l) => `${l._id}:${l.required}`)
            .sort()
            .join("|");
        const existingQuizzes = await Quiz.find({
          ...scope(req),
          course: course._id,
        }).session(session);
        const clean = (q: any) =>
          JSON.stringify({
            title: q.title,
            passScore: q.passScore,
            timeLimitSeconds: q.timeLimitSeconds,
            maxAttempts: q.maxAttempts,
            required: q.required,
            questions: q.questions.map((x: any) => ({
              prompt: x.prompt,
              type: x.type,
              options: x.options.map((o: any) => o.text),
              correctOption: x.correctOption,
              explanation: x.explanation,
            })),
          });
        if (
          signature(course.modules) !== signature(fields.modules) ||
          quizzes.length !== existingQuizzes.length ||
          quizzes.some(
            (q) =>
              !existingQuizzes.some(
                (e) => String(e._id) === q._id && clean(e) === clean(q),
              ),
          )
        )
          throw new AppError(
            409,
            "This course has learners. Its lesson requirements and assessments are locked to preserve progress. Create a new course for curriculum changes.",
          );
      }
      course.set(fields);
      await course.save({ session });
    } else {
      const [created] = await Course.create(
        [{ ...scope(req), ...fields, instructor: req.auth.user._id }],
        { session },
      );
      course = created;
    }
    const old = await Quiz.find({ ...scope(req), course: course._id }).session(
      session,
    );
    if (quizzes.some((q) => q._id && !old.some((o) => String(o._id) === q._id)))
      throw new AppError(400, "Assessment does not belong to this course.");
    await Quiz.deleteMany(
      {
        ...scope(req),
        course: course._id,
        _id: { $nin: quizzes.filter((q) => q._id).map((q) => q._id) },
      },
      { session },
    );
    for (const q of quizzes) {
      if (q._id)
        await Quiz.updateOne(
          { ...scope(req), course: course._id, _id: q._id },
          { $set: q },
          { session, runValidators: true },
        );
      else
        await Quiz.create([{ ...scope(req), course: course._id, ...q }], {
          session,
        });
    }
    await audit(
      req,
      "course.saved",
      String(course._id),
      { status: course.status },
      session,
    );
    return course;
  });
  res.status(req.params.id ? 200 : 201).json(result);
}

export async function flags(req: Request, res: Response) {
  const data = z
    .object({
      course: id,
      reason: z
        .string()
        .trim()
        .min(10)
        .max(1000)
        .refine((v) => !/[<>]/.test(v)),
    })
    .parse(req.body);
  await getCourse(req, data.course);
  const f = await ContentFlag.create({
    ...scope(req),
    reporter: req.auth.user._id,
    ...data,
  });
  await audit(req, "content.flagged", String(f._id));
  res.status(201).json(f);
}

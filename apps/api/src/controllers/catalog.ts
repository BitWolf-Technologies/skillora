import type { Request, Response } from "express";
import {
  User,
  Course,
  CourseCategory,
  Enrollment,
  Quiz,
  Notification,
  transaction,
} from "../models/index.js";
import { scope, own, escapeRegex, AppError } from "../utils.js";
import {
  audit,
  getCourse,
  progressFor,
  quizPublic,
} from "../services/learning.js";
import { pagination } from "../validators/index.js";

export async function categories(req: Request, res: Response) {
  res.json(await CourseCategory.find(scope(req)).sort({ name: 1 }).lean());
}

export async function courses(req: Request, res: Response) {
  const p = pagination.parse(req.query);
  const filter: any = { ...scope(req) };
  if (req.query.manage === "true" && req.auth.user.role !== "student") {
    if (req.auth.user.role === "instructor")
      filter.instructor = req.auth.user._id;
  } else filter.status = "published";
  if (p.search)
    filter.$or = [
      { title: { $regex: escapeRegex(p.search), $options: "i" } },
      { subtitle: { $regex: escapeRegex(p.search), $options: "i" } },
    ];
  if (p.category) filter.category = p.category;
  if (p.level) filter.level = p.level;
  const sorts: any = {
    popular: { featured: -1, rating: -1, _id: 1 },
    newest: { createdAt: -1, _id: 1 },
    title: { title: 1, _id: 1 },
  };
  const [items, total] = await Promise.all([
    Course.find(filter)
      .select("-modules.lessons.content -modules.lessons.resources")
      .populate("category", "name")
      .populate("instructor", "name")
      .sort(sorts[p.sort])
      .skip((p.page - 1) * p.limit)
      .limit(p.limit)
      .lean(),
    Course.countDocuments(filter),
  ]);
  res.json({
    items,
    total,
    page: p.page,
    pages: Math.max(1, Math.ceil(total / p.limit)),
  });
}

export async function courseDetail(req: Request, res: Response) {
  const course = await getCourse(req, String(req.params.id));
  const [instructor, category, quizzes, enrolled] = await Promise.all([
    User.findById(course.instructor).select("name bio"),
    CourseCategory.findById(course.category),
    Quiz.find({ ...scope(req), course: course._id }),
    Enrollment.findOne({ ...own(req), course: course._id }),
  ]);
  const canManage =
    req.auth.user.role === "admin" ||
    String(course.instructor) === String(req.auth.user._id);
  const isEnrolled = !!enrolled;
  const result = course.toObject();
  if (!isEnrolled && !canManage)
    result.modules = result.modules.map((m: any) => ({
      ...m,
      lessons: m.lessons.map((l: any) => ({
        _id: l._id,
        title: l.title,
        type: l.type,
        durationMinutes: l.durationMinutes,
        required: l.required,
      })),
    }));
  res.json({
    ...result,
    instructor,
    category,
    quizzes:
      canManage && req.query.edit === "true"
        ? quizzes
        : quizzes.map(quizPublic),
    enrolled: isEnrolled,
    progress: isEnrolled
      ? await progressFor(req.auth.workspace, req.auth.user._id, course)
      : null,
  });
}

export async function enroll(req: Request, res: Response) {
  const course = await getCourse(req, String(req.params.id));
  const result = await transaction(async (session) => {
    const existing = await Enrollment.findOne({
      ...own(req),
      course: course._id,
    }).session(session);
    if (existing) return existing;
    const locked = await Course.updateOne(
      { ...scope(req), _id: course._id, status: "published" },
      { $inc: { revision: 1 } },
      { session },
    );
    if (!locked.matchedCount)
      throw new AppError(
        409,
        "This course is no longer available for enrollment.",
      );
    const [e] = await Enrollment.create([{ ...own(req), course: course._id }], {
      session,
    });
    await Notification.create(
      [
        {
          ...own(req),
          title: "You’re enrolled. Let’s get started!",
          message: `${course.title} is now in My learning.`,
        },
      ],
      { session },
    );
    await audit(req, "course.enrolled", String(course._id), undefined, session);
    return e;
  });
  res.status(201).json(result);
}

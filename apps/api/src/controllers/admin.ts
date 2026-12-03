import type { Request, Response } from "express";
import { z } from "zod";
import {
  User,
  Course,
  CourseCategory,
  Quiz,
  ContentFlag,
  Session,
  transaction,
} from "../models/index.js";
import { AppError, scope, publicUser, escapeRegex, lessons } from "../utils.js";
import { audit, getCourse } from "../services/learning.js";
import { pagination } from "../validators/index.js";

export async function users(req: Request, res: Response) {
  const p = pagination.parse(req.query);
  const filter: any = { ...scope(req) };
  if (p.search)
    filter.$or = [
      { name: { $regex: escapeRegex(p.search), $options: "i" } },
      { email: { $regex: escapeRegex(p.search), $options: "i" } },
    ];
  if (req.query.role)
    filter.role = z
      .enum(["student", "instructor", "admin"])
      .parse(req.query.role);
  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ demoActor: -1, name: 1 })
      .skip((p.page - 1) * p.limit)
      .limit(p.limit),
    User.countDocuments(filter),
  ]);
  res.json({
    items,
    total,
    pages: Math.max(1, Math.ceil(total / p.limit)),
    page: p.page,
  });
}

export async function updateUser(req: Request, res: Response) {
  const data = z
    .object({
      role: z.enum(["student", "instructor", "admin"]).optional(),
      active: z.boolean().optional(),
    })
    .refine((v) => Object.keys(v).length > 0)
    .parse(req.body);
  const user = await User.findOne({ ...scope(req), _id: req.params.id });
  if (!user) throw new AppError(404, "User not found.");
  if (user.demoActor)
    throw new AppError(403, "Designated demo accounts must remain available.");
  await transaction(async (session) => {
    user.set(data);
    await user.save({ session });
    await Session.deleteMany({ ...scope(req), user: user._id }, { session });
    await audit(req, "user.updated", String(user._id), data, session);
  });
  res.json(publicUser(user));
}

export async function saveCategory(req: Request, res: Response) {
  const data = z
    .object({
      name: z
        .string()
        .trim()
        .min(2)
        .max(80)
        .refine((v) => !/[<>]/.test(v)),
      color: z.string().regex(/^#[a-f\d]{6}$/i),
    })
    .parse(req.body);
  const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  let item;
  if (req.params.id) {
    item = await CourseCategory.findOneAndUpdate(
      { ...scope(req), _id: req.params.id },
      { $set: { ...data, slug } },
      { new: true, runValidators: true },
    );
    if (!item) throw new AppError(404, "Category not found.");
  } else item = await CourseCategory.create({ ...scope(req), ...data, slug });
  await audit(req, "category.saved", String(item._id));
  res.json(item);
}

export async function deleteCategory(req: Request, res: Response) {
  await transaction(async (session) => {
    if (
      await Course.exists({ ...scope(req), category: req.params.id }).session(
        session,
      )
    )
      throw new AppError(
        409,
        "Move courses to another category before deleting this category.",
      );
    const result = await CourseCategory.deleteOne(
      { ...scope(req), _id: req.params.id },
      { session },
    );
    if (!result.deletedCount) throw new AppError(404, "Category not found.");
    await audit(
      req,
      "category.deleted",
      String(req.params.id),
      undefined,
      session,
    );
  });
  res.json({ ok: true });
}

export async function adminFlags(req: Request, res: Response) {
  res.json(
    await ContentFlag.find(scope(req))
      .populate("course", "title")
      .populate("reporter", "name")
      .sort({ createdAt: -1 })
      .limit(100),
  );
}

export async function updateFlag(req: Request, res: Response) {
  const { status } = z
    .object({ status: z.enum(["open", "resolved", "dismissed"]) })
    .parse(req.body);
  const result = await ContentFlag.findOneAndUpdate(
    { ...scope(req), _id: req.params.id },
    { $set: { status } },
    { new: true },
  );
  if (!result) throw new AppError(404, "Report not found.");
  await audit(req, "flag.reviewed", String(result._id), { status });
  res.json(result);
}

export async function reviewCourse(req: Request, res: Response) {
  const { reviewed, status } = z
    .object({
      reviewed: z.boolean(),
      status: z.enum(["draft", "published"]).optional(),
    })
    .parse(req.body);
  const course = await getCourse(req, String(req.params.id), true);
  if (status === "published") {
    const quizCount = await Quiz.countDocuments({
      ...scope(req),
      course: course._id,
    });
    if (!quizCount || !lessons(course).some((l) => l.required))
      throw new AppError(
        400,
        "A published course needs lessons and assessments.",
      );
  }
  course.reviewed = reviewed;
  if (status) course.status = status;
  await course.save();
  await audit(req, "course.reviewed", String(course._id), { reviewed, status });
  res.json(course);
}

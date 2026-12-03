import { z } from "zod";
export const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid identifier");
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((v) => !/[<>\x00-\x08]/.test(v), "Use plain text without HTML");
const url = z
  .string()
  .max(500)
  .refine(
    (v) => /^\/(?!\/)[a-zA-Z0-9/_.-]+$/.test(v) || /^https:\/\//.test(v),
    "Use a local path or HTTPS URL",
  );
const resource = z.object({
  _id: id.optional(),
  title: text(120),
  url,
  kind: z.enum(["link", "download"]).default("link"),
});
const lesson = z
  .object({
    _id: id.optional(),
    title: text(160),
    type: z.enum(["text", "video"]),
    content: text(20000),
    videoUrl: url.optional(),
    durationMinutes: z.number().int().min(1).max(240),
    required: z.boolean(),
    resources: z.array(resource).max(20),
  })
  .refine(
    (v) => v.type !== "video" || !!v.videoUrl,
    "Video lessons need a video URL",
  );
const question = z
  .object({
    _id: id.optional(),
    prompt: text(1000),
    type: z.enum(["multiple-choice", "true-false"]),
    options: z
      .array(z.object({ _id: id.optional(), text: text(500) }))
      .min(2)
      .max(6),
    correctOption: z.number().int().min(0),
    explanation: text(2000),
  })
  .superRefine((v, c) => {
    if (v.correctOption >= v.options.length)
      c.addIssue({
        code: "custom",
        message: "Correct answer must be an available option",
      });
    if (v.type === "true-false" && v.options.length !== 2)
      c.addIssue({
        code: "custom",
        message: "True/false questions need exactly two options",
      });
  });
export const quizInput = z.object({
  _id: id.optional(),
  title: text(160),
  passScore: z.number().int().min(1).max(100),
  timeLimitSeconds: z.number().int().min(30).max(7200),
  maxAttempts: z.number().int().min(1).max(20),
  required: z.boolean(),
  questions: z.array(question).min(1).max(50),
});
export const courseInput = z
  .object({
    title: text(160),
    subtitle: text(250),
    description: text(10000),
    category: id,
    level: z.enum(["Beginner", "Intermediate", "Advanced"]),
    status: z.enum(["draft", "published"]),
    color: z.enum([
      "violet",
      "blue",
      "orange",
      "green",
      "pink",
      "cyan",
      "yellow",
      "slate",
    ]),
    art: z.enum([
      "design",
      "code",
      "marketing",
      "business",
      "figma",
      "data",
      "communication",
      "photo",
      "growth",
    ]),
    sequential: z.boolean(),
    objectives: z.array(text(300)).max(12),
    modules: z
      .array(
        z.object({
          _id: id.optional(),
          title: text(160),
          lessons: z.array(lesson).min(1).max(50),
        }),
      )
      .min(1)
      .max(30),
    quizzes: z.array(quizInput).max(20),
  })
  .superRefine((v, c) => {
    if (
      v.status === "published" &&
      (!v.quizzes.length ||
        !v.modules.some((m) => m.lessons.some((l) => l.required)))
    )
      c.addIssue({
        code: "custom",
        message:
          "Published courses need required lessons and at least one assessment",
      });
    const ids = v.modules
      .flatMap((m) => [m._id, ...m.lessons.map((l) => l._id)])
      .filter(Boolean);
    if (new Set(ids).size !== ids.length)
      c.addIssue({
        code: "custom",
        message: "Curriculum identifiers must be unique",
      });
  });
export const pagination = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().trim().max(120).default(""),
  category: z.union([id, z.literal("")]).optional(),
  level: z.enum(["Beginner", "Intermediate", "Advanced", ""]).optional(),
  sort: z.enum(["popular", "newest", "title"]).default("popular"),
});
export const profileInput = z.object({
  name: text(100),
  bio: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !/[<>]/.test(v)),
});

import mongoose, { Schema } from "mongoose";
const oid = Schema.Types.ObjectId;
const scope = {
  workspace: { type: oid, ref: "Workspace", required: true, index: true },
};
const options = { timestamps: true, strict: true };
const model = (name: string, schema: Schema) =>
  mongoose.models[name] || mongoose.model(name, schema);
const workspaceSchema = new Schema(
  {
    name: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    demo: { type: Boolean, default: true },
  },
  options,
);
workspaceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Workspace = model("Workspace", workspaceSchema);
const userSchema = new Schema(
  {
    ...scope,
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      required: true,
    },
    active: { type: Boolean, default: true },
    demoActor: { type: Boolean, default: false },
    bio: { type: String, default: "" },
    avatar: { type: String, default: "" },
    lastActiveAt: { type: Date, default: Date.now },
  },
  options,
);
userSchema.index({ workspace: 1, email: 1 }, { unique: true });
userSchema.index({ workspace: 1, role: 1 });
export const User = model("User", userSchema);
const profileSchema = () =>
  new Schema(
    {
      ...scope,
      user: { type: oid, ref: "User", required: true },
      headline: String,
      interests: [String],
    },
    options,
  ).index({ workspace: 1, user: 1 }, { unique: true });
export const Student = model("Student", profileSchema());
export const Instructor = model("Instructor", profileSchema());
const categorySchema = new Schema(
  {
    ...scope,
    name: { type: String, required: true },
    slug: { type: String, required: true },
    color: { type: String, default: "#7C3AED" },
    revision: { type: Number, default: 0 },
  },
  options,
);
categorySchema.index({ workspace: 1, slug: 1 }, { unique: true });
export const CourseCategory = model("CourseCategory", categorySchema);
const resourceSchema = new Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  kind: { type: String, enum: ["link", "download"], default: "link" },
});
const lessonSchema = new Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ["text", "video"], default: "text" },
  content: { type: String, required: true },
  videoUrl: String,
  durationMinutes: { type: Number, min: 1, default: 6 },
  required: { type: Boolean, default: true },
  resources: [resourceSchema],
});
const moduleSchema = new Schema({
  title: { type: String, required: true },
  lessons: [lessonSchema],
});
const courseSchema = new Schema(
  {
    ...scope,
    title: { type: String, required: true, maxlength: 160 },
    subtitle: String,
    description: { type: String, required: true },
    category: { type: oid, ref: "CourseCategory", required: true },
    instructor: { type: oid, ref: "User", required: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    color: { type: String, default: "violet" },
    art: { type: String, default: "design" },
    priceMinor: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isInteger,
    },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    sequential: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    objectives: [String],
    modules: [moduleSchema],
    reviewed: { type: Boolean, default: false },
    revision: { type: Number, default: 0 },
  },
  options,
);
courseSchema.index({ workspace: 1, status: 1, category: 1 });
courseSchema.index({ workspace: 1, instructor: 1 });
export const Course = model("Course", courseSchema);
const enrollmentSchema = new Schema(
  {
    ...scope,
    user: { type: oid, ref: "User", required: true },
    course: { type: oid, ref: "Course", required: true },
    lastLesson: oid,
    completedAt: Date,
  },
  options,
);
enrollmentSchema.index({ workspace: 1, user: 1, course: 1 }, { unique: true });
export const Enrollment = model("Enrollment", enrollmentSchema);
const progressSchema = new Schema(
  {
    ...scope,
    user: { type: oid, ref: "User", required: true },
    course: { type: oid, ref: "Course", required: true },
    lesson: { type: oid, required: true },
    completedAt: { type: Date, required: true },
    minutes: { type: Number, default: 0 },
  },
  options,
);
progressSchema.index(
  { workspace: 1, user: 1, course: 1, lesson: 1 },
  { unique: true },
);
export const LessonProgress = model("LessonProgress", progressSchema);
const bookmarkSchema = new Schema(
  {
    ...scope,
    user: { type: oid, ref: "User", required: true },
    course: { type: oid, ref: "Course", required: true },
    lesson: { type: oid, required: true },
  },
  options,
);
bookmarkSchema.index(
  { workspace: 1, user: 1, course: 1, lesson: 1 },
  { unique: true },
);
export const Bookmark = model("Bookmark", bookmarkSchema);
const optionSchema = new Schema({ text: { type: String, required: true } });
const questionSchema = new Schema({
  prompt: { type: String, required: true },
  type: {
    type: String,
    enum: ["multiple-choice", "true-false"],
    default: "multiple-choice",
  },
  options: {
    type: [optionSchema],
    validate: (v: unknown[]) => v.length >= 2 && v.length <= 6,
  },
  correctOption: { type: Number, required: true, min: 0 },
  explanation: { type: String, required: true },
});
const quizSchema = new Schema(
  {
    ...scope,
    course: { type: oid, ref: "Course", required: true },
    title: { type: String, required: true },
    passScore: { type: Number, default: 70, min: 1, max: 100 },
    timeLimitSeconds: { type: Number, default: 600, min: 30, max: 7200 },
    maxAttempts: { type: Number, default: 5, min: 1, max: 20 },
    required: { type: Boolean, default: true },
    questions: {
      type: [questionSchema],
      validate: (v: unknown[]) => v.length > 0,
    },
  },
  options,
);
quizSchema.index({ workspace: 1, course: 1 });
export const Quiz = model("Quiz", quizSchema);
const answerSchema = new Schema(
  {
    question: { type: oid, required: true },
    selectedOption: { type: Number, required: true },
    correct: { type: Boolean, required: true },
  },
  { _id: false },
);
const attemptSchema = new Schema(
  {
    ...scope,
    user: { type: oid, ref: "User", required: true },
    quiz: { type: oid, ref: "Quiz", required: true },
    course: { type: oid, ref: "Course", required: true },
    number: { type: Number, required: true },
    startedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    submittedAt: Date,
    score: Number,
    passed: Boolean,
    answers: [answerSchema],
    snapshot: { type: Schema.Types.Mixed, select: false },
  },
  options,
);
attemptSchema.index(
  { workspace: 1, user: 1, quiz: 1, number: 1 },
  { unique: true },
);
attemptSchema.index({ workspace: 1, course: 1, submittedAt: 1 });
export const QuizAttempt = model("QuizAttempt", attemptSchema);
const certificateSchema = new Schema(
  {
    ...scope,
    user: { type: oid, ref: "User", required: true },
    course: { type: oid, ref: "Course", required: true },
    enrollment: { type: oid, ref: "Enrollment", required: true },
    reference: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
    studentName: { type: String, required: true },
    courseTitle: { type: String, required: true },
  },
  options,
);
certificateSchema.index({ workspace: 1, user: 1, course: 1 }, { unique: true });
export const Certificate = model("Certificate", certificateSchema);
export const Notification = model(
  "Notification",
  new Schema(
    {
      ...scope,
      user: { type: oid, ref: "User", required: true },
      title: String,
      message: String,
      read: { type: Boolean, default: false },
      kind: { type: String, default: "learning" },
    },
    options,
  ).index({ workspace: 1, user: 1, createdAt: -1 }),
);
export const ContentFlag = model(
  "ContentFlag",
  new Schema(
    {
      ...scope,
      reporter: { type: oid, ref: "User", required: true },
      course: { type: oid, ref: "Course", required: true },
      reason: { type: String, required: true },
      status: {
        type: String,
        enum: ["open", "resolved", "dismissed"],
        default: "open",
      },
    },
    options,
  ),
);
export const AuditLog = model(
  "AuditLog",
  new Schema(
    {
      ...scope,
      actor: { type: oid, ref: "User" },
      action: { type: String, required: true },
      entity: String,
      details: Schema.Types.Mixed,
    },
    options,
  ).index({ workspace: 1, createdAt: -1 }),
);
const sessionSchema = new Schema(
  {
    ...scope,
    user: { type: oid, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  options,
);
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Session = model("Session", sessionSchema);
export const Migration = model(
  "Migration",
  new Schema({
    version: { type: Number, required: true, unique: true },
    name: String,
    appliedAt: Date,
  }),
);
export const tenantModels = [
  User,
  Student,
  Instructor,
  CourseCategory,
  Course,
  Enrollment,
  LessonProgress,
  Bookmark,
  Quiz,
  QuizAttempt,
  Certificate,
  Notification,
  ContentFlag,
  AuditLog,
  Session,
];
export async function connect(uri: string) {
  await mongoose.connect(uri);
}
export async function transaction<T>(
  work: (session: mongoose.ClientSession) => Promise<T>,
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    return (await session.withTransaction(() => work(session))) as T;
  } finally {
    await session.endSession();
  }
}

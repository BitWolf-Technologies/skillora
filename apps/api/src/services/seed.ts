import { sampleLesson, subjectQuestions } from "./content.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import {
  User,
  Student,
  Instructor,
  CourseCategory,
  Course,
  Enrollment,
  LessonProgress,
  Quiz,
  QuizAttempt,
  Notification,
  ContentFlag,
  AuditLog,
} from "../models/index.js";
import { lessons } from "../utils.js";
export const categoryNames = [
  "Design",
  "Development",
  "Marketing",
  "Business",
  "Communication",
  "Data & Analytics",
  "Photography",
  "Personal Growth",
];
const instructors = [
  "Olivia Bennett",
  "Marcus Chen",
  "Amara Okafor",
  "Theo Williams",
  "Sofia Martinez",
  "Daniel Park",
  "Priya Sharma",
  "Noah Brooks",
  "Elena Rossi",
  "James Cooper",
  "Zara Ahmed",
  "Lucas Meyer",
];
const courseData = [
  [
    "Design systems, from the ground up",
    "Build cohesive digital experiences that scale.",
    "Design",
    "Intermediate",
    "violet",
    "design",
    "Olivia Bennett",
  ],
  [
    "The complete modern web developer",
    "Turn an idea into a fast, accessible web application.",
    "Development",
    "Beginner",
    "blue",
    "code",
    "Marcus Chen",
  ],
  [
    "Brand storytelling that connects",
    "Find your voice. Tell a story people remember.",
    "Marketing",
    "Beginner",
    "orange",
    "marketing",
    "Amara Okafor",
  ],
  [
    "Lead with clarity & confidence",
    "Practical tools for thoughtful, effective leadership.",
    "Business",
    "Intermediate",
    "green",
    "business",
    "Theo Williams",
  ],
  [
    "Figma for product designers",
    "From your first frame to a production-ready prototype.",
    "Design",
    "Beginner",
    "pink",
    "figma",
    "Sofia Martinez",
  ],
  [
    "Data storytelling with Python",
    "Transform raw data into decisions that matter.",
    "Data & Analytics",
    "Intermediate",
    "cyan",
    "data",
    "Daniel Park",
  ],
  [
    "Speak so people listen",
    "Make every presentation clear, confident and memorable.",
    "Communication",
    "Beginner",
    "yellow",
    "communication",
    "Priya Sharma",
  ],
  [
    "The art of everyday photography",
    "See the light. Capture the moments that matter.",
    "Photography",
    "Beginner",
    "slate",
    "photo",
    "Noah Brooks",
  ],
  [
    "Typography for digital products",
    "Create rhythm, hierarchy and character with type.",
    "Design",
    "Intermediate",
    "violet",
    "design",
    "Olivia Bennett",
  ],
  [
    "Building resilient React applications",
    "Design predictable components and state boundaries.",
    "Development",
    "Advanced",
    "blue",
    "code",
    "Marcus Chen",
  ],
  [
    "Search marketing foundations",
    "Build an ethical, measurable organic growth strategy.",
    "Marketing",
    "Beginner",
    "green",
    "marketing",
    "Zara Ahmed",
  ],
  [
    "Finance for creative founders",
    "Understand cash flow and plan a sustainable business.",
    "Business",
    "Beginner",
    "orange",
    "business",
    "James Cooper",
  ],
  [
    "Writing for the user experience",
    "Write interfaces that help people move forward.",
    "Communication",
    "Intermediate",
    "pink",
    "communication",
    "Priya Sharma",
  ],
  [
    "Practical SQL-free data analysis",
    "Explore document data and communicate useful patterns.",
    "Data & Analytics",
    "Beginner",
    "cyan",
    "data",
    "Daniel Park",
  ],
  [
    "A mindful approach to productivity",
    "Build focused routines that leave room for life.",
    "Personal Growth",
    "Beginner",
    "green",
    "growth",
    "Lucas Meyer",
  ],
  [
    "Colour & composition essentials",
    "Build a visual language with intention and balance.",
    "Design",
    "Beginner",
    "yellow",
    "design",
    "Sofia Martinez",
  ],
  [
    "Accessible interfaces for everyone",
    "Make inclusive design part of your everyday process.",
    "Development",
    "Intermediate",
    "violet",
    "code",
    "Marcus Chen",
  ],
  [
    "Customer discovery in practice",
    "Validate the problem before you build the solution.",
    "Business",
    "Intermediate",
    "blue",
    "business",
    "Theo Williams",
  ],
  [
    "Social content with a purpose",
    "Create a meaningful content plan, then measure it.",
    "Marketing",
    "Beginner",
    "orange",
    "marketing",
    "Amara Okafor",
  ],
  [
    "Portraits in natural light",
    "Work with simple light to make expressive portraits.",
    "Photography",
    "Intermediate",
    "slate",
    "photo",
    "Noah Brooks",
  ],
];
const firstNames = [
  "Avery",
  "Liam",
  "Maya",
  "Ethan",
  "Isla",
  "Arjun",
  "Grace",
  "Omar",
  "Luna",
  "Oliver",
  "Aisha",
  "Henry",
  "Chloe",
  "Leo",
  "Nora",
  "Yusuf",
  "Ella",
  "Finn",
  "Layla",
  "Oscar",
];
const lastNames = [
  "Morgan",
  "Patel",
  "Wilson",
  "Ali",
  "Reed",
  "Kim",
  "Hassan",
  "Taylor",
  "Singh",
  "Rivera",
];
const topics = [
  "Start with the right problem",
  "Research & discovery",
  "Principles into practice",
  "Build your first solution",
  "Review, refine & collaborate",
  "Your final project",
];
export async function seedWorkspace(
  workspace: mongoose.Types.ObjectId,
  session: mongoose.ClientSession,
) {
  const opts = { session };
  const passwordHash = await bcrypt.hash(env.DEMO_PASSWORD, 12);
  const instructorDocs = await User.insertMany(
    instructors.map((name, i) => ({
      workspace,
      name,
      email:
        i === 0
          ? "instructor@skillora.demo"
          : `instructor${i + 1}@skillora.demo`,
      passwordHash,
      role: "instructor",
      demoActor: i === 0,
      bio: "Independent educator, practitioner and lifelong learner.",
    })),
    opts,
  );
  const studentDocs = await User.insertMany(
    Array.from({ length: 200 }, (_, i) => ({
      workspace,
      name:
        i === 0
          ? "Alex Morgan"
          : `${firstNames[i % 20]} ${lastNames[Math.floor(i / 20)]}`,
      email:
        i === 0 ? "student@skillora.demo" : `learner${i + 1}@skillora.demo`,
      passwordHash,
      role: "student",
      demoActor: i === 0,
      lastActiveAt: new Date(Date.now() - (i % 20) * 86400000),
      bio:
        i === 0
          ? "Product designer. Curious by nature. Learning a little every day."
          : "",
    })),
    opts,
  );
  const [admin] = await User.insertMany(
    [
      {
        workspace,
        name: "Jordan Ellis",
        email: "admin@skillora.demo",
        passwordHash,
        role: "admin",
        demoActor: true,
      },
    ],
    opts,
  );
  await Student.insertMany(
    studentDocs.map((u) => ({
      workspace,
      user: u._id,
      interests: ["Design", "Development"],
    })),
    opts,
  );
  await Instructor.insertMany(
    instructorDocs.map((u) => ({
      workspace,
      user: u._id,
      headline: "Skillora educator",
    })),
    opts,
  );
  const categories = await CourseCategory.insertMany(
    categoryNames.map((name, i) => ({
      workspace,
      name,
      slug: name.toLowerCase().replace(/[^a-z]+/g, "-"),
      color: ["#7C3AED", "#2563EB", "#EA580C", "#059669"][i % 4],
    })),
    opts,
  );
  const courses = await Course.insertMany(
    courseData.map(
      ([title, subtitle, category, level, color, art, instructor], ci) => ({
        workspace,
        title,
        subtitle,
        description: `${subtitle} This hands-on course pairs clear explanations with practical exercises for the fictional Juniper Studio project. You will build confidence, collect reusable frameworks and finish with a concrete project you can explain to a colleague.`,
        category: categories.find((c) => c.name === category)!._id,
        instructor: instructorDocs.find((u) => u.name === instructor)!._id,
        status: "published",
        level,
        color,
        art,
        featured: ci < 4,
        sequential: ci === 9,
        priceMinor: 0,
        rating: [4.9, 4.8, 4.9, 4.7, 4.9][ci % 5],
        objectives: [
          "Turn an ambiguous brief into a clear, measurable goal",
          "Apply a repeatable framework to a realistic project",
          "Explain your decisions and use feedback to improve",
        ],
        modules: [
          {
            title: "01 · The foundations",
            lessons: topics.slice(0, 3).map((t, i) => ({
              title: t,
              type: i === 0 ? "video" : "text",
              videoUrl: i === 0 ? "/media/learning-intro.mp4" : undefined,
              content: sampleLesson(category, title, i),
              durationMinutes: [8, 12, 10][i],
              required: true,
              resources: [
                {
                  title: "Practice worksheet (text)",
                  url: "/resources/practice-worksheet.txt",
                  kind: "download",
                },
              ],
            })),
          },
          {
            title: "02 · Put it into practice",
            lessons: topics.slice(3).map((t, i) => ({
              title: t,
              type: "text",
              content: sampleLesson(category, title, i + 3),
              durationMinutes: [14, 9, 15][i],
              required: true,
              resources: [
                {
                  title: "Project reflection worksheet",
                  url: "/resources/practice-worksheet.txt",
                  kind: "download",
                },
              ],
            })),
          },
        ],
      }),
    ),
    opts,
  );
  const quizzes = await Quiz.insertMany(
    courses.flatMap((course, ci) =>
      Array.from({ length: ci < 10 ? 3 : 2 }, (_, qi) => ({
        workspace,
        course: course._id,
        title: [
          "Foundation check-in",
          "Practice & principles",
          "Final knowledge check",
        ][qi],
        passScore: 70,
        timeLimitSeconds: 600,
        maxAttempts: 5,
        questions:
          qi > 0
            ? subjectQuestions(courseData[ci][2], qi)
            : [
                {
                  prompt:
                    "What should you establish before choosing a solution?",
                  type: "multiple-choice",
                  options: [
                    { text: "A clear problem and measurable outcome" },
                    { text: "The most popular tool" },
                    { text: "A complete set of features" },
                    { text: "A final visual treatment" },
                  ],
                  correctOption: 0,
                  explanation:
                    "A clear problem and measurable outcome give every subsequent decision a purpose.",
                },
                {
                  prompt:
                    "Testing a small idea with feedback is more useful than waiting for a perfect first attempt.",
                  type: "true-false",
                  options: [{ text: "True" }, { text: "False" }],
                  correctOption: 0,
                  explanation:
                    "Small tests reduce uncertainty and make improvements easier.",
                },
                {
                  prompt: "Which approach best supports a decision?",
                  type: "multiple-choice",
                  options: [
                    { text: "Choose the most visually complex option" },
                    { text: "Use customer evidence and explain the tradeoffs" },
                    { text: "Avoid feedback until the end" },
                    { text: "Copy a competitor without research" },
                  ],
                  correctOption: 1,
                  explanation:
                    "Customer evidence and explicit tradeoffs support thoughtful, defensible decisions.",
                },
              ],
      })),
    ),
    opts,
  );
  const enrollments: any[] = [];
  const progresses: any[] = [];
  const attempts: any[] = [];
  for (let si = 0; si < 200; si++)
    for (let slot = 0; slot < (si === 0 ? 3 : 2 + (si % 3)); slot++) {
      const ci = si === 0 ? [0, 1, 4][slot] : (si * 3 + slot * 7) % 20;
      const course = courses[ci];
      const date = new Date(Date.now() - ((si + slot) % 28) * 86400000);
      const enrollmentId = new mongoose.Types.ObjectId();
      const done = si === 0 ? [2, 1, 0][slot] : si % 7;
      enrollments.push({
        _id: enrollmentId,
        workspace,
        user: studentDocs[si]._id,
        course: course._id,
        lastLesson: lessons(course)[Math.min(done, 5)]._id,
        createdAt: date,
        updatedAt: date,
      });
      lessons(course)
        .slice(0, done)
        .forEach((l: any, li: number) =>
          progresses.push({
            workspace,
            user: studentDocs[si]._id,
            course: course._id,
            lesson: l._id,
            minutes: l.durationMinutes,
            completedAt: new Date(Date.now() - ((si + li) % 7) * 86400000),
          }),
        );
      if (si > 0 && done >= 3)
        for (const q of quizzes.filter(
          (q) => String(q.course) === String(course._id),
        )) {
          const passed = si % 5 !== 0;
          attempts.push({
            workspace,
            user: studentDocs[si]._id,
            course: course._id,
            quiz: q._id,
            number: 1,
            startedAt: date,
            expiresAt: new Date(+date + 600000),
            submittedAt: new Date(+date + 90000),
            score: passed ? 100 : 33,
            passed,
            answers: q.questions.map((question: any, i: number) => ({
              question: question._id,
              selectedOption:
                passed || i === 0
                  ? question.correctOption
                  : (question.correctOption + 1) % question.options.length,
              correct: passed || i < 1,
            })),
          });
        }
    }
  await Enrollment.insertMany(enrollments, opts);
  await LessonProgress.insertMany(progresses, opts);
  await QuizAttempt.insertMany(attempts, opts);
  await Notification.insertMany(
    [
      {
        workspace,
        user: studentDocs[0]._id,
        title: "Your next chapter starts here",
        message:
          "Welcome to your private Skillora demo. Your learning progress is saved as you go.",
      },
      {
        workspace,
        user: studentDocs[0]._id,
        title: "A little progress, every day",
        message:
          "Continue Design systems, from the ground up. Your next lesson is ready.",
      },
      {
        workspace,
        user: instructorDocs[0]._id,
        title: "Your classroom is ready",
        message:
          "Explore learner progress and assessment results in your instructor dashboard.",
      },
    ],
    opts,
  );
  await ContentFlag.create(
    [
      {
        workspace,
        reporter: studentDocs[5]._id,
        course: courses[8]._id,
        reason: "Please add a text alternative to the typography exercise.",
        status: "open",
      },
    ],
    opts,
  );
  await AuditLog.create(
    [
      {
        workspace,
        actor: admin._id,
        action: "workspace.seeded",
        entity: String(workspace),
        details: {
          students: 200,
          instructors: 12,
          courses: 20,
          lessons: 120,
          quizzes: 50,
        },
      },
    ],
    opts,
  );
  return { student: studentDocs[0], instructor: instructorDocs[0], admin };
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BookOpen,
  Users,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Plus,
  PenLine,
  Trash2,
  Save,
  ChevronDown,
  Flag,
  ShieldCheck,
  Download,
  Eye,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { api, post, patch } from "@/lib/api";
import { initials, allLessons, downloadText } from "@/lib/utils";
import {
  Button,
  Loading,
  ErrorState,
  Empty,
  Pagination,
  SearchBox,
  Progress,
  Badge,
  Dialog,
  Spinner,
} from "./ui";
import { CourseArt } from "./art";
import { PageHeading } from "./student";
export function ManagementOverview({
  user,
  analytics = false,
}: {
  user: any;
  analytics?: boolean;
}) {
  const query = useQuery({
    queryKey: ["management-dashboard", user.role],
    queryFn: () => api("/dashboard"),
  });
  if (query.isPending) return <Loading />;
  if (query.error)
    return (
      <ErrorState error={query.error} retry={() => void query.refetch()} />
    );
  const d = query.data;
  const admin = user.role === "admin";
  const series = Array.from({ length: 28 }, (_, i) => {
    const day = new Date();
    day.setUTCDate(day.getUTCDate() - 27 + i);
    const key = day.toISOString().slice(0, 10);
    return {
      date: day.toLocaleDateString("en", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      enrollments: d.activity.find((a: any) => a._id === key)?.enrollments || 0,
    };
  });
  return (
    <>
      <PageHeading
        eyebrow={
          admin ? "THE BIG PICTURE" : "MAKE A DIFFERENCE, ONE LEARNER AT A TIME"
        }
        title={
          analytics
            ? "Learning, in perspective."
            : `Good to see you, ${user.name.split(" ")[0]}.`
        }
        description={
          admin
            ? "A clear view of your people, courses and the progress they’re making."
            : "Your knowledge is opening new doors. Here’s how your classroom is growing."
        }
        action={
          !admin ? (
            <Button asChild>
              <Link href="/instructor/courses/new">
                <Plus size={17} />
                Create a course
              </Link>
            </Button>
          ) : (
            <Badge>
              <ShieldCheck size={14} />
              Administrator workspace
            </Badge>
          )
        }
      />
      <div className="stats-grid management-stats">
        {[
          [Users, d.students, "Total students", "violet"],
          [
            BookOpen,
            d.courses,
            admin ? "Total courses" : "Your courses",
            "blue",
          ],
          [GraduationCap, d.enrollments, "Course enrollments", "orange"],
          [CheckCircle2, `${d.completionRate}%`, "Completion rate", "green"],
        ].map(([Icon, value, label, color]: any) => (
          <div className="stat-card" key={label}>
            <span className={`stat-icon stat-${color}`}>
              <Icon size={22} />
            </span>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="analytics-grid">
        <section className="panel chart-panel">
          <div className="row spread">
            <div>
              <h2>A growing learning community</h2>
              <p className="muted">New enrollments across the last 28 days</p>
            </div>
            <Badge>Last 28 days</Badge>
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={series}
                margin={{ top: 20, right: 12, bottom: 0, left: -25 }}
              >
                <defs>
                  <linearGradient
                    id="enrollmentFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.2} />
                    <stop
                      offset="100%"
                      stopColor="#7C3AED"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 5"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={40}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--text)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="enrollments"
                  name="New enrollments"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fill="url(#enrollmentFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel performance-summary">
          <h2>Learning that sticks.</h2>
          <p className="muted">A closer look at engagement and assessment.</p>
          {[
            [`${d.averageScore}%`, "Average quiz score"],
            [`${d.passRate}%`, "Assessment pass rate"],
            [d.activeStudents, "Active learners · last 7 days"],
            [d.attempts, "Submitted quiz attempts"],
          ].map(([v, l]) => (
            <div key={l}>
              <span>{l}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </section>
      </div>
      <div className="analytics-grid">
        <section className="panel">
          <h2>Courses sparking curiosity</h2>
          <p className="muted">Ranked by actual workspace enrollments</p>
          <div className="popular-list">
            {d.popular.map((c: any, i: number) => (
              <div key={c._id}>
                <span className="rank">0{i + 1}</span>
                <div>
                  <Link href={`/courses/${c._id}`}>{c.title}</Link>
                  <Progress
                    value={
                      d.popular[0]?.enrollments
                        ? (c.enrollments / d.popular[0].enrollments) * 100
                        : 0
                    }
                  />
                </div>
                <strong>
                  {c.enrollments}
                  <small>learners</small>
                </strong>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Where learners need a little help</h2>
          <p className="muted">Question accuracy across submitted answers</p>
          {d.questions.length ? (
            <div className="difficulty-list">
              {d.questions.slice(0, 5).map((q: any, i: number) => (
                <div key={i}>
                  <p>{q.prompt}</p>
                  <div className="row spread">
                    <span className="muted">{q.total} answers</span>
                    <strong
                      className={
                        q.accuracy < 70 ? "warning-text" : "correct-text"
                      }
                    >
                      {q.accuracy}% correct
                    </strong>
                  </div>
                  <Progress value={q.accuracy} />
                </div>
              ))}
            </div>
          ) : (
            <Empty
              title="A fresh start"
              description="Question insights appear after a learner submits a quiz."
            />
          )}
        </section>
      </div>
      {!admin && (
        <section className="panel">
          <div className="row spread">
            <h2>Stay close to your learners</h2>
            <Link className="text-link" href="/instructor/learners">
              Student progress <ArrowRight size={15} />
            </Link>
          </div>
          <p className="muted">
            Open Student progress to find Alex Morgan’s activity, lesson
            completion and server-graded quiz results.
          </p>
        </section>
      )}
      <p className="fine-print">
        Metrics are calculated from MongoDB records in your private demo
        workspace. Seeded historical learning activity is fictional. Active
        learners are measured over seven days in UTC.
      </p>
    </>
  );
}
export function ManagedCourses({ user }: { user: any }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const qc = useQueryClient();
  const admin = user.role === "admin";
  const query = useQuery({
    queryKey: ["managed-courses", search, page, user.role],
    queryFn: () =>
      api(
        `/courses?manage=true&limit=9&page=${page}&search=${encodeURIComponent(search)}`,
      ),
  });
  const review = useMutation({
    mutationFn: (course: any) =>
      patch(`/admin/courses/${course._id}`, { reviewed: !course.reviewed }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["managed-courses"] });
      toast.success("Course review updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        eyebrow={
          admin ? "A THOUGHTFUL STANDARD" : "YOUR KNOWLEDGE, THEIR NEXT CHAPTER"
        }
        title={
          admin
            ? "Courses worth sharing."
            : "Your classroom, thoughtfully built."
        }
        description={
          admin
            ? "Review published content and keep the learning experience meaningful."
            : "Create, refine and share the things you know best."
        }
        action={
          !admin ? (
            <Button asChild>
              <Link href="/instructor/courses/new">
                <Plus size={17} />
                Create a course
              </Link>
            </Button>
          ) : undefined
        }
      />
      <div className="filter-row">
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        <Badge>
          {admin ? "All workspace courses" : "Only your authorized courses"}
        </Badge>
      </div>
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : query.data.items.length ? (
        <>
          <div className="grid three">
            {query.data.items.map((c: any) => (
              <article className="course-card managed-card" key={c._id}>
                <CourseArt color={c.color} art={c.art} />
                <div className="course-card-body">
                  <div className="row spread">
                    <Badge
                      className={
                        c.status === "published" ? "success-badge" : ""
                      }
                    >
                      {c.status}
                    </Badge>
                    <span className="muted">{c.category?.name}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p className="muted">
                    {allLessons(c).length} lessons · {c.level}
                  </p>
                  <div className="row spread">
                    {admin ? (
                      <>
                        <Button
                          size="sm"
                          variant={c.reviewed ? "secondary" : "default"}
                          disabled={review.isPending}
                          onClick={() => review.mutate(c)}
                        >
                          <CheckCircle2 size={15} />
                          {c.reviewed ? "Reviewed" : "Mark reviewed"}
                        </Button>
                        <Button size="sm" variant="ghost" asChild>
                          <Link
                            href={`/courses/${c._id}`}
                            aria-label={`Preview ${c.title}`}
                          >
                            <Eye size={17} />
                          </Link>
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant="secondary" asChild>
                          <Link href={`/instructor/courses/${c._id}/edit`}>
                            <PenLine size={15} />
                            Edit course
                          </Link>
                        </Button>
                        <Link
                          className="text-link"
                          href={`/instructor/learners?course=${c._id}`}
                        >
                          Students <ArrowRight size={14} />
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <Pagination {...query.data} onChange={setPage} />
        </>
      ) : (
        <Empty
          title="Your next course starts here"
          description="Give your knowledge a home with a new course."
          action={
            !admin ? (
              <Button asChild>
                <Link href="/instructor/courses/new">Create a course</Link>
              </Button>
            ) : undefined
          }
        />
      )}
    </>
  );
}
const newLesson = () => ({
  title: "A fresh perspective",
  type: "text",
  content:
    "## Start with a clear purpose\n\nDescribe a practical lesson and include a short exercise for your learners.",
  durationMinutes: 8,
  required: true,
  resources: [] as any[],
});
const newQuestion = () => ({
  prompt: "What should guide your first decision?",
  type: "multiple-choice",
  options: [
    { text: "A clear problem and measurable outcome" },
    { text: "A list of popular features" },
  ],
  correctOption: 0,
  explanation: "Clear goals give decisions a purpose.",
});
const newQuiz = () => ({
  title: "Knowledge check",
  passScore: 70,
  timeLimitSeconds: 600,
  maxAttempts: 5,
  required: true,
  questions: [newQuestion()],
});
const headingSchema = z.object({
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().min(5).max(250),
  description: z.string().trim().min(20).max(10000),
  category: z.string().min(24, "Choose a category."),
});
export function CourseEditor({ id }: { id?: string }) {
  const query = useQuery({
    queryKey: ["edit-course", id],
    queryFn: () => api(`/courses/${id}?edit=true`),
    enabled: !!id,
  });
  const cats = useQuery({
    queryKey: ["categories"],
    queryFn: () => api("/categories"),
  });
  if (cats.isPending || (id && query.isPending)) return <Loading />;
  if (cats.error || query.error)
    return (
      <ErrorState
        error={(cats.error || query.error)!}
        retry={() => {
          void query.refetch();
          void cats.refetch();
        }}
      />
    );
  return (
    <EditorForm key={id || "new"} initial={query.data} categories={cats.data} />
  );
}
function EditorForm({
  initial,
  categories,
}: {
  initial?: any;
  categories: any[];
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const [modules, setModules] = useState<any[]>(
    initial?.modules || [
      { title: "01 · The foundations", lessons: [newLesson()] },
    ],
  );
  const [quizzes, setQuizzes] = useState<any[]>(
    initial?.quizzes || [newQuiz()],
  );
  const [tab, setTab] = useState("details");
  const [status, setStatus] = useState(initial?.status || "draft");
  const [level, setLevel] = useState(initial?.level || "Beginner");
  const [sequential, setSequential] = useState(initial?.sequential || false);
  const [color, setColor] = useState(initial?.color || "violet");
  const form = useForm<z.infer<typeof headingSchema>>({
    resolver: zodResolver(headingSchema),
    defaultValues: {
      title: initial?.title || "",
      subtitle: initial?.subtitle || "",
      description: initial?.description || "",
      category: initial?.category?._id || categories[0]?._id || "",
    },
  });
  const updateLesson = (mi: number, li: number, key: string, value: any) =>
    setModules((old) =>
      old.map((m, i) =>
        i !== mi
          ? m
          : {
              ...m,
              lessons: m.lessons.map((l: any, j: number) =>
                j !== li ? l : { ...l, [key]: value },
              ),
            },
      ),
    );
  const updateQuiz = (qi: number, key: string, value: any) =>
    setQuizzes((old) =>
      old.map((q, i) => (i !== qi ? q : { ...q, [key]: value })),
    );
  const updateQuestion = (qi: number, xi: number, key: string, value: any) =>
    updateQuiz(
      qi,
      "questions",
      quizzes[qi].questions.map((x: any, i: number) =>
        i !== xi ? x : { ...x, [key]: value },
      ),
    );
  const save = useMutation({
    mutationFn: (values: z.infer<typeof headingSchema>) =>
      api(initial ? `/manage/courses/${initial._id}` : "/manage/courses", {
        method: initial ? "PUT" : "POST",
        body: JSON.stringify({
          ...values,
          status,
          level,
          color,
          art: initial?.art || "design",
          sequential,
          objectives: initial?.objectives || [
            "Apply practical concepts to a realistic project",
          ],
          modules,
          quizzes,
        }),
      }),
    onSuccess: async () => {
      await qc.invalidateQueries();
      toast.success(
        status === "published"
          ? "Your course is published. A new possibility for your learners."
          : "Draft saved. Good ideas take shape one step at a time.",
      );
      router.push("/instructor/courses");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <Link href="/instructor/courses" className="back-link">
        ← Back to my courses
      </Link>
      <PageHeading
        eyebrow="PASS ON WHAT YOU KNOW"
        title={
          initial ? "Refine your course." : "Create something worth learning."
        }
        description="A clear path. Practical lessons. A meaningful next step for your learners."
      />
      <form
        onSubmit={form.handleSubmit(
          (d) => save.mutate(d),
          () => {
            setTab("details");
            toast.error("Please complete the course details.");
          },
        )}
      >
        <div className="editor-top">
          <div className="tabs">
            {[
              ["details", "Course details"],
              ["curriculum", "Curriculum"],
              ["assessments", "Quiz builder"],
            ].map(([v, l]) => (
              <button
                key={v}
                type="button"
                className={tab === v ? "selected" : ""}
                onClick={() => setTab(v)}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="row">
            <select
              aria-label="Course status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Spinner /> : <Save size={16} />}Save course
            </Button>
          </div>
        </div>
        {initial && (
          <div className="info-banner">
            <ShieldCheck size={18} />
            <p>
              Courses with learners keep their lesson requirements and
              assessments locked. You can refine lesson content and details.
              Create a new course for a different curriculum.
            </p>
          </div>
        )}
        <div hidden={tab !== "details"} className="panel editor-details">
          <h2>The beginning of a good course</h2>
          {(["title", "subtitle", "description"] as const).map((name) => (
            <label className="field" key={name}>
              {name === "title"
                ? "Course title"
                : name === "subtitle"
                  ? "One-line introduction"
                  : "About this course"}
              {name === "description" ? (
                <textarea rows={5} {...form.register(name)} />
              ) : (
                <input {...form.register(name)} />
              )}
              <small role="alert" className="error-text">
                {form.formState.errors[name]?.message}
              </small>
            </label>
          ))}
          <div className="grid two">
            <label className="field">
              Category
              <select {...form.register("category")}>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Experience level
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                {["Beginner", "Intermediate", "Advanced"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Course cover colour
              <select value={color} onChange={(e) => setColor(e.target.value)}>
                {[
                  "violet",
                  "blue",
                  "orange",
                  "green",
                  "pink",
                  "cyan",
                  "yellow",
                  "slate",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={sequential}
                onChange={(e) => setSequential(e.target.checked)}
              />
              <span>
                Sequential learning
                <small>
                  Complete earlier required lessons before moving forward.
                </small>
              </span>
            </label>
          </div>
        </div>
        <div hidden={tab !== "curriculum"}>
          <div className="section-heading">
            <div>
              <h2>Give every lesson a purpose.</h2>
              <p className="muted">
                Organize your course into small, meaningful steps.
              </p>
            </div>
            <Button
              variant="secondary"
              type="button"
              onClick={() =>
                setModules([
                  ...modules,
                  {
                    title: `0${modules.length + 1} · New module`,
                    lessons: [newLesson()],
                  },
                ])
              }
            >
              <Plus size={16} />
              Add module
            </Button>
          </div>
          {modules.map((m, mi) => (
            <section className="panel editor-module" key={mi}>
              <div className="row spread">
                <label className="field grow">
                  Module {mi + 1}
                  <input
                    aria-label={`Module ${mi + 1} title`}
                    value={m.title}
                    onChange={(e) =>
                      setModules(
                        modules.map((v, i) =>
                          i === mi ? { ...v, title: e.target.value } : v,
                        ),
                      )
                    }
                  />
                </label>
                <Button
                  type="button"
                  aria-label={`Delete module ${mi + 1}`}
                  variant="ghost"
                  size="icon"
                  disabled={modules.length === 1}
                  onClick={() => setModules(modules.filter((_, i) => i !== mi))}
                >
                  <Trash2 size={17} />
                </Button>
              </div>
              {m.lessons.map((l: any, li: number) => (
                <details open className="editor-lesson" key={li}>
                  <summary>
                    <FileIcon />
                    Lesson {li + 1}: {l.title}
                    <ChevronDown size={16} />
                  </summary>
                  <div className="editor-lesson-body">
                    <div className="grid two">
                      <label className="field">
                        Lesson title
                        <input
                          value={l.title}
                          onChange={(e) =>
                            updateLesson(mi, li, "title", e.target.value)
                          }
                        />
                      </label>
                      <label className="field">
                        Lesson type
                        <select
                          value={l.type}
                          onChange={(e) =>
                            updateLesson(mi, li, "type", e.target.value)
                          }
                        >
                          <option value="text">Text lesson</option>
                          <option value="video">Video & text</option>
                        </select>
                      </label>
                    </div>
                    {l.type === "video" && (
                      <label className="field">
                        Video URL (HTTPS or local path)
                        <input
                          value={l.videoUrl || ""}
                          placeholder="/media/learning-intro.mp4"
                          onChange={(e) =>
                            updateLesson(mi, li, "videoUrl", e.target.value)
                          }
                        />
                      </label>
                    )}
                    <label className="field">
                      Lesson content (plain text; ## and ### headings)
                      <textarea
                        rows={7}
                        value={l.content}
                        onChange={(e) =>
                          updateLesson(mi, li, "content", e.target.value)
                        }
                      />
                    </label>
                    <div className="row spread">
                      <label className="field inline-field">
                        Duration in minutes
                        <input
                          type="number"
                          min={1}
                          max={240}
                          value={l.durationMinutes}
                          onChange={(e) =>
                            updateLesson(
                              mi,
                              li,
                              "durationMinutes",
                              Number(e.target.value),
                            )
                          }
                        />
                      </label>
                      <label className="checkbox-field">
                        <input
                          type="checkbox"
                          checked={l.required}
                          onChange={(e) =>
                            updateLesson(mi, li, "required", e.target.checked)
                          }
                        />
                        Required lesson
                      </label>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={m.lessons.length === 1}
                        onClick={() =>
                          setModules(
                            modules.map((v, i) =>
                              i === mi
                                ? {
                                    ...v,
                                    lessons: v.lessons.filter(
                                      (_: any, j: number) => j !== li,
                                    ),
                                  }
                                : v,
                            ),
                          )
                        }
                      >
                        <Trash2 size={15} />
                        Remove lesson
                      </Button>
                    </div>
                    <h4>Lesson resources</h4>
                    {l.resources.map((r: any, ri: number) => (
                      <div className="resource-editor" key={ri}>
                        <input
                          aria-label="Resource title"
                          placeholder="Resource title"
                          value={r.title}
                          onChange={(e) =>
                            updateLesson(
                              mi,
                              li,
                              "resources",
                              l.resources.map((v: any, i: number) =>
                                i === ri ? { ...v, title: e.target.value } : v,
                              ),
                            )
                          }
                        />
                        <input
                          aria-label="Resource URL"
                          placeholder="HTTPS URL or local path"
                          value={r.url}
                          onChange={(e) =>
                            updateLesson(
                              mi,
                              li,
                              "resources",
                              l.resources.map((v: any, i: number) =>
                                i === ri ? { ...v, url: e.target.value } : v,
                              ),
                            )
                          }
                        />
                        <select
                          aria-label="Resource type"
                          value={r.kind}
                          onChange={(e) =>
                            updateLesson(
                              mi,
                              li,
                              "resources",
                              l.resources.map((v: any, i: number) =>
                                i === ri ? { ...v, kind: e.target.value } : v,
                              ),
                            )
                          }
                        >
                          <option value="link">Link</option>
                          <option value="download">Download</option>
                        </select>
                        <Button
                          aria-label="Delete resource"
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            updateLesson(
                              mi,
                              li,
                              "resources",
                              l.resources.filter(
                                (_: any, i: number) => i !== ri,
                              ),
                            )
                          }
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        updateLesson(mi, li, "resources", [
                          ...l.resources,
                          {
                            title: "Practice worksheet",
                            url: "/resources/practice-worksheet.txt",
                            kind: "download",
                          },
                        ])
                      }
                    >
                      <Plus size={15} />
                      Add resource
                    </Button>
                  </div>
                </details>
              ))}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setModules(
                    modules.map((v, i) =>
                      i === mi
                        ? { ...v, lessons: [...v.lessons, newLesson()] }
                        : v,
                    ),
                  )
                }
              >
                <Plus size={15} />
                Add lesson
              </Button>
            </section>
          ))}
        </div>
        <div hidden={tab !== "assessments"}>
          <div className="section-heading">
            <div>
              <h2>A moment to check understanding.</h2>
              <p className="muted">
                Clear questions. Helpful feedback. Room to try again.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setQuizzes([...quizzes, newQuiz()])}
            >
              <Plus size={16} />
              Add quiz
            </Button>
          </div>
          {quizzes.map((q, qi) => (
            <section className="panel quiz-editor" key={qi}>
              <div className="row spread">
                <label className="field grow">
                  Quiz title
                  <input
                    value={q.title}
                    onChange={(e) => updateQuiz(qi, "title", e.target.value)}
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Delete quiz"
                  onClick={() => setQuizzes(quizzes.filter((_, i) => i !== qi))}
                >
                  <Trash2 size={17} />
                </Button>
              </div>
              <div className="grid three">
                {[
                  ["passScore", "Pass score (%)", 1, 100],
                  ["timeLimitSeconds", "Time limit (seconds)", 30, 7200],
                  ["maxAttempts", "Maximum attempts", 1, 20],
                ].map(([key, label, min, max]: any) => (
                  <label className="field" key={key}>
                    {label}
                    <input
                      type="number"
                      min={min}
                      max={max}
                      value={q[key]}
                      onChange={(e) =>
                        updateQuiz(qi, key, Number(e.target.value))
                      }
                    />
                  </label>
                ))}
              </div>
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={q.required}
                  onChange={(e) => updateQuiz(qi, "required", e.target.checked)}
                />
                Required for course completion
              </label>
              {q.questions.map((question: any, xi: number) => (
                <div className="question-editor" key={xi}>
                  <div className="row spread">
                    <h4>Question {xi + 1}</h4>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={q.questions.length === 1}
                      onClick={() =>
                        updateQuiz(
                          qi,
                          "questions",
                          q.questions.filter((_: any, i: number) => i !== xi),
                        )
                      }
                    >
                      <Trash2 size={14} />
                      Remove
                    </Button>
                  </div>
                  <label className="field">
                    Question
                    <input
                      value={question.prompt}
                      onChange={(e) =>
                        updateQuestion(qi, xi, "prompt", e.target.value)
                      }
                    />
                  </label>
                  <label className="field">
                    Question type
                    <select
                      value={question.type}
                      onChange={(e) => {
                        const type = e.target.value;
                        updateQuiz(
                          qi,
                          "questions",
                          q.questions.map((v: any, i: number) =>
                            i === xi
                              ? {
                                  ...v,
                                  type,
                                  options:
                                    type === "true-false"
                                      ? [{ text: "True" }, { text: "False" }]
                                      : v.options,
                                  correctOption: 0,
                                }
                              : v,
                          ),
                        );
                      }}
                    >
                      <option value="multiple-choice">Multiple choice</option>
                      <option value="true-false">True / false</option>
                    </select>
                  </label>
                  <p className="muted">
                    Select the correct answer. This key is visible only to
                    authorized course managers.
                  </p>
                  {question.options.map((o: any, oi: number) => (
                    <div className="option-editor" key={oi}>
                      <input
                        aria-label={`Mark option ${oi + 1} as correct`}
                        type="radio"
                        name={`correct-${qi}-${xi}`}
                        checked={question.correctOption === oi}
                        onChange={() =>
                          updateQuestion(qi, xi, "correctOption", oi)
                        }
                      />
                      <input
                        aria-label={`Answer option ${oi + 1}`}
                        value={o.text}
                        onChange={(e) =>
                          updateQuestion(
                            qi,
                            xi,
                            "options",
                            question.options.map((v: any, i: number) =>
                              i === oi ? { ...v, text: e.target.value } : v,
                            ),
                          )
                        }
                      />
                    </div>
                  ))}
                  {question.type === "multiple-choice" &&
                    question.options.length < 6 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          updateQuestion(qi, xi, "options", [
                            ...question.options,
                            { text: "Another option" },
                          ])
                        }
                      >
                        <Plus size={14} />
                        Add answer option
                      </Button>
                    )}
                  <label className="field">
                    Answer explanation
                    <textarea
                      rows={2}
                      value={question.explanation}
                      onChange={(e) =>
                        updateQuestion(qi, xi, "explanation", e.target.value)
                      }
                    />
                  </label>
                </div>
              ))}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  updateQuiz(qi, "questions", [...q.questions, newQuestion()])
                }
              >
                <Plus size={15} />
                Add question
              </Button>
            </section>
          ))}
        </div>
      </form>
    </>
  );
}
function FileIcon() {
  return <BookOpen size={16} />;
}
export function Learners() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["learners", search, page],
    queryFn: () =>
      api(
        `/learners?limit=10&page=${page}&search=${encodeURIComponent(search)}`,
      ),
  });
  const [selected, setSelected] = useState<any>(null);
  const exportRows = () => {
    const rows = query.data.items.map((e: any) => [
      e.user.name,
      e.user.email,
      e.course.title,
      `${e.progress.percent}%`,
      e.attempts.map((a: any) => a.score).join(" / "),
    ]);
    const csv = [
      ["Student", "Email", "Course", "Progress", "Quiz scores"],
      ...rows,
    ]
      .map((row) =>
        row.map((v: string) => `"${String(v).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    downloadText("skillora-current-page-learners.csv", csv, "text/csv");
  };
  return (
    <>
      <PageHeading
        eyebrow="BEHIND EVERY NUMBER, A PERSON"
        title="Their progress. Your impact."
        description="Follow the small steps your learners are taking, and help them take the next one."
        action={
          <Button
            variant="secondary"
            onClick={exportRows}
            disabled={!query.data?.items.length}
          >
            <Download size={16} />
            Export current page
          </Button>
        }
      />
      <div className="filter-row">
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search students by name or email…"
        />
        <Badge>Authorized courses only</Badge>
      </div>
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Learning progress</th>
                  <th>Latest quiz</th>
                  <th>Activity</th>
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((e: any) => (
                  <tr key={e._id}>
                    <td>
                      <div className="person-cell">
                        <span className="avatar small">
                          {initials(e.user.name)}
                        </span>
                        <span>
                          <strong>{e.user.name}</strong>
                          <small>{e.user.email}</small>
                        </span>
                      </div>
                    </td>
                    <td className="table-course">{e.course.title}</td>
                    <td>
                      <div className="table-progress">
                        <span>{e.progress.percent}% complete</span>
                        <Progress value={e.progress.percent} />
                        <small>
                          {e.progress.completedLessons}/
                          {e.progress.totalLessons} lessons ·{" "}
                          {e.progress.passedQuizzes}/{e.progress.totalQuizzes}{" "}
                          quizzes
                        </small>
                      </div>
                    </td>
                    <td>
                      {e.attempts[0] ? (
                        <Badge
                          className={
                            e.attempts[0].passed ? "success-badge" : ""
                          }
                        >
                          {e.attempts[0].score}% ·{" "}
                          {e.attempts[0].passed ? "Passed" : "Try again"}
                        </Badge>
                      ) : (
                        <span className="muted">Not attempted</span>
                      )}
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelected(e)}
                      >
                        View details <ArrowRight size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!query.data.items.length && (
              <Empty
                title="No students found"
                description="Try a different search."
              />
            )}
          </div>
          <Pagination {...query.data} onChange={setPage} />
        </section>
      )}
      <Dialog
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected?.user.name || "Student activity"}
        description={selected?.course.title}
      >
        {selected && (
          <>
            <div className="row spread">
              <strong>{selected.progress.percent}% complete</strong>
              <Badge>
                {selected.progress.complete
                  ? "Course completed"
                  : "Learning in progress"}
              </Badge>
            </div>
            <Progress value={selected.progress.percent} />
            <h3 className="top-space">Assessment history</h3>
            {selected.attempts.length ? (
              selected.attempts.map((a: any) => (
                <div className="history-row" key={a._id}>
                  <span>
                    Attempt {a.number}
                    <small>{new Date(a.submittedAt).toLocaleString()}</small>
                  </span>
                  <strong>{a.score}%</strong>
                  <Badge className={a.passed ? "success-badge" : ""}>
                    {a.passed ? "Passed" : "Review needed"}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="muted">
                No submitted assessments for this course yet.
              </p>
            )}
          </>
        )}
      </Dialog>
    </>
  );
}
export function AdminUsers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<any>(null);
  const query = useQuery({
    queryKey: ["users", search, role, page],
    queryFn: () =>
      api(
        `/admin/users?limit=12&page=${page}&search=${encodeURIComponent(search)}${role ? `&role=${role}` : ""}`,
      ),
  });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      patch(`/admin/users/${id}`, data),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["users"] });
      setConfirm(null);
      toast.success("Access permissions updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        title="Good people. New possibilities."
        description="Manage the fictional learners and educators in this workspace."
      />
      <div className="filter-row">
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search people…"
        />
        <select
          aria-label="Filter people by role"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          <option value="student">Students</option>
          <option value="instructor">Instructors</option>
          <option value="admin">Administrators</option>
        </select>
      </div>
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <section className="panel table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Role & permissions</th>
                  <th>Status</th>
                  <th>Access</th>
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((u: any) => (
                  <tr key={u._id}>
                    <td>
                      <div className="person-cell">
                        <span className="avatar small">{initials(u.name)}</span>
                        <span>
                          <strong>{u.name}</strong>
                          <small>{u.email}</small>
                        </span>
                        {u.demoActor && <Badge>Demo</Badge>}
                      </div>
                    </td>
                    <td>
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        disabled={u.demoActor || update.isPending}
                        onChange={(e) =>
                          setConfirm({
                            user: u,
                            data: { role: e.target.value },
                            message: `Change ${u.name}’s role to ${e.target.value}? Their active sessions will end.`,
                          })
                        }
                      >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td>
                      <Badge className={u.active ? "success-badge" : ""}>
                        {u.active ? "Active" : "Suspended"}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={u.demoActor || update.isPending}
                        onClick={() =>
                          setConfirm({
                            user: u,
                            data: { active: !u.active },
                            message: `${u.active ? "Suspend" : "Restore"} access for ${u.name}?`,
                          })
                        }
                      >
                        {u.active ? "Suspend access" : "Restore access"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination {...query.data} onChange={setPage} />
        </section>
      )}
      <Dialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Update access permissions?"
        description={confirm?.message}
      >
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setConfirm(null)}>
            Cancel
          </Button>
          <Button
            onClick={() =>
              update.mutate({ id: confirm.user._id, data: confirm.data })
            }
            disabled={update.isPending}
          >
            Confirm change
          </Button>
        </div>
      </Dialog>
    </>
  );
}
export function Categories() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#7C3AED");
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: () => api("/categories"),
  });
  const save = useMutation({
    mutationFn: () =>
      editing?._id
        ? patch(`/admin/categories/${editing._id}`, { name, color })
        : post("/admin/categories", { name, color }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["categories"] });
      setEditing(null);
      toast.success("Category saved.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: () =>
      api(`/admin/categories/${deleting._id}`, { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["categories"] });
      setDeleting(null);
      toast.success("Category removed.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        title="A place for every curiosity."
        description="Organize the topics that help learners find their next chapter."
        action={
          <Button
            onClick={() => {
              setEditing({});
              setName("");
              setColor("#7C3AED");
            }}
          >
            <Plus size={16} />
            Add category
          </Button>
        }
      />
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <div className="grid three">
          {query.data.map((c: any) => (
            <article className="panel category-card" key={c._id}>
              <span
                className="category-icon"
                style={{ color: c.color, background: `${c.color}15` }}
              >
                <Layers size={25} />
              </span>
              <h3>{c.name}</h3>
              <small className="muted">{c.slug}</small>
              <div className="row">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditing(c);
                    setName(c.name);
                    setColor(c.color);
                  }}
                >
                  <PenLine size={14} />
                  Edit
                </Button>
                <Button
                  aria-label={`Delete ${c.name}`}
                  size="icon"
                  variant="ghost"
                  onClick={() => setDeleting(c)}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Dialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing?._id ? "Refine this category" : "A new topic to explore"}
        description="Categories help people find the right learning path."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <label className="field">
            Category name
            <input
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="field">
            Category colour
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={save.isPending}>
            Save category
          </Button>
        </form>
      </Dialog>
      <Dialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Remove this category?"
        description="Categories containing courses cannot be deleted. Move those courses to another topic first."
      >
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setDeleting(null)}>
            Keep category
          </Button>
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate()}
          >
            Delete category
          </Button>
        </div>
      </Dialog>
    </>
  );
}
export function Flags() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("all");
  const query = useQuery({
    queryKey: ["flags"],
    queryFn: () => api("/admin/flags"),
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      patch(`/admin/flags/${id}`, { status }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["flags"] });
      toast.success("Report status updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        title="A better experience, together."
        description="Review learner feedback and keep your content thoughtful and inclusive."
      />
      <div className="tabs">
        {["all", "open", "resolved", "dismissed"].map((s) => (
          <button
            key={s}
            className={status === s ? "selected" : ""}
            onClick={() => setStatus(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : query.data.filter((f: any) => status === "all" || f.status === status)
          .length ? (
        <div className="flag-list">
          {query.data
            .filter((f: any) => status === "all" || f.status === status)
            .map((f: any) => (
              <article className="panel flag-card" key={f._id}>
                <span className="stat-icon stat-orange">
                  <Flag size={21} />
                </span>
                <div className="grow">
                  <div className="row spread">
                    <h3>{f.course?.title || "Archived course"}</h3>
                    <Badge
                      className={f.status === "resolved" ? "success-badge" : ""}
                    >
                      {f.status}
                    </Badge>
                  </div>
                  <p>{f.reason}</p>
                  <small className="muted">
                    Reported by {f.reporter?.name} ·{" "}
                    {new Date(f.createdAt).toLocaleDateString()}
                  </small>
                  <div className="row top-space">
                    {f.status !== "resolved" && (
                      <Button
                        size="sm"
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({ id: f._id, status: "resolved" })
                        }
                      >
                        <CheckCircle2 size={15} />
                        Mark resolved
                      </Button>
                    )}
                    {f.status === "open" ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({ id: f._id, status: "dismissed" })
                        }
                      >
                        Dismiss report
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({ id: f._id, status: "open" })
                        }
                      >
                        Reopen report
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
        </div>
      ) : (
        <Empty
          title="All clear in this view"
          description="Content reports with this status will appear here."
        />
      )}
    </>
  );
}

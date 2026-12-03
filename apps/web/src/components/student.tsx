"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Clock,
  Star,
  CheckCircle2,
  Play,
  Bookmark,
  Download,
  ChevronRight,
  ChevronDown,
  Award,
  Check,
  Lock,
  FileText,
  ExternalLink,
  Bell,
  Flag,
  Send,
  Timer,
  ShieldCheck,
} from "lucide-react";
import { api, post, patch } from "@/lib/api";
import { allLessons, duration, initials, downloadText } from "@/lib/utils";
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
import { CourseCard } from "./app";
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-intro">
      <div>
        {eyebrow && <p className="eyebrow subtle">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className="muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
export function Catalog() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  useEffect(() => {
    setSearch(params.get("q") || "");
    setPage(1);
  }, [params]);
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => api("/categories"),
  });
  const courses = useQuery({
    queryKey: ["courses", search, category, level, sort, page],
    queryFn: () =>
      api(
        `/courses?${new URLSearchParams({ search, category, level, sort, page: String(page), limit: "9" })}`,
      ),
  });
  return (
    <>
      <PageHeading
        eyebrow="STAY CURIOUS"
        title="Find your next possibility."
        description="Practical skills, fresh perspectives, and a little inspiration for what’s next."
      />
      <div className="catalog-banner">
        <span className="catalog-spark">✦</span>
        <div>
          <h3>A skill today. A new direction tomorrow.</h3>
          <p>Thoughtful courses from people who love what they do.</p>
        </div>
        <Badge>ALL COURSES · FREE IN THIS DEMO</Badge>
      </div>
      <div className="category-chips">
        <button
          className={!category ? "selected" : ""}
          onClick={() => {
            setCategory("");
            setPage(1);
          }}
        >
          All topics
        </button>
        {categories.data?.map((c: any) => (
          <button
            key={c._id}
            className={category === c._id ? "selected" : ""}
            onClick={() => {
              setCategory(c._id);
              setPage(1);
            }}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="filter-row">
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        <div className="row">
          <label className="select-label">
            Level
            <select
              aria-label="Filter by level"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All levels</option>
              {["Beginner", "Intermediate", "Advanced"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label className="select-label">
            Sort by
            <select
              aria-label="Sort courses"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="popular">Recommended</option>
              <option value="newest">Newest</option>
              <option value="title">Course name</option>
            </select>
          </label>
        </div>
      </div>
      {courses.isPending ? (
        <Loading />
      ) : courses.error ? (
        <ErrorState
          error={courses.error}
          retry={() => void courses.refetch()}
        />
      ) : courses.data.items.length ? (
        <>
          <div className="grid three course-grid">
            {courses.data.items.map((c: any) => (
              <CourseCard key={c._id} course={c} />
            ))}
          </div>
          <Pagination {...courses.data} onChange={setPage} />
        </>
      ) : (
        <Empty
          title="Nothing here just yet"
          description="Try another search or explore a different topic."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                setCategory("");
                setLevel("");
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}
    </>
  );
}
export function CourseDetail({ id, user }: { id: string; user: any }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState("");
  const query = useQuery({
    queryKey: ["course", id],
    queryFn: () => api(`/courses/${id}`),
  });
  const enroll = useMutation({
    mutationFn: () => post(`/courses/${id}/enroll`),
    onSuccess: async () => {
      await qc.invalidateQueries();
      toast.success("You’re enrolled. Here’s to your next chapter!");
      router.push(`/learn/${id}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const flag = useMutation({
    mutationFn: () => post("/flags", { course: id, reason }),
    onSuccess: () => {
      setReport(false);
      setReason("");
      toast.success("Your report is ready for administrator review.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  if (query.isPending) return <Loading />;
  if (query.error)
    return (
      <ErrorState error={query.error} retry={() => void query.refetch()} />
    );
  const c = query.data;
  const list = allLessons(c);
  return (
    <>
      <Link
        className="back-link"
        href={user.role === "student" ? "/discover" : `/${user.role}/courses`}
      >
        <ArrowLeft size={16} />
        Back to courses
      </Link>
      <div className="course-detail-grid">
        <section>
          <div className="course-detail-head">
            <Badge>
              {c.category.name} · {c.level}
            </Badge>
            <h1>{c.title}</h1>
            <p>{c.subtitle}</p>
            <div className="detail-instructor">
              <span className="avatar">{initials(c.instructor.name)}</span>
              <div>
                <strong>{c.instructor.name}</strong>
                <small>Your course instructor</small>
              </div>
              <span className="detail-rating">
                <Star size={16} fill="#FBBF24" color="#FBBF24" />
                {c.rating.toFixed(1)} <small>Fictional course rating</small>
              </span>
            </div>
          </div>
          <section className="panel">
            <h2>Build a skill you can put to work.</h2>
            <p className="body-copy">{c.description}</p>
            <h3>What you’ll take away</h3>
            <div className="objectives">
              {c.objectives.map((o: string) => (
                <p key={o}>
                  <CheckCircle2 size={18} />
                  {o}
                </p>
              ))}
            </div>
          </section>
          <section className="panel curriculum">
            <div className="row spread">
              <h2>Your learning path</h2>
              <span className="muted">
                {c.modules.length} modules · {list.length} lessons
              </span>
            </div>
            {c.modules.map((m: any) => (
              <details key={m._id} open>
                <summary>
                  {m.title}
                  <ChevronDown size={17} />
                </summary>
                {m.lessons.map((l: any) => (
                  <div className="curriculum-lesson" key={l._id}>
                    {l.type === "video" ? (
                      <Play size={16} />
                    ) : (
                      <FileText size={16} />
                    )}
                    <span>{l.title}</span>
                    <small>{l.durationMinutes} min</small>
                    {!c.enrolled && <Lock size={13} />}
                  </div>
                ))}
              </details>
            ))}
            <div className="assessment-list">
              <h3>Knowledge checks</h3>
              {c.quizzes.map((q: any) => (
                <div className="row spread" key={q._id}>
                  <span>
                    <CheckCircle2 size={15} /> {q.title}
                  </span>
                  <small>
                    {q.questions.length} questions · {q.passScore}% to pass
                  </small>
                </div>
              ))}
            </div>
          </section>
        </section>
        <aside className="course-detail-aside">
          <CourseArt art={c.art} color={c.color} />
          <div className="panel">
            <span className="course-price">
              A little investment in you.
              <strong>
                Free <small>in this demonstration</small>
              </strong>
            </span>
            {user.role === "student" ? (
              <Button
                className="full-width"
                disabled={enroll.isPending}
                onClick={() =>
                  c.enrolled ? router.push(`/learn/${id}`) : enroll.mutate()
                }
              >
                {enroll.isPending ? (
                  <Spinner />
                ) : c.enrolled ? (
                  "Continue learning"
                ) : (
                  "Enrol in this course"
                )}
                <ArrowRight size={16} />
              </Button>
            ) : user.role === "instructor" && c.instructor._id === user._id ? (
              <Button asChild className="full-width">
                <Link href={`/instructor/courses/${id}/edit`}>
                  Edit this course
                </Link>
              </Button>
            ) : (
              <Badge>Course review preview</Badge>
            )}
            {c.progress && (
              <div className="detail-progress">
                <div className="row spread">
                  <span>Your progress</span>
                  <strong>{c.progress.percent}%</strong>
                </div>
                <Progress value={c.progress.percent} />
              </div>
            )}
            <ul className="course-includes">
              <li>
                <BookOpen size={17} />
                {list.length} practical lessons
              </li>
              <li>
                <Clock size={17} />
                {duration(list.reduce((t, l) => t + l.durationMinutes, 0))} of
                guided learning
              </li>
              <li>
                <CheckCircle2 size={17} />
                {c.quizzes.length} knowledge checks
              </li>
              <li>
                <Download size={17} />
                Downloadable learning resources
              </li>
              <li>
                <Award size={17} />
                Demonstration certificate
              </li>
              <li>
                <ShieldCheck size={17} />
                {c.sequential
                  ? "Sequential learning path"
                  : "Learn at your own pace"}
              </li>
            </ul>
            <p className="fine-print">
              Original fictional course content. Certificates have no
              accreditation or professional standing.
            </p>
          </div>
          <button className="report-link" onClick={() => setReport(true)}>
            <Flag size={14} />
            Report a content issue
          </button>
        </aside>
      </div>
      <Dialog
        open={report}
        onOpenChange={setReport}
        title="Help make learning better"
        description="Describe the content issue. Your report stays in this private demo workspace."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            flag.mutate();
          }}
        >
          <label className="field">
            What needs attention?
            <textarea
              required
              minLength={10}
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
            />
          </label>
          <Button type="submit" disabled={flag.isPending}>
            <Send size={16} />
            Submit report
          </Button>
        </form>
      </Dialog>
    </>
  );
}
export function MyLearning() {
  const [tab, setTab] = useState("all");
  const query = useQuery({
    queryKey: ["learning"],
    queryFn: () => api("/learning"),
  });
  if (query.isPending) return <Loading />;
  if (query.error)
    return (
      <ErrorState error={query.error} retry={() => void query.refetch()} />
    );
  const items = query.data.filter(
    (e: any) =>
      tab === "all" ||
      (tab === "completed" ? e.progress.complete : !e.progress.complete),
  );
  return (
    <>
      <PageHeading
        eyebrow="ONE STEP AT A TIME"
        title="Your learning journey"
        description="The skills you’re building. The possibilities you’re opening."
        action={
          <Button variant="secondary" asChild>
            <Link href="/discover">
              Explore something new <ArrowRight size={16} />
            </Link>
          </Button>
        }
      />
      <div className="tabs">
        {[
          ["all", "All courses"],
          ["active", "In progress"],
          ["completed", "Completed"],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setTab(v)}
            className={tab === v ? "selected" : ""}
          >
            {l}{" "}
            <span>
              {
                query.data.filter(
                  (e: any) =>
                    v === "all" ||
                    (v === "completed"
                      ? e.progress.complete
                      : !e.progress.complete),
                ).length
              }
            </span>
          </button>
        ))}
      </div>
      {items.length ? (
        <div className="grid three">
          {items.map((e: any) => (
            <CourseCard key={e._id} course={e.course} learning={e} />
          ))}
        </div>
      ) : (
        <Empty
          title={
            tab === "completed"
              ? "Your first finish line is ahead"
              : "Make space for a new skill"
          }
          description={
            tab === "completed"
              ? "Complete all required lessons and assessments to finish a course."
              : "Explore a course and make your next small step."
          }
          action={
            <Button asChild>
              <Link href="/discover">Explore courses</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
export function LessonPlayer({ id }: { id: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["lesson-course", id],
    queryFn: () => api(`/learning/${id}`),
  });
  const list = allLessons(query.data?.course || {});
  const selected =
    params.get("lesson") || query.data?.enrollment.lastLesson || list[0]?._id;
  const lesson = list.find((l) => l._id === selected) || list[0];
  const lessonId = lesson?._id;
  useEffect(() => {
    if (lessonId)
      void post(`/learning/${id}/lessons/${lessonId}/view`).catch((e: Error) =>
        toast.error(e.message),
      );
  }, [id, lessonId]);
  const complete = useMutation({
    mutationFn: () => post(`/learning/${id}/lessons/${lessonId}/complete`),
    onSuccess: async (p) => {
      await qc.invalidateQueries();
      toast.success(
        p.complete
          ? "Course complete! Your demo certificate is ready."
          : "Another small step. Lesson completed!",
      );
      const next = list[list.findIndex((l) => l._id === lessonId) + 1];
      if (next) router.replace(`/learn/${id}?lesson=${next._id}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const bookmark = useMutation({
    mutationFn: () =>
      query.data.bookmarks.includes(lessonId)
        ? api(`/bookmarks/${id}/${lessonId}`, { method: "DELETE" })
        : post("/bookmarks", { courseId: id, lessonId }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["lesson-course", id] });
      await qc.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Your saved lessons have been updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  if (query.isPending) return <Loading />;
  if (query.error)
    return (
      <ErrorState error={query.error} retry={() => void query.refetch()} />
    );
  const d = query.data;
  const done = d.completedLessons.includes(lessonId);
  const nextIndex = list.findIndex((l) => l._id === lessonId);
  return (
    <>
      <Link href="/learning" className="back-link">
        <ArrowLeft size={16} />
        My learning
      </Link>
      <div className="player-heading">
        <div>
          <p className="eyebrow subtle">{d.course.title}</p>
          <h1>{lesson.title}</h1>
        </div>
        <Badge>
          {nextIndex + 1} of {list.length} lessons
        </Badge>
      </div>
      <div className="player-grid">
        <article className="lesson-main">
          {lesson.type === "video" && (
            <div className="video-wrap">
              <video
                controls
                preload="metadata"
                key={lesson._id}
                aria-label="Original Skillora course introduction"
              >
                <source src={lesson.videoUrl} type="video/mp4" />
                <track
                  kind="captions"
                  src="/media/learning-intro.vtt"
                  srcLang="en"
                  label="English"
                  default
                />
                Your browser does not support this video.
              </video>
              <p>
                <Play size={13} />
                Original Skillora sample introduction · Read the complete lesson
                below.
              </p>
            </div>
          )}
          <div className="lesson-toolbar">
            <span>
              <Clock size={15} />
              {lesson.durationMinutes} minute lesson
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => bookmark.mutate()}
              disabled={bookmark.isPending}
            >
              <Bookmark
                size={16}
                fill={d.bookmarks.includes(lessonId) ? "currentColor" : "none"}
              />
              {d.bookmarks.includes(lessonId) ? "Saved" : "Save lesson"}
            </Button>
          </div>
          <div className="lesson-content">
            {lesson.content
              .split("\n")
              .map((line: string, i: number) =>
                line.startsWith("## ") ? (
                  <h2 key={i}>{line.slice(3)}</h2>
                ) : line.startsWith("### ") ? (
                  <h3 key={i}>{line.slice(4)}</h3>
                ) : line ? (
                  <p key={i}>{line}</p>
                ) : null,
              )}
          </div>
          {lesson.resources.length > 0 && (
            <section className="lesson-resources">
              <h3>Take it with you</h3>
              {lesson.resources.map((r: any) => (
                <a
                  key={r._id}
                  href={r.url}
                  download={r.kind === "download"}
                  target={r.kind === "link" ? "_blank" : undefined}
                  rel="noopener noreferrer"
                >
                  <span className="resource-icon">
                    <FileText size={19} />
                  </span>
                  <span>
                    {r.title}
                    <small>Course learning resource</small>
                  </span>
                  {r.kind === "download" ? (
                    <Download size={17} />
                  ) : (
                    <ExternalLink size={17} />
                  )}
                </a>
              ))}
            </section>
          )}
          <div className="lesson-bottom">
            <Button
              variant="secondary"
              disabled={nextIndex === 0}
              onClick={() =>
                router.replace(`/learn/${id}?lesson=${list[nextIndex - 1]._id}`)
              }
            >
              <ArrowLeft size={16} />
              Previous lesson
            </Button>
            <Button
              disabled={complete.isPending}
              onClick={() => complete.mutate()}
            >
              {complete.isPending ? (
                <Spinner />
              ) : done ? (
                <CheckCircle2 size={17} />
              ) : (
                <Check size={17} />
              )}{" "}
              {done ? "Completed · Continue" : "Mark complete & continue"}
            </Button>
          </div>
        </article>
        <aside className="curriculum-sidebar">
          <div className="curriculum-progress">
            <h3>Your learning path</h3>
            <div className="row spread">
              <span>
                {d.progress.completedLessons}/{d.progress.totalLessons} required
                lessons
              </span>
              <strong>{d.progress.percent}%</strong>
            </div>
            <Progress value={d.progress.percent} />
            <small>Progress includes required knowledge checks.</small>
          </div>
          {d.course.modules.map((m: any) => (
            <div className="player-module" key={m._id}>
              <h4>{m.title}</h4>
              {m.lessons.map((l: any) => {
                const locked =
                  d.course.sequential &&
                  list
                    .slice(
                      0,
                      list.findIndex((x) => x._id === l._id),
                    )
                    .some(
                      (x) => x.required && !d.completedLessons.includes(x._id),
                    );
                return (
                  <button
                    className={l._id === lessonId ? "selected" : ""}
                    key={l._id}
                    disabled={locked}
                    onClick={() =>
                      router.replace(`/learn/${id}?lesson=${l._id}`)
                    }
                  >
                    <span
                      className={`lesson-status ${d.completedLessons.includes(l._id) ? "complete" : ""}`}
                    >
                      {locked ? (
                        <Lock size={13} />
                      ) : d.completedLessons.includes(l._id) ? (
                        <Check size={13} />
                      ) : l.type === "video" ? (
                        <Play size={12} />
                      ) : (
                        <FileText size={12} />
                      )}
                    </span>
                    <span>
                      {l.title}
                      <small>
                        {l.durationMinutes} min{" "}
                        {l.required ? "· Required" : "· Optional"}
                      </small>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
          <div className="player-module">
            <h4>Knowledge checks</h4>
            {d.quizzes.map((q: any) => (
              <Link key={q._id} href={`/quiz/${q._id}`}>
                <CheckCircle2 size={17} />
                <span>
                  {q.title}
                  <small>
                    {q.questions.length} questions · {q.passScore}% pass score
                  </small>
                </span>
                <ChevronRight size={15} />
              </Link>
            ))}
          </div>
          {d.progress.complete && (
            <div className="certificate-ready">
              <Award size={24} />
              <h4>Your next chapter, earned.</h4>
              <Link href="/certificates">
                View your demo certificate <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
export function QuizPage({ id }: { id: string }) {
  const qc = useQueryClient();
  const [attempt, setAttempt] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<any>(null);
  const [now, setNow] = useState(Date.now());
  const query = useQuery({
    queryKey: ["quiz", id],
    queryFn: () => api(`/quizzes/${id}`),
  });
  const history = useQuery({
    queryKey: ["quiz-history", id],
    queryFn: () => api(`/quizzes/${id}/history`),
  });
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);
  const start = useMutation({
    mutationFn: () => post(`/quizzes/${id}/attempts`),
    onSuccess: (a) => {
      setAttempt(a);
      setAnswers({});
      setResult(null);
      setNow(Date.now());
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const submit = useMutation({
    mutationFn: () =>
      post(`/attempts/${attempt._id}/submit`, {
        answers: Object.entries(answers).map(([question, selectedOption]) => ({
          question,
          selectedOption,
        })),
      }),
    onSuccess: async (r) => {
      setResult(r);
      setAttempt(null);
      await qc.invalidateQueries();
      toast.success(
        r.attempt.passed
          ? "Knowledge check passed. Well done!"
          : "A useful step. Review the explanations and try again.",
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });
  if (query.isPending) return <Loading />;
  if (query.error)
    return (
      <ErrorState error={query.error} retry={() => void query.refetch()} />
    );
  const q = query.data;
  const seconds = attempt
    ? Math.max(0, Math.ceil((+new Date(attempt.expiresAt) - now) / 1000))
    : q.timeLimitSeconds;
  const activeQuiz = attempt?.quiz || q;
  return (
    <div className="quiz-container">
      <Link className="back-link" href={`/learn/${q.course}`}>
        <ArrowLeft size={16} />
        Back to course
      </Link>
      <PageHeading
        eyebrow="A MOMENT TO REFLECT"
        title={q.title}
        description={`${q.questions.length} questions · ${q.passScore}% to pass · Up to ${q.maxAttempts} attempts`}
      />
      {result ? (
        <section className="panel quiz-result">
          <span
            className={`result-icon ${result.attempt.passed ? "passed" : ""}`}
          >
            <Award size={35} />
          </span>
          <p className="eyebrow">
            {result.attempt.passed
              ? "ANOTHER STEP FORWARD"
              : "LEARNING IS A PROCESS"}
          </p>
          <h2>{result.attempt.score}%</h2>
          <h3>
            {result.attempt.passed
              ? "You’ve got this. Knowledge check passed."
              : "Every attempt teaches you something."}
          </h3>
          <p className="muted">
            {result.attempt.expired
              ? "The server-side time limit expired. This attempt was graded as unanswered."
              : "Your answers were graded and your progress has been saved."}
          </p>
          <div className="row centered">
            <Button asChild>
              <Link href={`/learn/${q.course}`}>
                Continue learning <ArrowRight size={16} />
              </Link>
            </Button>
            <Button variant="secondary" onClick={() => setResult(null)}>
              View assessment history
            </Button>
          </div>
          <div className="feedback-list">
            {result.feedback.map((f: any, i: number) => (
              <div key={f.question}>
                <h4>
                  <span
                    className={
                      f.selectedOption === f.correctOption
                        ? "correct-text"
                        : "incorrect-text"
                    }
                  >
                    {f.selectedOption === f.correctOption ? "✓" : "○"}
                  </span>{" "}
                  {i + 1}. {f.prompt}
                </h4>
                <p className="muted">
                  Your answer:{" "}
                  {f.options[f.selectedOption]?.text || "Unanswered"} · Correct
                  answer: {f.options[f.correctOption].text}
                </p>
                <p>{f.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      ) : attempt ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
        >
          <div
            className={`quiz-timer ${seconds < 60 ? "urgent" : ""}`}
            role="timer"
          >
            <span>Attempt {attempt.number}</span>
            <strong>
              <Timer size={17} />
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}{" "}
              remaining
            </strong>
          </div>
          {seconds === 0 && (
            <p role="alert" className="error-text">
              Time is up. Submit to record the expired attempt, then try again.
            </p>
          )}
          {activeQuiz.questions.map((question: any, i: number) => (
            <fieldset
              disabled={seconds === 0 || submit.isPending}
              className="question-card"
              key={question._id}
            >
              <legend>
                <span>
                  QUESTION {i + 1} / {activeQuiz.questions.length}
                </span>
                {question.prompt}
              </legend>
              {question.options.map((o: any, oi: number) => (
                <label
                  className={`answer-option ${answers[question._id] === oi ? "selected" : ""}`}
                  key={o._id}
                >
                  <input
                    type="radio"
                    name={question._id}
                    checked={answers[question._id] === oi}
                    onChange={() =>
                      setAnswers({ ...answers, [question._id]: oi })
                    }
                    value={oi}
                  />
                  <span className="answer-letter">
                    {String.fromCharCode(65 + oi)}
                  </span>
                  {o.text}
                </label>
              ))}
            </fieldset>
          ))}
          <div className="row spread">
            <span className="muted">
              {Object.keys(answers).length} of {activeQuiz.questions.length}{" "}
              answered
            </span>
            <Button
              type="submit"
              disabled={
                submit.isPending ||
                (seconds > 0 &&
                  Object.keys(answers).length !== activeQuiz.questions.length)
              }
            >
              {submit.isPending ? <Spinner /> : <Send size={16} />}Submit
              answers
            </Button>
          </div>
        </form>
      ) : (
        <>
          <section className="panel quiz-intro">
            <span className="quiz-intro-icon">
              <CheckCircle2 size={35} />
            </span>
            <h2>A little check-in on what you’ve learned.</h2>
            <p className="muted">
              Take your time, trust your knowledge, and use the feedback to
              grow.
            </p>
            <div className="quiz-rules">
              <span>
                <BookOpen size={18} />
                {q.questions.length} questions
              </span>
              <span>
                <Timer size={18} />
                {q.timeLimitSeconds / 60} minute time limit
              </span>
              <span>
                <CheckCircle2 size={18} />
                {q.passScore}% pass score
              </span>
            </div>
            <p className="fine-print">
              The timer starts when you begin. Refreshing resumes your active
              attempt. Expired attempts count toward the attempt limit and score
              zero. Correct answers appear only after submission.
            </p>
            <Button onClick={() => start.mutate()} disabled={start.isPending}>
              {start.isPending ? <Spinner /> : <Play size={16} />}Begin
              knowledge check
            </Button>
          </section>
          <section className="panel">
            <h3>Your attempts</h3>
            {history.isPending ? (
              <Spinner />
            ) : history.error ? (
              <ErrorState
                error={history.error}
                retry={() => void history.refetch()}
              />
            ) : history.data?.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Attempt</th>
                      <th>Result</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.data.map((a: any) => (
                      <tr key={a._id}>
                        <td>Attempt {a.number}</td>
                        <td>{a.submittedAt ? `${a.score}%` : "—"}</td>
                        <td>
                          <Badge className={a.passed ? "success-badge" : ""}>
                            {a.submittedAt
                              ? a.passed
                                ? "Passed"
                                : "Try again"
                              : +new Date(a.expiresAt) < now
                                ? "Expired"
                                : "In progress"}
                          </Badge>
                        </td>
                        <td>{new Date(a.startedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted">
                Your first attempt is a fresh start. You’ve got this.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
export function SavedLessons() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["bookmarks"],
    queryFn: () => api("/bookmarks"),
  });
  const remove = useMutation({
    mutationFn: (b: any) =>
      api(`/bookmarks/${b.course._id}/${b.lesson}`, { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark removed.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        eyebrow="WORTH COMING BACK TO"
        title="Your saved moments"
        description="Ideas, lessons and insights you want to keep close."
      />
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : query.data.length ? (
        <div className="saved-list">
          {query.data
            .filter((b: any) => b.course)
            .map((b: any) => (
              <article className="saved-card" key={b._id}>
                <CourseArt small art={b.course.art} color={b.course.color} />
                <div>
                  <small>{b.course.title}</small>
                  <h3>
                    {allLessons(b.course).find((l) => l._id === b.lesson)
                      ?.title || "Saved lesson"}
                  </h3>
                  <Link
                    className="text-link"
                    href={`/learn/${b.course._id}?lesson=${b.lesson}`}
                  >
                    Revisit lesson <ArrowRight size={15} />
                  </Link>
                </div>
                <Button
                  aria-label="Remove bookmark"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove.mutate(b)}
                  disabled={remove.isPending}
                >
                  <Bookmark size={19} fill="currentColor" />
                </Button>
              </article>
            ))}
        </div>
      ) : (
        <Empty
          title="Keep the good ideas close"
          description="Save a lesson while you learn. It will be waiting here whenever you need it."
          action={
            <Button asChild>
              <Link href="/learning">Continue learning</Link>
            </Button>
          }
        />
      )}
    </>
  );
}
export function Certificates({ user }: { user: any }) {
  const [selected, setSelected] = useState<any>(null);
  const query = useQuery({
    queryKey: ["certificates"],
    queryFn: () => api("/certificates"),
  });
  const download = (c: any) => {
    const escape = (s: string) =>
      s.replace(
        /[&<>"']/g,
        (ch) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&apos;",
          })[ch]!,
      );
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850"><rect width="1200" height="850" fill="#f5f3ff"/><rect x="35" y="35" width="1130" height="780" fill="none" stroke="#7c3aed" stroke-width="2"/><text x="600" y="140" text-anchor="middle" font-family="Georgia" font-size="48" fill="#4c1d95">skillora.</text><text x="600" y="235" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#7c3aed">DEMONSTRATION CERTIFICATE OF COMPLETION</text><text x="600" y="335" text-anchor="middle" font-family="Georgia" font-size="52" fill="#2e1065">${escape(c.studentName)}</text><text x="600" y="410" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#6b647a">has completed all required lessons and assessments for</text><text x="600" y="490" text-anchor="middle" font-family="Georgia" font-size="30" fill="#4c1d95">${escape(c.courseTitle)}</text><text x="600" y="585" text-anchor="middle" font-family="sans-serif" font-size="17">Issued ${new Date(c.issuedAt).toLocaleDateString("en")} · ${c.reference}</text><text x="600" y="690" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#6b647a">Fictional portfolio demonstration. No accreditation or professional standing.</text><text x="600" y="745" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#6b647a">Demo Project — Developed by BIT-WOLF</text></svg>`;
    downloadText(`${c.reference}.svg`, svg, "image/svg+xml");
  };
  return (
    <>
      <PageHeading
        eyebrow="PROGRESS WORTH CELEBRATING"
        title="Look how far you’ve come."
        description={`Every finished course is a new chapter, ${user.name.split(" ")[0]}. Here’s the proof.`}
      />
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : query.data.length ? (
        <div className="grid two">
          {query.data.map((c: any) => (
            <article className="certificate-card" key={c._id}>
              <span className="certificate-emblem">
                <Award size={34} />
              </span>
              <Badge>DEMONSTRATION CERTIFICATE</Badge>
              <h2>{c.courseTitle}</h2>
              <p>{c.studentName}</p>
              <small>
                Completed {new Date(c.issuedAt).toLocaleDateString()}
              </small>
              <code>{c.reference}</code>
              <div className="row centered">
                <Button size="sm" onClick={() => download(c)}>
                  <Download size={15} />
                  Download SVG
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    try {
                      setSelected(await api(`/certificates/${c.reference}`));
                    } catch (e) {
                      toast.error((e as Error).message);
                    }
                  }}
                >
                  Verify reference
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="Your first achievement is ahead"
          description="Complete every required lesson and pass every required knowledge check. Your demo certificate will appear right here."
          action={
            <Button asChild>
              <Link href="/learning">
                Keep learning <ArrowRight size={16} />
              </Link>
            </Button>
          }
        />
      )}
      <Dialog
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
        title="A verified step forward"
        description="This reference was checked against the certificate records in your private workspace."
      >
        {selected && (
          <div className="verification">
            <ShieldCheck size={32} />
            <h3>{selected.studentName}</h3>
            <p>{selected.courseTitle}</p>
            <code>{selected.reference}</code>
            <p className="fine-print">
              Fictional demonstration certificate. No accreditation.
            </p>
          </div>
        )}
      </Dialog>
    </>
  );
}
export function Notifications() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api("/notifications"),
  });
  const read = useMutation({
    mutationFn: (id: string) => patch(`/notifications/${id}`, {}),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        title="A little heads-up"
        description="Updates and milestones from your learning journey."
      />
      {query.isPending ? (
        <Loading />
      ) : query.error ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : query.data.length ? (
        <div className="notifications-list">
          {query.data.map((n: any) => (
            <article
              className={`notification-card ${n.read ? "" : "unread"}`}
              key={n._id}
            >
              <span className="stat-icon stat-violet">
                {n.kind === "certificate" ? (
                  <Award size={21} />
                ) : (
                  <Bell size={21} />
                )}
              </span>
              <div>
                <h3>{n.title}</h3>
                <p className="muted">{n.message}</p>
                <small>{new Date(n.createdAt).toLocaleString()}</small>
              </div>
              {!n.read && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => read.mutate(n._id)}
                  disabled={read.isPending}
                >
                  <Check size={15} />
                  Mark read
                </Button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="All quiet for now"
          description="Learning updates and milestones will appear here."
        />
      )}
      <p className="fine-print top-space">
        These are in-app demo notifications. No email, SMS or push messages are
        sent.
      </p>
    </>
  );
}
const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100)
    .refine((v) => !/[<>]/.test(v), "Use plain text."),
  bio: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !/[<>]/.test(v), "Use plain text."),
});
export function Profile({ user }: { user: any }) {
  const qc = useQueryClient();
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, bio: user.bio || "" },
  });
  const save = useMutation({
    mutationFn: (data: z.infer<typeof profileSchema>) =>
      patch("/profile", data),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["me"] });
      toast.success("Your profile has been updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <>
      <PageHeading
        title="Your space. Your story."
        description="A few details that make this learning space yours."
      />
      <div className="profile-grid">
        <section className="panel profile-card">
          <span className="avatar profile-avatar">{initials(user.name)}</span>
          <h2>{user.name}</h2>
          <p className="muted">{user.email}</p>
          <Badge>{user.role === "admin" ? "Administrator" : user.role}</Badge>
          <div className="demo-note">
            <ShieldCheck size={18} />
            <p>
              This is a fictional demo profile. Changes stay in your private
              workspace.
            </p>
          </div>
        </section>
        <form
          className="panel"
          onSubmit={form.handleSubmit((d) => save.mutate(d))}
        >
          <h2>A little about you</h2>
          <label className="field">
            Full name
            <input {...form.register("name")} autoComplete="name" />
            {form.formState.errors.name && (
              <small role="alert" className="error-text">
                {form.formState.errors.name.message}
              </small>
            )}
          </label>
          <label className="field">
            Email address
            <input disabled value={user.email} />
            <small className="muted">
              Demo email addresses are fixed. No messages are sent.
            </small>
          </label>
          <label className="field">
            Your story
            <textarea
              {...form.register("bio")}
              rows={4}
              placeholder="What are you curious about?"
            />
            {form.formState.errors.bio && (
              <small role="alert" className="error-text">
                {form.formState.errors.bio.message}
              </small>
            )}
          </label>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? <Spinner /> : <Check size={16} />}Save changes
          </Button>
        </form>
      </div>
    </>
  );
}

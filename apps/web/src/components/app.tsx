"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  GraduationCap,
  LayoutDashboard,
  Compass,
  BookOpen,
  Bookmark,
  Award,
  Bell,
  Settings,
  LogOut,
  ArrowRight,
  ChevronDown,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Users,
  Layers,
  Flag,
  BarChart3,
  Star,
  Clock,
  Flame,
  Check,
  RotateCcw,
  ShieldCheck,
  HelpCircle,
  ArrowUpRight,
  CheckCircle2,
  Target,
  Sparkles,
} from "lucide-react";
import { api, post, ApiError } from "@/lib/api";
import { initials, duration, allLessons } from "@/lib/utils";
import {
  Button,
  Dialog,
  Loading,
  ErrorState,
  Empty,
  Progress,
  Badge,
  Spinner,
} from "./ui";
import { CourseArt, HeroArt } from "./art";
import {
  Catalog,
  CourseDetail,
  MyLearning,
  LessonPlayer,
  QuizPage,
  SavedLessons,
  Certificates,
  Notifications,
  Profile,
} from "./student";
import dynamic from "next/dynamic";
const ManagementOverview = dynamic(
  () => import("./management").then((m) => m.ManagementOverview),
  { loading: Loading },
);
const ManagedCourses = dynamic(
  () => import("./management").then((m) => m.ManagedCourses),
  { loading: Loading },
);
const CourseEditor = dynamic(
  () => import("./management").then((m) => m.CourseEditor),
  { loading: Loading },
);
const Learners = dynamic(() => import("./management").then((m) => m.Learners), {
  loading: Loading,
});
const AdminUsers = dynamic(
  () => import("./management").then((m) => m.AdminUsers),
  { loading: Loading },
);
const Categories = dynamic(
  () => import("./management").then((m) => m.Categories),
  { loading: Loading },
);
const Flags = dynamic(() => import("./management").then((m) => m.Flags), {
  loading: Loading,
});
export function SkilloraApp() {
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();
  const [dialog, setDialog] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(false);
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api("/auth/me"),
    retry: false,
  });
  useEffect(() => {
    const d = localStorage.getItem("skillora-theme") === "dark";
    setDark(d);
    document.documentElement.dataset.theme = d ? "dark" : "light";
  }, []);
  useEffect(() => {
    const expire = () => {
      qc.clear();
      qc.setQueryData(["me"], null);
      setDialog("");
      router.push("/");
    };
    window.addEventListener("skillora:session-expired", expire);
    return () => window.removeEventListener("skillora:session-expired", expire);
  }, [qc, router]);
  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("skillora-theme", next ? "dark" : "light");
  };
  const roleMutation = useMutation({
    mutationFn: (role: string) => post("/demo/role", { role }),
    onSuccess: async (data) => {
      qc.clear();
      qc.setQueryData(["me"], data);
      setDialog("");
      router.push(data.user.role === "student" ? "/" : `/${data.user.role}`);
      toast.success(
        `You’re now exploring as ${data.user.role === "admin" ? "an administrator" : `a ${data.user.role}`}.`,
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const resetMutation = useMutation({
    mutationFn: () => post("/demo/reset", { confirm: "RESET" }),
    onSuccess: (data) => {
      qc.clear();
      qc.setQueryData(["me"], data);
      setDialog("");
      router.push("/");
      toast.success("Your private demo has been reset.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const logout = useMutation({
    mutationFn: () => post("/auth/logout"),
    onSuccess: () => {
      qc.clear();
      qc.setQueryData(["me"], null);
      router.push("/");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const user = me.data?.user;
  const notes = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api("/notifications"),
    enabled: !!user,
  });
  if (me.isPending)
    return (
      <main className="initial-loading">
        <GraduationCap size={36} />
        <p>Opening your learning space…</p>
        <Spinner />
      </main>
    );
  if (!user) {
    if (
      me.error &&
      (!(me.error instanceof ApiError) || me.error.status !== 401)
    )
      return (
        <main className="welcome">
          <ErrorState error={me.error} retry={() => void me.refetch()} />
        </main>
      );
    return (
      <Welcome
        onStarted={(data) => {
          qc.clear();
          qc.setQueryData(["me"], data);
          router.push(
            data.user.role === "student" ? "/" : `/${data.user.role}`,
          );
        }}
      />
    );
  }
  const isStudent = user.role === "student";
  const isAdmin = user.role === "admin";
  const nav = isStudent
    ? [
        ["/", "Overview", LayoutDashboard],
        ["/discover", "Explore courses", Compass],
        ["/learning", "My learning", BookOpen],
        ["/bookmarks", "Bookmarks", Bookmark],
        ["/certificates", "Certificates", Award],
      ]
    : isAdmin
      ? [
          ["/admin", "Overview", LayoutDashboard],
          ["/admin/users", "People & access", Users],
          ["/admin/courses", "Course review", BookOpen],
          ["/admin/categories", "Categories", Layers],
          ["/admin/flags", "Content reports", Flag],
        ]
      : [
          ["/instructor", "Overview", LayoutDashboard],
          ["/instructor/courses", "My courses", BookOpen],
          ["/instructor/learners", "Students", Users],
          ["/instructor/analytics", "Analytics", BarChart3],
        ];
  const labels: any = {
    "/": "Overview",
    "/discover": "Explore courses",
    "/learning": "My learning",
    "/bookmarks": "Bookmarks",
    "/certificates": "Certificates",
    "/notifications": "Notifications",
    "/profile": "My profile",
    "/instructor": "Instructor overview",
    "/instructor/courses": "My courses",
    "/instructor/learners": "Student progress",
    "/instructor/analytics": "Course analytics",
    "/admin": "Platform overview",
    "/admin/users": "People & access",
    "/admin/courses": "Course review",
    "/admin/categories": "Categories",
    "/admin/flags": "Content reports",
  };
  let page;
  const blocked =
    (pathname.startsWith("/admin") && user.role !== "admin") ||
    (pathname.startsWith("/instructor") && user.role !== "instructor") ||
    (!isStudent &&
      (["/learning", "/bookmarks", "/certificates"].includes(pathname) ||
        pathname.startsWith("/learn/") ||
        pathname.startsWith("/quiz/")));
  if (blocked)
    page = (
      <Empty
        title="A different perspective"
        description="This page belongs to another role. Switch your demo perspective to explore it."
        action={
          <Button onClick={() => setDialog("role")}>Switch demo role</Button>
        }
      />
    );
  else if (pathname === "/")
    page = isStudent ? (
      <StudentHome user={user} />
    ) : (
      <ManagementOverview user={user} />
    );
  else if (pathname === "/discover") page = <Catalog />;
  else if (pathname === "/learning") page = <MyLearning />;
  else if (pathname.startsWith("/courses/"))
    page = <CourseDetail id={pathname.split("/")[2]} user={user} />;
  else if (pathname.startsWith("/learn/"))
    page = <LessonPlayer id={pathname.split("/")[2]} />;
  else if (pathname.startsWith("/quiz/"))
    page = <QuizPage id={pathname.split("/")[2]} />;
  else if (pathname === "/bookmarks") page = <SavedLessons />;
  else if (pathname === "/certificates") page = <Certificates user={user} />;
  else if (pathname === "/notifications") page = <Notifications />;
  else if (pathname === "/profile") page = <Profile user={user} />;
  else if (pathname === "/instructor/courses/new") page = <CourseEditor />;
  else if (/^\/instructor\/courses\/.+\/edit$/.test(pathname))
    page = <CourseEditor id={pathname.split("/")[3]} />;
  else if (
    ["/instructor", "/admin", "/instructor/analytics"].includes(pathname)
  )
    page = (
      <ManagementOverview
        user={user}
        analytics={pathname.endsWith("analytics")}
      />
    );
  else if (["/instructor/courses", "/admin/courses"].includes(pathname))
    page = <ManagedCourses user={user} />;
  else if (pathname === "/instructor/learners") page = <Learners />;
  else if (pathname === "/admin/users") page = <AdminUsers />;
  else if (pathname === "/admin/categories") page = <Categories />;
  else if (pathname === "/admin/flags") page = <Flags />;
  else
    page = (
      <Empty
        title="This page has moved"
        description="Head back to your learning space."
        action={
          <Button asChild>
            <Link href="/">Go to overview</Link>
          </Button>
        }
      />
    );
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <Link className="brand" href={isStudent ? "/" : `/${user.role}`}>
          <span className="brand-mark">
            <GraduationCap size={26} />
          </span>
          skillora<span className="brand-dot">.</span>
        </Link>
        <button
          className="mobile-close"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        >
          <X />
        </button>
        <div className="workspace-label">
          {isStudent
            ? "YOUR LEARNING SPACE"
            : isAdmin
              ? "PLATFORM MANAGEMENT"
              : "INSTRUCTOR WORKSPACE"}
        </div>
        <nav>
          {nav.map(([href, label, Icon]: any) => {
            const active =
              pathname === href ||
              (href.endsWith("courses") && pathname.startsWith(`${href}/`));
            return (
              <Link
                onClick={() => setMobileOpen(false)}
                href={href}
                key={href}
                className={`nav-item ${active ? "active" : ""}`}
              >
                <Icon size={19} />
                {label}
                {active && <span className="nav-dot" />}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <span className="promo-star">✦</span>
            <h4>
              Small steps.
              <br />
              Big possibilities.
            </h4>
            <p>Your next chapter starts with a little curiosity.</p>
            <Link href={isStudent ? "/discover" : "/instructor/courses"}>
              Keep exploring <ArrowUpRight size={15} />
            </Link>
          </div>
          <button className="nav-item" onClick={() => setDialog("help")}>
            <HelpCircle size={19} />
            Help & demo guide
          </button>
          <Link
            className={`nav-item ${pathname === "/profile" ? "active" : ""}`}
            href="/profile"
          >
            <Settings size={19} />
            Settings & profile
          </Link>
          <button className="profile-mini" onClick={() => setDialog("role")}>
            <span className="avatar">{initials(user.name)}</span>
            <span>
              <strong>{user.name}</strong>
              <small>
                {isStudent
                  ? "Lifelong learner"
                  : isAdmin
                    ? "Administrator"
                    : "Course instructor"}
              </small>
            </span>
            <ChevronDown size={16} />
          </button>
          <div className="bitwolf">
            Demo Project — Developed by <strong>BIT-WOLF</strong>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="row">
            <button
              className="mobile-menu icon-button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span className="breadcrumb">
              My workspace <span>/</span>{" "}
              <strong>{labels[pathname] || "Your learning journey"}</strong>
            </span>
          </div>
          <div className="topbar-actions">
            <form
              className="global-search"
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/discover?q=${encodeURIComponent(search)}`);
              }}
            >
              <Search size={17} />
              <input
                placeholder="What do you want to learn?"
                aria-label="Search all courses"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>↵</kbd>
            </form>
            <button className="demo-pill" onClick={() => setDialog("role")}>
              <span />
              Live demo <ChevronDown size={13} />
            </button>
            <button
              className="icon-button theme-button"
              aria-label={dark ? "Use light mode" : "Use dark mode"}
              onClick={toggleTheme}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link
              href="/notifications"
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={20} />
              {notes.data?.some((n: any) => !n.read) && <i />}
            </Link>
            <button
              className="avatar top-avatar"
              aria-label="Switch demo role"
              onClick={() => setDialog("role")}
            >
              {initials(user.name)}
            </button>
          </div>
        </header>
        <main
          id="main"
          className="main-content"
          key={`${user.role}-${pathname}`}
        >
          {page}
        </main>
        <footer className="footer">
          <span>Made for curious minds. Built for what’s next.</span>
          <button onClick={() => setDialog("role")}>
            <ShieldCheck size={13} /> Private demo workspace{" "}
            <ChevronDown size={12} />
          </button>
        </footer>
      </div>
      <Dialog
        open={dialog === "role"}
        onOpenChange={(o) => !o && setDialog("")}
        title="One platform. Three perspectives."
        description="Switch roles within your private workspace. Your learning activity stays connected."
      >
        <div className="role-options">
          {[
            [
              "student",
              "Student",
              "Discover, learn and earn a demo certificate.",
              GraduationCap,
            ],
            [
              "instructor",
              "Instructor",
              "Create courses and follow student progress.",
              BookOpen,
            ],
            [
              "admin",
              "Administrator",
              "Manage people, categories and content.",
              ShieldCheck,
            ],
          ].map(([role, label, desc, Icon]: any) => (
            <button
              key={role}
              className={`role-option ${user.role === role ? "selected" : ""}`}
              disabled={roleMutation.isPending}
              onClick={() => roleMutation.mutate(role)}
            >
              <Icon size={23} />
              <span>
                <strong>{label}</strong>
                <small>{desc}</small>
              </span>
              {user.role === role ? (
                <CheckCircle2 size={20} />
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
          ))}
        </div>
        <div className="demo-note">
          <ShieldCheck size={17} />
          <p>
            Your records are isolated from other visitors. This fictional
            workspace expires after 24 hours. No real messages or payments are
            sent.
          </p>
        </div>
        <div className="dialog-actions spread">
          <Button variant="ghost" onClick={() => setDialog("reset")}>
            <RotateCcw size={16} /> Reset demo
          </Button>
          <Button
            variant="secondary"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            <LogOut size={16} /> Sign out
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={dialog === "reset"}
        onOpenChange={(o) => !o && setDialog("")}
        title="Start a fresh chapter?"
        description="This removes all changes in your private workspace and restores the original sample data. Other visitors are unaffected."
      >
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setDialog("role")}>
            Keep my progress
          </Button>
          <Button
            variant="danger"
            disabled={resetMutation.isPending}
            onClick={() => resetMutation.mutate()}
          >
            {resetMutation.isPending ? <Spinner /> : <RotateCcw size={16} />}
            Reset my demo
          </Button>
        </div>
      </Dialog>
      <Dialog
        open={dialog === "help"}
        onOpenChange={(o) => !o && setDialog("")}
        title="A quick tour of Skillora"
        description="A working learning platform, with fictional people and original sample content."
      >
        <ol className="guide-list">
          <li>
            Explore courses and enrol in something that sparks your curiosity.
          </li>
          <li>Open a lesson, save a bookmark and mark it complete.</li>
          <li>
            Take a knowledge check. Your answers are graded by the server.
          </li>
          <li>
            Complete every required lesson and pass every required quiz to
            unlock a demonstration certificate.
          </li>
          <li>
            Use Live demo to switch to Instructor and find Alex Morgan’s latest
            progress.
          </li>
        </ol>
        <p className="muted">
          The sample video is an original, short introduction. Email, payment
          and push services are intentionally not connected.
        </p>
        <Button className="full-width" onClick={() => setDialog("")}>
          Let’s explore <ArrowRight size={16} />
        </Button>
      </Dialog>
    </div>
  );
}
function Welcome({ onStarted }: { onStarted: (d: any) => void }) {
  const [role, setRole] = useState("student");
  const mutation = useMutation({
    mutationFn: () => post("/demo", { role }),
    onSuccess: onStarted,
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <main className="welcome">
      <div className="welcome-top">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <GraduationCap size={27} />
          </span>
          skillora<span className="brand-dot">.</span>
        </Link>
        <Badge>
          <span className="green-dot" /> A BIT-WOLF portfolio experience
        </Badge>
      </div>
      <div className="welcome-grid">
        <section>
          <div className="eyebrow">
            <span /> A LITTLE LEARNING. A WORLD OF POSSIBILITIES.
          </div>
          <h1>
            Make room for
            <br />
            your next <em>chapter.</em>
          </h1>
          <p className="welcome-description">
            Discover practical courses, build skills that matter, and turn a
            little curiosity into something extraordinary.
          </p>
          <div
            className="welcome-roles"
            role="group"
            aria-label="Choose demo role"
          >
            {["student", "instructor", "admin"].map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={role === r ? "selected" : ""}
              >
                {r === "admin"
                  ? "Administrator"
                  : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
          <Button
            className="welcome-cta"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <Spinner />
                Preparing your private workspace…
              </>
            ) : (
              <>
                Try Live Demo <ArrowRight size={19} />
              </>
            )}
          </Button>
          <p className="welcome-privacy">
            <ShieldCheck size={15} />
            No registration. Your own private learning space.
          </p>
          <div className="welcome-proof">
            <span className="avatar-stack">
              {["AM", "MC", "SO"].map((x) => (
                <span className="avatar" key={x}>
                  {x}
                </span>
              ))}
            </span>
            <span>
              <strong>20 thoughtful courses.</strong>
              <br />
              <small>Endless possibilities for what comes next.</small>
            </span>
          </div>
        </section>
        <section className="welcome-visual">
          <div className="welcome-art">
            <HeroArt />
          </div>
          <div className="floating-note note-one">
            <span className="achievement-icon">
              <Award size={24} />
            </span>
            <span>
              <strong>One step closer.</strong>
              <small>Your next skill is waiting.</small>
            </span>
            <Sparkles size={17} />
          </div>
          <div className="welcome-course">
            <CourseArt />
            <div className="welcome-course-body">
              <Badge>DESIGN · INTERMEDIATE</Badge>
              <h3>
                Design systems,
                <br />
                from the ground up
              </h3>
              <p>with Olivia Bennett</p>
              <div className="row spread">
                <span>
                  <Star size={14} fill="#FBBF24" color="#FBBF24" /> 4.9{" "}
                  <small>· 6 thoughtful lessons</small>
                </span>
                <span className="circle-arrow">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </div>
          </div>
          <div className="floating-note note-two">
            <span className="flame-icon">
              <Flame size={22} />
            </span>
            <span>
              <strong>A little progress, every day.</strong>
              <small>Build a habit that stays with you.</small>
            </span>
          </div>
        </section>
      </div>
      <div className="welcome-bottom">
        <span>
          Demo Project — Developed by <strong>BIT-WOLF</strong>
        </span>
        <span>Real learning workflows. Fictional demo data.</span>
      </div>
    </main>
  );
}
export function CourseCard({
  course,
  learning,
}: {
  course: any;
  learning?: any;
}) {
  const ls = allLessons(course);
  return (
    <article className="course-card">
      <Link
        href={learning ? `/learn/${course._id}` : `/courses/${course._id}`}
        className="card-art-link"
        aria-label={`Open ${course.title}`}
      >
        <CourseArt art={course.art} color={course.color} />
        <span className="level-badge">{course.level}</span>
      </Link>
      <div className="course-card-body">
        <div className="course-category">
          {course.category?.name || "Professional skills"}
          <span>
            <Star size={12} fill="currentColor" />
            {course.rating.toFixed(1)}
          </span>
        </div>
        <Link
          className="course-title"
          href={learning ? `/learn/${course._id}` : `/courses/${course._id}`}
        >
          {course.title}
        </Link>
        <div className="course-author">
          <span className={`tiny-avatar avatar-${course.color}`}>
            {initials(course.instructor?.name || "Skillora Educator")}
          </span>
          {course.instructor?.name || "Skillora educator"}
        </div>
        {learning ? (
          <div className="card-progress">
            <div className="row spread">
              <span>{learning.progress.percent}% complete</span>
              <span>
                {learning.progress.completedLessons}/
                {learning.progress.totalLessons} lessons
              </span>
            </div>
            <Progress value={learning.progress.percent} />
            <Link href={`/learn/${course._id}`} className="continue-link">
              {learning.progress.complete
                ? "Revisit course"
                : "Continue learning"}{" "}
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="course-meta">
            <span>
              <BookOpen size={13} />
              {ls.length} lessons
            </span>
            <span>
              <Clock size={13} />
              {duration(ls.reduce((t, l) => t + l.durationMinutes, 0))}
            </span>
            <span className="free-label">Free to learn</span>
          </div>
        )}
      </div>
    </article>
  );
}
function StudentHome({ user }: { user: any }) {
  const stats = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api("/dashboard"),
  });
  const learning = useQuery({
    queryKey: ["learning"],
    queryFn: () => api("/learning"),
  });
  const courses = useQuery({
    queryKey: ["home-courses"],
    queryFn: () => api("/courses?limit=4"),
  });
  if (stats.isPending || learning.isPending || courses.isPending)
    return <Loading />;
  if (stats.error || learning.error || courses.error)
    return (
      <ErrorState
        error={(stats.error || learning.error || courses.error)!}
        retry={() => {
          void stats.refetch();
          void learning.refetch();
          void courses.refetch();
        }}
      />
    );
  const data = stats.data;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - 6 + i);
    return {
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en", { weekday: "narrow", timeZone: "UTC" }),
    };
  });
  const minutesWeek = data.activity.reduce(
    (t: number, a: any) => t + a.minutes,
    0,
  );
  return (
    <>
      <div className="page-intro">
        <div>
          <p className="eyebrow subtle">
            LET’S MAKE TODAY A LITTLE MORE MEANINGFUL
          </p>
          <h1>
            Welcome back, {user.name.split(" ")[0]}{" "}
            <span className="wave">✳</span>
          </h1>
          <p className="muted">
            A little progress every day adds up to something great.
          </p>
        </div>
        <span className="date-label">
          {new Date().toLocaleDateString("en", {
            weekday: "long",
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>
      <div className="home-columns">
        <div className="home-primary">
          <section className="hero-banner">
            <div className="hero-copy">
              <Badge>YOUR NEXT CHAPTER STARTS HERE</Badge>
              <h2>
                Invest in yourself.
                <br />
                Learn something <em>new.</em>
              </h2>
              <p>
                Big ambitions start with small steps.
                <br />
                Find a course that moves you forward.
              </p>
              <Button asChild>
                <Link href="/discover">
                  Explore courses <ArrowRight size={16} />
                </Link>
              </Button>
            </div>
            <HeroArt />
            <span className="hero-index">01 / A WORLD OF POSSIBILITIES</span>
          </section>
          <div className="stats-grid">
            {[
              [BookOpen, data.enrollments, "Courses enrolled", "violet"],
              [
                CheckCircle2,
                data.completedLessons,
                "Lessons completed",
                "green",
              ],
              [Clock, duration(data.minutes), "Time well invested", "orange"],
              [Award, data.certificates, "Certificates earned", "blue"],
            ].map(([Icon, value, label, color]: any) => (
              <div className="stat-card" key={label}>
                <span className={`stat-icon stat-${color}`}>
                  <Icon size={20} />
                </span>
                <div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="section-heading">
            <div>
              <h2>
                Pick up where you left off <span className="heading-dot" />
              </h2>
              <p className="muted">Your next small step is waiting for you.</p>
            </div>
            <Link className="text-link" href="/learning">
              My learning <ArrowRight size={15} />
            </Link>
          </div>
          {learning.data.length ? (
            <div className="grid two">
              {learning.data.slice(0, 2).map((e: any) => (
                <CourseCard key={e._id} course={e.course} learning={e} />
              ))}
            </div>
          ) : (
            <Empty
              title="Your journey starts here"
              description="Enrol in a course to start building a new skill."
              action={
                <Button asChild>
                  <Link href="/discover">Find a course</Link>
                </Button>
              }
            />
          )}
          <div className="section-heading">
            <div>
              <h2>A little inspiration for you</h2>
              <p className="muted">
                Fresh perspectives. Skills worth exploring.
              </p>
            </div>
            <Link className="text-link" href="/discover">
              View all courses <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid two recommendation-grid">
            {courses.data.items.slice(2, 4).map((c: any) => (
              <CourseCard key={c._id} course={c} />
            ))}
          </div>
        </div>
        <aside className="learning-rail">
          <section className="rail-card activity-card">
            <div className="row spread">
              <h3>Your learning rhythm</h3>
              <span className="dots">···</span>
            </div>
            <div className="streak">
              <span className="flame-icon">
                <Flame size={27} />
              </span>
              <div>
                <strong>
                  {data.streak} day{data.streak === 1 ? "" : "s"}
                </strong>
                <p>Current learning streak</p>
              </div>
              <Badge className="warm-badge">Keep going!</Badge>
            </div>
            <div className="week-grid">
              {days.map((d) => (
                <div className="week-day" key={d.date}>
                  <span>{d.label}</span>
                  <i
                    className={
                      data.activity.some((a: any) => a._id === d.date)
                        ? "done"
                        : ""
                    }
                  >
                    {data.activity.some((a: any) => a._id === d.date) ? (
                      <Check size={13} />
                    ) : (
                      <span />
                    )}
                  </i>
                </div>
              ))}
            </div>
            <div className="weekly-time">
              <span>This week</span>
              <strong>
                {duration(minutesWeek)} <small>of learning</small>
              </strong>
            </div>
            <div
              className="mini-bars"
              aria-label="Learning minutes over the last seven days"
            >
              {days.map((d) => (
                <div key={d.date}>
                  <div
                    style={{
                      height: `${Math.max(5, Math.min(60, (data.activity.find((a: any) => a._id === d.date)?.minutes || 0) * 2))}px`,
                    }}
                    title={`${d.date}: ${data.activity.find((a: any) => a._id === d.date)?.minutes || 0} minutes`}
                  />
                </div>
              ))}
            </div>
          </section>
          <section className="rail-card goal-card">
            <span className="goal-icon">
              <Target size={24} />
            </span>
            <h3>
              A little closer to
              <br />
              your next milestone.
            </h3>
            <p>Every lesson is a step forward. Keep showing up for yourself.</p>
            <div className="row spread">
              <span>Lessons completed</span>
              <strong>{data.completedLessons}</strong>
            </div>
            <Progress
              value={Math.min(100, (data.completedLessons / 10) * 100)}
            />
            <small>Your first 10 lessons. You’ve got this.</small>
            <Link href="/learning" className="text-link">
              Keep the momentum <ArrowRight size={14} />
            </Link>
          </section>
          <section className="quote-card">
            <span>“</span>
            <p>A useful skill starts with a good question. Keep asking.</p>
            <small>— The Skillora notebook</small>
            <div className="quote-flower">✳</div>
          </section>
          <div className="rail-bottom">
            <ShieldCheck size={15} />
            <span>
              Your progress is saved.
              <br />
              Keep learning at your own pace.
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}

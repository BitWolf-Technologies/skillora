import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate, roles } from "../middleware/security.js";
import * as c from "../controllers/index.js";
import { dashboard, learners } from "../controllers/analytics.js";
import { id } from "../validators/index.js";
export const router = Router();
for (const p of ["id", "courseId", "lessonId"])
  router.param(p, (req, _res, next, value) => {
    const result = id.safeParse(value);
    if (!result.success)
      return next(
        Object.assign(new Error("Invalid identifier."), { status: 400 }),
      );
    next();
  });
const demoLimit = rateLimit({
  windowMs: 3600000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Demo creation limit reached. Please try again later." },
});
const authLimit = rateLimit({
  windowMs: 900000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Try again later." },
});
router.post("/demo", demoLimit, c.demo);
router.use(authenticate);
router.post("/demo/role", c.switchRole);
router.post("/demo/reset", authLimit, c.reset);
router.get("/auth/me", c.me);
router.post("/auth/login", authLimit, c.login);
router.post("/auth/logout", c.logout);
router.patch("/profile", c.profile);
router.get("/categories", c.categories);
router.get("/courses", c.courses);
router.get("/courses/:id", c.courseDetail);
router.post("/courses/:id/enroll", roles("student"), c.enroll);
router.get("/learning", roles("student"), c.learning);
router.get("/learning/:courseId", roles("student"), c.learningDetail);
router.post(
  "/learning/:courseId/lessons/:lessonId/view",
  roles("student"),
  c.lessonAction,
);
router.post(
  "/learning/:courseId/lessons/:lessonId/complete",
  roles("student"),
  c.lessonAction,
);
router.get("/bookmarks", roles("student"), c.bookmarks);
router.post("/bookmarks", roles("student"), c.bookmarkAction);
router.delete(
  "/bookmarks/:courseId/:lessonId",
  roles("student"),
  c.bookmarkAction,
);
router.get("/quizzes/:id", roles("student"), c.quizDetail);
router.post("/quizzes/:id/attempts", roles("student"), c.quizStart);
router.get("/quizzes/:id/history", roles("student"), c.quizHistory);
router.post("/attempts/:id/submit", roles("student"), c.quizSubmit);
router.get("/certificates", roles("student"), c.certificates);
router.get("/certificates/:reference", roles("student"), c.certificate);
router.get("/notifications", c.notifications);
router.patch("/notifications/:id", c.notificationRead);
router.get("/dashboard", dashboard);
router.get("/analytics", roles("instructor", "admin"), dashboard);
router.get("/learners", roles("instructor", "admin"), learners);
router.post("/manage/courses", roles("instructor"), c.saveCourse);
router.put("/manage/courses/:id", roles("instructor", "admin"), c.saveCourse);
router.post("/flags", c.flags);
router.get("/admin/users", roles("admin"), c.users);
router.patch("/admin/users/:id", roles("admin"), c.updateUser);
router.post("/admin/categories", roles("admin"), c.saveCategory);
router.patch("/admin/categories/:id", roles("admin"), c.saveCategory);
router.delete("/admin/categories/:id", roles("admin"), c.deleteCategory);
router.get("/admin/flags", roles("admin"), c.adminFlags);
router.patch("/admin/flags/:id", roles("admin"), c.updateFlag);
router.patch("/admin/courses/:id", roles("admin"), c.reviewCourse);

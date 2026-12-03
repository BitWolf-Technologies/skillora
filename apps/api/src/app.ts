import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "./config/env.js";
import { router } from "./routes/index.js";
import { csrf } from "./middleware/security.js";
export const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(
  helmet(),
  cors({
    origin: env.WEB_ORIGIN.split(","),
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Skillora-Client"],
  }),
  express.json({ limit: "1mb" }),
  cookieParser(),
);
app.use(
  "/api",
  (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  },
  rateLimit({
    windowMs: 60000,
    limit: 500,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many requests. Try again shortly." },
  }),
  csrf,
);
app.get("/api/health", (_req, res) =>
  res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
    status: mongoose.connection.readyState === 1 ? "ok" : "unavailable",
    service: "skillora-api",
  }),
);
app.use("/api", router);
app.use((_req, res) =>
  res.status(404).json({ message: "Endpoint not found." }),
);
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: err.issues
        .map((i) => `${i.path.join(".") || "Request"}: ${i.message}`)
        .join("; "),
    });
    return;
  }
  if (err.code === 11000) {
    res
      .status(409)
      .json({ message: "This record already exists. Refresh and try again." });
    return;
  }
  if (
    err instanceof mongoose.Error.ValidationError ||
    err instanceof mongoose.Error.CastError
  ) {
    res.status(400).json({ message: "The submitted data is invalid." });
    return;
  }
  const status = typeof err.status === "number" ? err.status : 500;
  if (status >= 500)
    console.error({
      event: "request.failed",
      name: err.name,
      message: err.message,
    });
  res.status(status).json({
    message:
      status >= 500 ? "Something went wrong. Please try again." : err.message,
  });
});

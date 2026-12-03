import { createHash, randomBytes } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";
import { Session, User, Workspace } from "../models/index.js";
import { AppError } from "../utils.js";
export const tokenHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export async function createSession(
  res: Response,
  user: any,
  workspace: any,
  mobile = false,
) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + env.SESSION_DAYS * 86400000);
  await Session.create({
    user: user._id,
    workspace,
    tokenHash: tokenHash(token),
    expiresAt,
  });
  res.cookie("skillora_session", token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE === "true",
    sameSite: "lax",
    path: "/api",
    expires: expiresAt,
  });
  return mobile ? token : undefined;
}
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : req.cookies.skillora_session;
    if (!token || token.length !== 64)
      throw new AppError(401, "Start a demo or sign in to continue.");
    const session = await Session.findOne({
      tokenHash: tokenHash(token),
      expiresAt: { $gt: new Date() },
    });
    if (!session)
      throw new AppError(401, "Your session expired. Start a fresh demo.");
    const [user, workspace] = await Promise.all([
      User.findOne({
        _id: session.user,
        workspace: session.workspace,
        active: true,
      }),
      Workspace.findOne({
        _id: session.workspace,
        expiresAt: { $gt: new Date() },
      }),
    ]);
    if (!user || !workspace)
      throw new AppError(
        401,
        "This account or demo workspace is no longer active.",
      );
    req.auth = { user, workspace: workspace._id, session };
    next();
  } catch (e) {
    next(e);
  }
}
export const roles =
  (...allowed: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!allowed.includes(req.auth.user.role))
      return next(
        new AppError(
          403,
          "Your role does not have permission for this action.",
        ),
      );
    next();
  };
export function csrf(req: Request, _res: Response, next: NextFunction) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin && !env.WEB_ORIGIN.split(",").includes(origin))
    return next(new AppError(403, "This origin is not allowed."));
  if (
    req.headers["x-skillora-client"] !== "web" &&
    req.headers["x-skillora-client"] !== "mobile"
  )
    return next(new AppError(403, "A Skillora client header is required."));
  if (req.headers["content-type"] && !req.is("application/json"))
    return next(new AppError(415, "Use application/json."));
  next();
}

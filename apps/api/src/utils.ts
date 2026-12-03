import { randomBytes } from "node:crypto";
import type { Request } from "express";
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "REQUEST_ERROR",
  ) {
    super(message);
  }
}
export const assert = (
  condition: unknown,
  status: number,
  message: string,
): asserts condition => {
  if (!condition) throw new AppError(status, message);
};
export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
export const reference = () =>
  `SK-DEMO-${randomBytes(6).toString("hex").toUpperCase()}`;
export const scope = (req: Request) => ({ workspace: req.auth.workspace });
export const own = (req: Request) => ({
  ...scope(req),
  user: req.auth.user._id,
});
export function publicUser(user: any) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio,
    active: user.active,
    avatar: user.avatar,
  };
}
export function lessons(course: any): any[] {
  return course.modules.flatMap((m: any) => m.lessons);
}

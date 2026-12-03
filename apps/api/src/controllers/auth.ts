import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import {
  Workspace,
  User,
  Session,
  tenantModels,
  transaction,
} from "../models/index.js";
import { AppError, scope, publicUser } from "../utils.js";
import { createSession } from "../middleware/security.js";
import { seedWorkspace } from "../services/seed.js";
import { audit } from "../services/learning.js";
import { profileInput } from "../validators/index.js";

const mobile = (req: Request) => req.headers["x-skillora-client"] === "mobile";

export async function demo(req: Request, res: Response) {
  const data = z
    .object({
      role: z.enum(["student", "instructor", "admin"]).default("student"),
    })
    .parse(req.body || {});
  const result = await transaction(async (session) => {
    const [workspace] = await Workspace.create(
      [
        {
          name: "Your Skillora workspace",
          expiresAt: new Date(Date.now() + 86400000),
        },
      ],
      { session },
    );
    const actors = await seedWorkspace(workspace._id, session);
    return { workspace, user: actors[data.role] };
  });
  const token = await createSession(
    res,
    result.user,
    result.workspace._id,
    mobile(req),
  );
  res.status(201).json({
    user: publicUser(result.user),
    workspace: result.workspace._id,
    token,
  });
}

export async function switchRole(req: Request, res: Response) {
  const { role } = z
    .object({ role: z.enum(["student", "instructor", "admin"]) })
    .parse(req.body);
  const user = await User.findOne({
    ...scope(req),
    role,
    demoActor: true,
    active: true,
  });
  if (!user) throw new AppError(404, "Demo account unavailable.");
  await Session.updateOne(
    { _id: req.auth.session._id },
    { $set: { user: user._id } },
  );
  await audit(req, "demo.role-switched", String(user._id), { role });
  res.json({ user: publicUser(user) });
}

export async function reset(req: Request, res: Response) {
  const { confirm } = z.object({ confirm: z.literal("RESET") }).parse(req.body);
  void confirm;
  const workspace = req.auth.workspace;
  await transaction(async (session) => {
    for (const model of tenantModels)
      await model.deleteMany({ workspace }, { session });
    await Workspace.updateOne(
      { _id: workspace },
      { $set: { expiresAt: new Date(Date.now() + 86400000) } },
      { session },
    );
    await seedWorkspace(workspace, session);
  });
  const user = await User.findOne({
    workspace,
    demoActor: true,
    role: "student",
  });
  const token = await createSession(res, user, workspace, mobile(req));
  res.json({ user: publicUser(user), token });
}

export async function login(req: Request, res: Response) {
  const data = z
    .object({ email: z.email().max(200), password: z.string().min(1).max(128) })
    .parse(req.body);
  const user = await User.findOne({
    ...scope(req),
    email: data.email.toLowerCase(),
    active: true,
    demoActor: true,
  }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(data.password, user.passwordHash)))
    throw new AppError(401, "Email or password is incorrect.");
  await Session.updateOne(
    { _id: req.auth.session._id },
    { $set: { user: user._id } },
  );
  res.json({ user: publicUser(user) });
}

export async function logout(req: Request, res: Response) {
  await Session.deleteOne({ _id: req.auth.session._id });
  res.clearCookie("skillora_session", { path: "/api" }).json({ ok: true });
}

export async function me(req: Request, res: Response) {
  res.json({
    user: publicUser(req.auth.user),
    workspace: req.auth.workspace,
    expiresAt: req.auth.session.expiresAt,
  });
}

export async function profile(req: Request, res: Response) {
  const data = profileInput.parse(req.body);
  await User.updateOne(
    { _id: req.auth.user._id, ...scope(req) },
    { $set: data },
  );
  res.json({ user: publicUser({ ...req.auth.user.toObject(), ...data }) });
}

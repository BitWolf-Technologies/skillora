import mongoose from "mongoose";
import { connect, Workspace, transaction } from "../models/index.js";
import { seedWorkspace } from "../services/seed.js";
import { env } from "../config/env.js";
await connect(env.MONGODB_URI);
const workspace = await transaction(async (session) => {
  const [w] = await Workspace.create(
    [
      {
        name: "Seed reference workspace",
        expiresAt: new Date(Date.now() + 86400000),
      },
    ],
    { session },
  );
  await seedWorkspace(w._id, session);
  return w;
});
console.log(
  `Seeded reference workspace ${workspace._id}. Public visitors create their own using Try Live Demo.`,
);
await mongoose.disconnect();

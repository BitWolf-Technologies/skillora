import mongoose from "mongoose";
import {
  connect,
  Workspace,
  tenantModels,
  transaction,
} from "../models/index.js";
import { env } from "../config/env.js";
await connect(env.MONGODB_URI);
// Workspace TTL may have already removed the parent. Remove both expired and orphaned tenants.
const alive = await Workspace.find({ expiresAt: { $gt: new Date() } }).distinct(
  "_id",
);
await transaction(async (session) => {
  for (const model of tenantModels) {
    const result = await model.deleteMany(
      { workspace: { $nin: alive } },
      { session },
    );
    console.log(
      `${model.modelName}: removed ${result.deletedCount} expired documents`,
    );
  }
  await Workspace.deleteMany({ expiresAt: { $lte: new Date() } }, { session });
});
await mongoose.disconnect();

import mongoose from "mongoose";
import {
  connect,
  Migration,
  tenantModels,
  Workspace,
} from "../models/index.js";
import { env } from "../config/env.js";
await connect(env.MONGODB_URI);
await Promise.all(
  [...tenantModels, Workspace, Migration].map((m) => m.createIndexes()),
);
await Migration.updateOne(
  { version: 1 },
  {
    $setOnInsert: {
      name: "Initial tenant schemas and integrity indexes",
      appliedAt: new Date(),
    },
  },
  { upsert: true },
);
console.log("Migration 001 applied: collections and indexes ready.");
await mongoose.disconnect();

import { app } from "./app.js";
import { env } from "./config/env.js";
import { connect } from "./models/index.js";
import mongoose from "mongoose";
await connect(env.MONGODB_URI);
const server = app.listen(env.PORT, "0.0.0.0", () =>
  console.log(`Skillora API listening on ${env.PORT}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () =>
    server.close(() => {
      void mongoose.disconnect().then(() => process.exit(0));
    }),
  );

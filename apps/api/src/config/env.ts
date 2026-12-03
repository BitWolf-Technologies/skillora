import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
dotenv.config({
  path: path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../../.env",
  ),
  quiet: true,
});
dotenv.config({ quiet: true });
// Resolve the exact public origins supplied by Render service references.
if (!process.env.WEB_ORIGIN && process.env.WEB_HOST && process.env.MOBILE_HOST) {
  process.env.WEB_ORIGIN = `https://${process.env.WEB_HOST},https://${process.env.MOBILE_HOST}`;
}
export const env = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().default(4200),
    MONGODB_URI: z
      .string()
      .default("mongodb://127.0.0.1:27017/skillora?replicaSet=rs0"),
    WEB_ORIGIN: z.string().default("http://localhost:3200"),
    SESSION_DAYS: z.coerce.number().min(1).max(7).default(1),
    DEMO_PASSWORD: z.string().min(12).default("SkilloraDemo!2026"),
    COOKIE_SECURE: z.enum(["true", "false"]).default("false"),
  })
  .parse(process.env);
if (
  env.NODE_ENV === "production" &&
  (env.COOKIE_SECURE !== "true" || env.DEMO_PASSWORD === "SkilloraDemo!2026")
)
  throw new Error(
    "Production requires secure cookies and a custom DEMO_PASSWORD.",
  );

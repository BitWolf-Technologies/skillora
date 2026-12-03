import { spawnSync } from "node:child_process";
const result = spawnSync(
  process.env.FFMPEG_PATH || "ffmpeg",
  [
    "-y",
    "-i",
    "apps/web/public/media/learning-intro.webm",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "fast",
    "-crf",
    "23",
    "-movflags",
    "+faststart",
    "apps/web/public/media/learning-intro.mp4",
  ],
  { stdio: "inherit" },
);
if (result.error) throw result.error;
process.exitCode = result.status || 0;

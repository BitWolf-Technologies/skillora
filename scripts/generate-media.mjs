import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const browser = await chromium.launch();
const page = await browser.newPage();
const bytes = await page.evaluate(async () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  const recorder = new MediaRecorder(canvas.captureStream(20), {
    mimeType: "video/webm;codecs=vp9",
    videoBitsPerSecond: 700000,
  });
  const chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  const finished = new Promise((resolve) => (recorder.onstop = resolve));
  const started = performance.now();
  function draw() {
    const t = (performance.now() - started) / 1000;
    const scene = Math.min(2, Math.floor(t / 4));
    ctx.fillStyle = "#eee7f9";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.strokeStyle = "#ded0ee";
    ctx.lineWidth = 1;
    for (let x = 0; x < 1280; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 720);
      ctx.stroke();
    }
    ctx.fillStyle = "#7c3aed";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("skillora.", 85, 105);
    ctx.fillStyle = "#a68bbf";
    ctx.font = "16px sans-serif";
    ctx.fillText("A LITTLE LEARNING. A WORLD OF POSSIBILITIES.", 85, 166);
    ctx.fillStyle = "#392653";
    ctx.font = "bold 63px sans-serif";
    const titles = [
      ["Your next chapter", "starts here."],
      ["Start with a clear problem.", "Define one outcome."],
      ["Test a small idea.", "Let feedback guide you."],
    ];
    ctx.fillText(titles[scene][0], 85, 310);
    ctx.fillText(titles[scene][1], 85, 397);
    ctx.fillStyle = "#89729e";
    ctx.font = "23px sans-serif";
    ctx.fillText(
      [
        "Stay curious. Make one meaningful step today.",
        "Good decisions begin with a shared purpose.",
        "Read the lesson below, then put it into practice.",
      ][scene],
      85,
      480,
    );
    ctx.fillStyle = "#d8c5ee";
    ctx.fillRect(85, 576, 1110, 5);
    ctx.fillStyle = "#7c3aed";
    ctx.fillRect(85, 576, 1110 * Math.min(t / 12, 1), 5);
    ctx.fillStyle = "#a68bbf";
    ctx.font = "14px sans-serif";
    ctx.fillText(
      "ORIGINAL SILENT SAMPLE INTRODUCTION  /  DEMO PROJECT — DEVELOPED BY BIT-WOLF",
      85,
      641,
    );
    if (t < 12) requestAnimationFrame(draw);
    else recorder.stop();
  }
  recorder.start();
  draw();
  await finished;
  return Array.from(
    new Uint8Array(
      await new Blob(chunks, { type: "video/webm" }).arrayBuffer(),
    ),
  );
});
await fs.mkdir("apps/web/public/media", { recursive: true });
await fs.writeFile(
  "apps/web/public/media/learning-intro.webm",
  Buffer.from(bytes),
);
await browser.close();
console.log(
  "Created original 12-second Skillora introduction (" +
    bytes.length +
    " bytes).",
);

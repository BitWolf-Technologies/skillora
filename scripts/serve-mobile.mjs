import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve("apps/mobile/build/web");
const shared = path.resolve("apps/web/public");
if (!fs.existsSync(path.join(root, "index.html")))
  throw new Error("Build Flutter Web first. See README.md.");
const mime = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
  ".otf": "font/otf",
  ".ttf": "font/ttf",
};
const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    const target = new URL(
      req.url,
      process.env.API_URL ||
        (process.env.API_HOST
          ? `https://${process.env.API_HOST}`
          : "http://127.0.0.1:4200"),
    );
    const upstream = (target.protocol === "https:" ? https : http).request(
      target,
      {
        method: req.method,
        headers: { ...req.headers, host: target.host },
      },
      (response) => {
        res.writeHead(response.statusCode, response.headers);
        response.pipe(res);
      },
    );
    upstream.on("error", () => {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "The Skillora API is unavailable." }));
    });
    req.pipe(upstream);
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }
  const base =
    pathname.startsWith("/media/") || pathname.startsWith("/resources/")
      ? shared
      : root;
  let file = path.resolve(base, "." + pathname);
  if (file !== base && !file.startsWith(base + path.sep)) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory())
    file = path.join(root, "index.html");
  res.setHeader(
    "Content-Type",
    mime[path.extname(file)] || "application/octet-stream",
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-cache");
  fs.createReadStream(file).pipe(res);
});
server.listen(
  Number(process.env.PORT || process.env.MOBILE_PORT || 3300),
  "0.0.0.0",
  () =>
    console.log(
      "Skillora Flutter Web: http://localhost:" +
        (process.env.MOBILE_PORT || 3300),
    ),
);

// The Posts app: write, preview and publish journal posts from this computer.
//   npm run posts        (or double-click "Posts.command" in Finder)
//
// It opens http://localhost:4300/ (the editor) and starts the site itself on
// http://localhost:4321/ (npm run dev) for the live preview, which shows drafts.
// Publishing commits only that post's folder to `main` and pushes it; Cloudflare
// then rebuilds paulgoode.com. Drafts are shared between Macs by sync.mjs.

import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import {
  ROOT, IMAGE_EXT, CATEGORIES, listPosts, readPost, writePost, postDir, uniqueSlug, slugify,
  problems, setPrivate, isTracked, protectDrafts, today,
} from "./lib.mjs";
import { sync, syncStatus, noteRemoved, makeWay, replaced, trashed } from "./sync.mjs";

const run = promisify(execFile);
const PORT = Number(process.env.POSTS_PORT) || 4300;
const SITE_PORT = 4321;
const SITE = `http://localhost:${SITE_PORT}`;
const ADMIN = path.join(ROOT, "tools", "posts", "admin");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp",
  ".avif": "image/avif", ".svg": "image/svg+xml",
};

// ── Git ─────────────────────────────────────────────────────────────────────
const git = (...args) => run("git", args, { cwd: ROOT, maxBuffer: 20 * 1024 * 1024 });
const rel = (slug) => `src/content/blog/${slug}`;
const errText = (e) => String(e.stderr || e.message || e).trim().split("\n").slice(-4).join("\n");

async function gitStatus() {
  const branch = (await git("rev-parse", "--abbrev-ref", "HEAD")).stdout.trim();
  let ahead = 0;
  try { ahead = Number((await git("rev-list", "--count", "@{u}..HEAD")).stdout.trim()) || 0; } catch {}
  return { branch, ahead };
}

// Commit only this post's folder, then bring in anything new from GitHub and push.
async function commitAndPush(slug, message) {
  const { branch } = await gitStatus();
  if (branch !== "main") {
    throw new Error(`The site folder is on the branch "${branch}", not main, so nothing was sent. Ask Claude to switch it back to main.`);
  }
  await git("add", "-A", "--", rel(slug));
  const staged = (await git("diff", "--cached", "--name-only", "--", rel(slug))).stdout.trim();
  if (staged) await git("commit", "-m", message, "--", rel(slug));
  return push();
}

async function push() {
  try {
    await git("fetch", "origin", "main");
    makeWay();
    await git("pull", "--rebase", "--autostash", "origin", "main");
    await git("push", "origin", "main");
    return { pushed: true };
  } catch (e) {
    return { pushed: false, note: `Saved on this computer, but sending it to GitHub failed:\n${errText(e)}\n\nUse "Send now" at the bottom left to try again.` };
  }
}

// ── Drafts, shared with Paul's other Macs ───────────────────────────────────
const edited = new Map(); // slug → when it last changed in the app
let working = 0; // requests that are changing files: wait for them

function syncNow() {
  if (working) return;
  sync({ recent: (slug) => edited.get(slug) || 0 });
}

// ── The site's dev server, for the preview ─────────────────────────────────
let siteProc = null;
let siteState = "starting";

async function siteIsUp() {
  try {
    const r = await fetch(SITE, { signal: AbortSignal.timeout(1500) });
    return r.status < 500;
  } catch {
    return false;
  }
}

async function startSite() {
  if (await siteIsUp()) return (siteState = "ready"); // already running (maybe started by hand)
  // Astro runs its dev server in the background when it thinks an AI agent started it; keep it in the foreground.
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (/^(CLAUDE|AI_AGENT|CURSOR_|CODEX)/.test(k)) delete env[k];
  siteProc = spawn("npm", ["run", "dev", "--", "--port", String(SITE_PORT)], { cwd: ROOT, env, stdio: ["ignore", "pipe", "pipe"] });
  const log = fs.createWriteStream(path.join(os.tmpdir(), "paulgoode-site-dev.log"));
  siteProc.stdout.pipe(log);
  siteProc.stderr.pipe(log);
  siteProc.on("exit", () => { siteProc = null; siteState = "stopped"; });
  for (let i = 0; i < 90 && siteProc; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await siteIsUp()) return (siteState = "ready");
  }
  siteState = siteProc ? "slow" : "stopped";
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
}

function readBody(req, limit = 80 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(new Error("File is too large (80 MB max).")); req.destroy(); }
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
const json = async (req) => JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString("utf8") || "{}");

function serveFile(res, file) {
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, "Not found", "text/plain");
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(file).pipe(res);
}

function safeJoin(base, relPath) {
  const p = path.resolve(base, "." + path.sep + decodeURIComponent(relPath));
  return p === base || p.startsWith(base + path.sep) ? p : null;
}

const sips = (...args) => run("sips", args);
async function dims(file) {
  const { stdout } = await sips("-g", "pixelWidth", "-g", "pixelHeight", file);
  return { w: Number(stdout.match(/pixelWidth: (\d+)/)[1]), h: Number(stdout.match(/pixelHeight: (\d+)/)[1]) };
}

// Resize big photos so the repo stays small, and turn iPhone HEIC photos into JPEG.
async function saveImage(dir, originalName, data) {
  const ext = path.extname(originalName).toLowerCase();
  const convert = [".heic", ".heif", ".tif", ".tiff"].includes(ext);
  if (!IMAGE_EXT.test(originalName) && !convert) throw new Error("Only images can be added (JPG, PNG, GIF, WebP, HEIC).");
  const outExt = convert || ext === ".jpeg" ? ".jpg" : ext;
  const base = slugify(path.basename(originalName, ext)) || "image";
  let name = base + outExt;
  for (let n = 2; fs.existsSync(path.join(dir, name)); n++) name = `${base}-${n}${outExt}`;
  const out = path.join(dir, name);
  if (![".jpg", ".jpeg", ".png", ".heic", ".heif", ".tif", ".tiff"].includes(ext)) {
    fs.writeFileSync(out, data); // GIF, WebP, SVG: kept as they are
    return name;
  }
  const tmp = path.join(os.tmpdir(), `posts-upload-${Date.now()}${ext}`);
  fs.writeFileSync(tmp, data);
  try {
    const args = ["-Z", "2400"];
    if (outExt === ".jpg") args.push("-s", "format", "jpeg", "-s", "formatOptions", "82");
    await sips(...args, tmp, "--out", out);
  } catch {
    fs.copyFileSync(tmp, out);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  return name;
}

// The journal card wants a 16:10 image. Crop the chosen picture around its middle.
async function makeCard(dir, name) {
  const src = path.join(dir, name);
  const out = path.join(dir, "thumbnail.jpg");
  const tmp = path.join(os.tmpdir(), `posts-card-${Date.now()}.jpg`);
  const { w, h } = await dims(src);
  const ratio = 16 / 10;
  const cw = w / h > ratio ? Math.round(h * ratio) : w;
  const ch = w / h > ratio ? h : Math.round(w / ratio);
  await sips("-s", "format", "jpeg", "-s", "formatOptions", "85", "-c", String(ch), String(cw), src, "--out", tmp);
  const tw = Math.min(1496, cw);
  await sips("-z", String(Math.round(tw / ratio)), String(tw), tmp, "--out", out);
  fs.rmSync(tmp, { force: true });
  return "thumbnail.jpg";
}

// The site won't run with a post that breaks its rules, so a half-typed value
// never reaches the file: the last good date and category are kept, and tags tidied.
function safeMeta(meta, old, dir) {
  const tags = (Array.isArray(meta.tags) ? meta.tags : [])
    .map((t) => slugify(t))
    .filter((t) => t && t !== "untitled")
    .slice(0, 5);
  return {
    ...meta,
    pubDate: /^\d{4}-\d{2}-\d{2}$/.test(meta.pubDate || "") ? meta.pubDate : old.pubDate || today(),
    category: CATEGORIES.includes(meta.category) ? meta.category : old.category,
    tags,
    title: String(meta.title || "").trim() ? meta.title : old.title || "Untitled post",
    thumbnail: meta.thumbnail && fs.existsSync(path.join(dir, path.basename(meta.thumbnail))) ? meta.thumbnail : "",
  };
}

function summary(p) {
  return {
    slug: p.slug, title: p.meta.title, date: p.meta.pubDate, draft: p.draft, updated: p.updated,
  };
}

async function withState(p) {
  if (!p) return p;
  let pending = false;
  if (!p.draft) {
    try { pending = (await git("status", "--porcelain", "--", rel(p.slug))).stdout.trim() !== ""; } catch {}
  }
  return { ...p, pending, problems: problems(p), siteUrl: `${SITE}/blog/${p.slug}/`, siteState };
}

// ── API ─────────────────────────────────────────────────────────────────────
async function api(req, res, parts, url) {
  const [route, slug, action] = parts;
  const m = req.method;

  if (route === "status" && m === "GET") {
    const g = await gitStatus().catch((e) => ({ error: errText(e) }));
    return send(res, 200, { ...g, siteState, site: SITE, categories: CATEGORIES, drafts: syncStatus() });
  }
  if (route === "push" && m === "POST") return send(res, 200, await push());

  if (route !== "posts") return send(res, 404, { error: "Unknown request" });

  if (!slug && m === "GET") {
    protectDrafts();
    return send(res, 200, listPosts().map(summary));
  }

  if (!slug && m === "POST") {
    const { title = "Untitled post", category } = await json(req);
    if (!CATEGORIES.includes(category)) return send(res, 400, { error: "Pick a category for the new post." });
    const s = uniqueSlug(title);
    fs.mkdirSync(postDir(s), { recursive: true });
    setPrivate(s, true);
    writePost(s, { title, pubDate: today(), category, tags: [], description: "", thumbnail: "" }, "", { draft: true });
    return send(res, 200, await withState(readPost(s)));
  }

  const dir = postDir(slug);
  // Trashed or published on another Mac while you were typing here: keep your version as a draft.
  if (m === "PUT" && !fs.existsSync(dir) && fs.existsSync(trashed.get(slug) || "")) {
    setPrivate(slug, true);
    fs.renameSync(trashed.get(slug), dir);
    trashed.delete(slug);
  }
  const post = readPost(slug);
  if (!post) return send(res, 404, { error: "That post no longer exists." });

  if (!action && m === "GET") return send(res, 200, await withState(post));

  if (!action && m === "PUT") {
    const { meta, body, updated } = await json(req);
    edited.set(slug, Date.now());
    // A newer version arrived from another Mac as you typed: keep both.
    if (post.draft && updated && updated < (replaced.get(slug) || 0)) {
      const copy = uniqueSlug(`${slug}-copy`);
      setPrivate(copy, true);
      fs.cpSync(dir, postDir(copy), { recursive: true });
      writePost(copy, { ...safeMeta(meta, post.meta, dir), title: `${meta.title || post.meta.title} (other copy)` }, body, { draft: true });
      return send(res, 200, { ...(await withState(readPost(copy))), copied: true });
    }
    writePost(slug, safeMeta(meta, post.meta, dir), body);
    return send(res, 200, await withState(readPost(slug)));
  }

  if (action === "images" || action === "card") edited.set(slug, Date.now());

  if (action === "images" && m === "POST") {
    const name = await saveImage(dir, url.searchParams.get("name") || "image.jpg", await readBody(req));
    return send(res, 200, { name, images: readPost(slug).images });
  }

  if (action === "images" && m === "DELETE") {
    const name = path.basename(url.searchParams.get("name") || "");
    if (IMAGE_EXT.test(name)) fs.rmSync(path.join(dir, name), { force: true });
    return send(res, 200, { images: readPost(slug).images });
  }

  if (action === "card" && m === "POST") {
    const { name } = await json(req);
    if (!post.images.includes(name)) return send(res, 400, { error: "That image isn't in this post." });
    const card = await makeCard(dir, name);
    writePost(slug, { ...post.meta, thumbnail: card }, post.body);
    return send(res, 200, await withState(readPost(slug)));
  }

  if (action === "publish" && m === "POST") {
    const issues = problems(post);
    if (issues.length) return send(res, 400, { error: `Before publishing:\n• ${issues.join("\n• ")}` });
    const wasDraft = post.draft;
    writePost(slug, post.meta, post.body, { draft: false });
    setPrivate(slug, false);
    try {
      const r = await commitAndPush(slug, `${wasDraft ? "Publish" : "Update"} post: ${post.meta.title}`);
      if (wasDraft && r.pushed) noteRemoved(slug); // if it isn't on GitHub yet, the other Macs keep the draft
      return send(res, 200, { ...r, post: await withState(readPost(slug)) });
    } catch (e) {
      if (wasDraft) { writePost(slug, post.meta, post.body, { draft: true }); setPrivate(slug, true); }
      return send(res, 400, { error: errText(e) });
    }
  }

  if (action === "unpublish" && m === "POST" && !post.draft) {
    writePost(slug, post.meta, post.body, { draft: true });
    try {
      if (isTracked(slug)) {
        const { branch } = await gitStatus();
        if (branch !== "main") throw new Error(`The site folder is on the branch "${branch}", not main. Ask Claude to switch it back to main.`);
        const other = (await git("diff", "--cached", "--name-only")).stdout.trim();
        if (other) throw new Error("Other changes are waiting to be committed in the site folder, so nothing was changed. Ask Claude to sort them out first.");
        setPrivate(slug, true);
        await git("rm", "-r", "--cached", "--quiet", "--", rel(slug));
        await git("commit", "-m", `Unpublish post: ${post.meta.title}`);
      }
      setPrivate(slug, true);
      const r = await push();
      return send(res, 200, { ...r, post: await withState(readPost(slug)) });
    } catch (e) {
      if (isTracked(slug)) { writePost(slug, post.meta, post.body, { draft: false }); setPrivate(slug, false); }
      return send(res, 400, { error: errText(e) });
    }
  }

  if (action === "trash" && m === "POST" && post.draft && !isTracked(slug)) {
    fs.renameSync(dir, path.join(os.homedir(), ".Trash", `${slug} (post draft ${Date.now()})`));
    setPrivate(slug, false);
    noteRemoved(slug);
    return send(res, 200, { trashed: true });
  }

  if (action === "reveal" && m === "POST") {
    await run("open", [dir]);
    return send(res, 200, { ok: true });
  }

  return send(res, 404, { error: "Unknown request" });
}

// ── Server ──────────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;
  try {
    if (p.startsWith("/api/")) {
      const changing = req.method !== "GET";
      if (changing) working++;
      try {
        return await api(req, res, p.slice(5).split("/").filter(Boolean), url);
      } finally {
        if (changing) working--;
      }
    }
    const img = p.match(/^\/images\/([a-z0-9-]+)\/(.+)$/);
    if (img) return serveFile(res, safeJoin(postDir(img[1]), img[2]));
    return serveFile(res, safeJoin(ADMIN, p === "/" ? "index.html" : p.slice(1)));
  } catch (e) {
    console.error(e);
    send(res, 500, { error: e.message || String(e) });
  }
});

server.on("error", async (e) => {
  if (e.code === "EADDRINUSE") {
    console.log(`The Posts app is already running. Opening http://localhost:${PORT}/`);
    await run("open", [`http://localhost:${PORT}/`]).catch(() => {});
    process.exit(0);
  }
  throw e;
});

server.listen(PORT, "127.0.0.1", () => {
  protectDrafts();
  syncNow();
  setInterval(syncNow, 4000);
  console.log(`\nPosts app: http://localhost:${PORT}/`);
  console.log(`Site preview: ${SITE}/ (starting…)`);
  console.log("Keep this window open while you work. Press Ctrl+C to stop.\n");
  if (!process.env.NO_OPEN) run("open", [`http://localhost:${PORT}/`]).catch(() => {});
  startSite().then(() => console.log(`Site preview: ${siteState}`));
});

const stop = () => { syncNow(); if (siteProc) siteProc.kill("SIGTERM"); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
process.on("SIGHUP", stop);

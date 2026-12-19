// Keeps drafts in step between Paul's Macs, through a folder in iCloud Drive.
//
//   iCloud Drive/Paul Goode Drafts/<this Mac>/<slug>/   index.md, images, sync.json
//   iCloud Drive/Paul Goode Drafts/<this Mac>/removed.json
//
// Each Mac writes only inside its own folder and reads the others, so iCloud never
// has two versions of one file to choose between. The drafts the site uses stay in
// src/content/blog; this copies them in and out.
//
// Every draft carries a version: a count per Mac ({ macA: 5, macB: 3 }). If one
// version includes everything in the other, it is simply newer and replaces it. If
// each has something the other lacks, the draft was edited on both Macs: the latest
// edit keeps the name and the other one is kept as a separate draft.
//
// What this Mac knows is in .git/posts-sync.json, which never leaves it.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import { ROOT, BLOG, readPost, writePost, postDir, setPrivate } from "./lib.mjs";

const FOLDER = "Paul Goode Drafts";
const ICLOUD = process.env.POSTS_ICLOUD_DIR || path.join(os.homedir(), "Library", "Mobile Documents", "com~apple~CloudDocs");
const STATE = path.join(ROOT, ".git", "posts-sync.json");
const TRASH = process.env.POSTS_TRASH_DIR || path.join(os.homedir(), ".Trash");
const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const QUIET = 10_000; // leave a draft alone for this long after an edit in the app

const git = (...args) => execFileSync("git", args, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 20 * 1024 * 1024 }).toString();

// ── Versions ────────────────────────────────────────────────────────────────
export const includes = (a, b) => Object.entries(b).every(([mac, n]) => (a[mac] || 0) >= n);
export function merge(...versions) {
  const out = {};
  for (const v of versions) for (const [mac, n] of Object.entries(v)) out[mac] = Math.max(out[mac] || 0, n);
  // The same order everywhere, so equal versions are written the same way.
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}
// The clock keeps the count going up even if this Mac's record is lost.
const bump = (v, mac) => merge(v, { [mac]: Math.max((v[mac] || 0) + 1, Date.now()) });

// ── This Mac's record ───────────────────────────────────────────────────────
let state = null;
function load() {
  if (state) return state;
  try { state = JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { state = {}; }
  if (!state.mac) {
    let name = os.hostname().replace(/\.local$/, "");
    try { name = execFileSync("scutil", ["--get", "ComputerName"]).toString().trim() || name; } catch {}
    const id = crypto.randomBytes(3).toString("hex");
    state.mac = { id, folder: `${name.replace(/[/:]/g, "-")} (${id})` };
  }
  state.posts ||= {};
  state.removed ||= {};
  return state;
}
function writeJson(file, data) {
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(data, null, 2) + "\n");
  fs.renameSync(`${file}.tmp`, file);
}
let lastSaved = "";
function saveState() {
  const now = JSON.stringify(state);
  if (now !== lastSaved) { writeJson(STATE, state); lastSaved = now; }
}

// ── Files ───────────────────────────────────────────────────────────────────
const shas = new Map(); // a file is read again only when its size or date changes
function sha(file) {
  const s = fs.statSync(file);
  const stamp = `${s.size}:${s.mtimeMs}:${s.ino}`;
  const known = shas.get(file);
  if (known?.stamp === stamp) return known.sha;
  const value = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  shas.set(file, { stamp, sha: value });
  return value;
}
function contents(dir) {
  const out = {};
  for (const f of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (f.isFile() && !f.name.startsWith(".") && f.name !== "sync.json" && !f.name.endsWith(".tmp")) out[f.name] = sha(path.join(dir, f.name));
  }
  return out;
}
const hashOf = (files) =>
  crypto.createHash("sha256").update(JSON.stringify(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1)))).digest("hex");

// Make `to` hold exactly `files` from `from`. The text goes last, so it never points at a missing image.
function copyDraft(from, to, files) {
  fs.mkdirSync(to, { recursive: true });
  const have = contents(to);
  const names = Object.keys(files).sort((a, b) => (a === "index.md") - (b === "index.md"));
  for (const name of names) {
    if (have[name] === files[name]) continue;
    const tmp = path.join(to, `.${name}.tmp`);
    fs.copyFileSync(path.join(from, name), tmp);
    fs.renameSync(tmp, path.join(to, name));
    const now = new Date();
    fs.utimesSync(path.join(to, name), now, now); // the editor watches this date
  }
  for (const name of Object.keys(have)) if (!(name in files)) fs.rmSync(path.join(to, name), { force: true });
}

// iCloud can list a file before its contents are on this Mac. Ask for it and come back later.
const asked = new Map();
function isHere(file) {
  let s;
  try { s = fs.statSync(file); } catch { return false; }
  if (s.size === 0 || s.blocks > 0) return true;
  if (Date.now() - (asked.get(file) || 0) > 60_000) {
    asked.set(file, Date.now());
    spawn("/bin/cat", [file], { stdio: "ignore" }).on("error", () => {}).unref();
  }
  return false;
}

// ── The iCloud folder ───────────────────────────────────────────────────────
const myFolder = () => path.join(ICLOUD, FOLDER, load().mac.folder);

function readCloud(status) {
  const versions = new Map(); // slug → [{ dir, files, hash, version, edited }]
  const removed = new Map(); // slug → versions that were published or trashed
  const gone = (slug, v) => removed.set(slug, [...(removed.get(slug) || []), v]);
  for (const [slug, r] of Object.entries(state.removed)) gone(slug, r.version);

  // Two Macs making the folder at the same moment can leave a "Paul Goode Drafts 2".
  const roots = fs.readdirSync(ICLOUD).filter((n) => n === FOLDER || (n.startsWith(`${FOLDER} `) && /^\d+$/.test(n.slice(FOLDER.length + 1))));
  for (const root of roots) {
    for (const mac of fs.readdirSync(path.join(ICLOUD, root), { withFileTypes: true })) {
      if (!mac.isDirectory()) continue;
      const base = path.join(ICLOUD, root, mac.name);
      const mine = mac.name === state.mac.folder;
      for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
        const at = path.join(base, entry.name);
        if (entry.name === "removed.json" && !mine) {
          if (!isHere(at)) { status.waiting++; continue; }
          try { for (const [slug, r] of Object.entries(JSON.parse(fs.readFileSync(at, "utf8")))) gone(slug, r.version); } catch { status.waiting++; }
        }
        if (!entry.isDirectory() || !SLUG.test(entry.name)) continue;
        if (mine && fs.existsSync(path.join(BLOG, entry.name))) continue;
        const v = readVersion(at);
        if (v) versions.set(entry.name, [...(versions.get(entry.name) || []), v]);
        else if (!mine) status.waiting++;
      }
    }
  }
  return { versions, removed };
}

// A version counts only once every file in it has arrived, whole.
function readVersion(dir) {
  try {
    const info = path.join(dir, "sync.json");
    if (!isHere(info)) return null;
    const m = JSON.parse(fs.readFileSync(info, "utf8"));
    const names = Object.keys(m.files);
    if (!names.includes("index.md") || names.some((n) => path.basename(n) !== n || n.startsWith("."))) return null;
    // Check them all, so every missing file is asked for at once.
    if (names.filter((n) => !isHere(path.join(dir, n))).length) return null;
    if (names.some((n) => sha(path.join(dir, n)) !== m.files[n])) return null;
    return { dir, files: m.files, hash: hashOf(m.files), version: m.version, edited: m.edited };
  } catch {
    return null;
  }
}

function sendUp(slug, post, files) {
  const stamp = JSON.stringify([post.hash, post.version]);
  const to = path.join(myFolder(), slug);
  if (post.sent === stamp && fs.existsSync(path.join(to, "sync.json"))) return;
  copyDraft(postDir(slug), to, files);
  writeJson(path.join(to, "sync.json"), { files, version: post.version, edited: post.edited });
  post.sent = stamp;
}

// ── Changing the drafts on this Mac ─────────────────────────────────────────
export const replaced = new Map(); // slug → when a newer version arrived
export const trashed = new Map(); // slug → where its folder went
let changes = 0;

function install(slug, v) {
  setPrivate(slug, true); // before any file exists, so Git never sees it
  copyDraft(v.dir, postDir(slug), v.files);
  state.posts[slug] = { hash: v.hash, version: v.version, edited: v.edited };
  replaced.set(slug, Date.now());
  changes++;
}

function toTrash(slug) {
  fs.mkdirSync(TRASH, { recursive: true });
  const to = path.join(TRASH, `${slug} (post draft ${Date.now()})`);
  fs.renameSync(postDir(slug), to);
  trashed.set(slug, to);
  changes++;
}

const copySlug = (slug, hash) => `${slug}-copy-${hash.slice(0, 4)}`;

// Both Macs work out the same name and text for the copy, so they end up with one, not two.
function keepCopy(slug, v) {
  const name = copySlug(slug, v.hash);
  if (fs.existsSync(path.join(BLOG, name))) return;
  setPrivate(name, true);
  copyDraft(v.dir, postDir(name), v.files);
  const p = readPost(name);
  writePost(name, { ...p.meta, title: `${p.meta.title} (other copy)` }, p.body, { draft: true });
  state.posts[name] = { hash: hashOf(contents(postDir(name))), version: v.version, edited: v.edited };
  changes++;
}

const dropMine = (slug) => fs.rmSync(path.join(myFolder(), slug), { recursive: true, force: true });

// The draft was published or trashed here, so the other Macs should let go of it too.
export function noteRemoved(slug) {
  load();
  const known = state.posts[slug]?.version || state.removed[slug]?.version || {};
  state.removed[slug] = { version: bump(known, state.mac.id), at: new Date().toISOString() };
  delete state.posts[slug];
  saveState();
}

// ── One pass ────────────────────────────────────────────────────────────────
let status = { on: false, waiting: 0, changes: 0 };
export const syncStatus = () => ({ ...status, changes });

export function sync({ recent = () => 0 } = {}) {
  load();
  const now = { on: false, waiting: 0 };
  try {
    if (!fs.existsSync(ICLOUD)) {
      status = { ...now, note: "iCloud Drive is off on this Mac, so drafts stay here." };
      return syncStatus();
    }
    fs.mkdirSync(myFolder(), { recursive: true });
    onePass(now, recent);
    status = { ...now, on: true };
  } catch (e) {
    const blocked = e.code === "EPERM" || e.code === "EACCES";
    status = {
      ...now,
      note: blocked
        ? "macOS is blocking the drafts folder. In System Settings > Privacy & Security > Files and Folders, let Terminal use iCloud Drive."
        : `Drafts aren't syncing: ${e.message}`,
    };
  } finally {
    saveState();
  }
  return syncStatus();
}

function onePass(now, recent) {
  const tracked = new Set(git("ls-files", "--", "src/content/blog").split("\n").map((f) => f.split("/")[3]).filter(Boolean));
  const { versions, removed } = readCloud(now);
  const isGone = (slug, v) => (removed.get(slug) || []).some((r) => includes(r, v));

  // Published without the app's button (by Claude, or pulled from GitHub): no longer a draft.
  for (const slug of Object.keys(state.posts)) {
    if (tracked.has(slug) && fs.existsSync(path.join(BLOG, slug, "index.md")) && !readPost(slug).draft && onGitHub(slug)) {
      noteRemoved(slug);
      setPrivate(slug, false);
    }
  }

  for (const d of fs.readdirSync(BLOG, { withFileTypes: true })) {
    const slug = d.name;
    if (!d.isDirectory() || !SLUG.test(slug) || tracked.has(slug)) continue;
    let post = null;
    try { post = readPost(slug); } catch {} // half-written by hand: leave it for now
    if (!post?.draft) continue;
    const quiet = Date.now() - recent(slug) > QUIET;
    const dir = postDir(slug);
    let files = contents(dir);
    let hash = hashOf(files);

    let mine = state.posts[slug];
    if (!mine) {
      mine = state.posts[slug] = { hash, version: bump(merge(...(removed.get(slug) || [])), state.mac.id), edited: Math.round(post.updated) };
    } else if (mine.hash !== hash) {
      Object.assign(mine, { hash, version: bump(mine.version, state.mac.id), edited: Date.now() });
    }
    delete state.removed[slug];

    if (isGone(slug, mine.version)) {
      if (!quiet) continue;
      toTrash(slug);
      setPrivate(slug, false);
      delete state.posts[slug];
      continue;
    }

    for (const v of versions.get(slug) || []) {
      mine = state.posts[slug];
      if (v.hash === mine.hash) {
        mine.version = merge(mine.version, v.version);
        mine.edited = Math.max(mine.edited, v.edited);
      } else if (includes(mine.version, v.version)) {
        continue; // theirs is older
      } else if (!quiet) {
        now.waiting++;
      } else if (includes(v.version, mine.version)) {
        install(slug, v);
      } else {
        const both = merge(mine.version, v.version);
        const theirsWins = v.edited > mine.edited || (v.edited === mine.edited && v.hash > mine.hash);
        if (theirsWins) {
          keepCopy(slug, { ...mine, dir, files: contents(dir) });
          install(slug, v);
        } else {
          keepCopy(slug, v);
        }
        state.posts[slug].version = both;
      }
    }
  }

  // Drafts started on another Mac, or missing from this one.
  for (const [slug, all] of versions) {
    if (fs.existsSync(path.join(BLOG, slug)) || tracked.has(slug)) continue;
    const live = all.filter((v) => !isGone(slug, v.version));
    const newest = live.find((v) => live.every((o) => !includes(o.version, v.version) || includes(v.version, o.version)));
    if (newest && !onGitHub(slug)) install(slug, newest);
  }

  for (const slug of Object.keys(state.posts)) {
    if (tracked.has(slug) || !fs.existsSync(path.join(BLOG, slug, "index.md"))) continue;
    const files = contents(postDir(slug));
    if (hashOf(files) === state.posts[slug].hash) sendUp(slug, state.posts[slug], files); // else edited just now: next pass
  }
  for (const slug of Object.keys(state.removed)) dropMine(slug);
  for (const entry of fs.readdirSync(myFolder(), { withFileTypes: true })) {
    if (entry.isDirectory() && SLUG.test(entry.name) && isGone(entry.name, state.posts[entry.name]?.version || {}) && !state.posts[entry.name]) dropMine(entry.name);
  }
  const list = JSON.stringify(state.removed);
  if (state.removedSent !== list) {
    writeJson(path.join(myFolder(), "removed.json"), state.removed);
    state.removedSent = list;
  }
}

function onGitHub(slug) {
  try { git("cat-file", "-e", `origin/main:src/content/blog/${slug}/index.md`); return true; } catch { return false; }
}

// ── Before a git pull ───────────────────────────────────────────────────────
// Git overwrites ignored files without asking, and drafts are ignored. So if a post
// is arriving from GitHub where this Mac still has a draft, move the draft aside.
export function makeWay() {
  load();
  const arriving = git("diff", "--name-only", "--diff-filter=A", "HEAD...origin/main", "--", "src/content/blog").split("\n");
  for (const slug of new Set(arriving.map((f) => f.split("/")[3]).filter(Boolean))) {
    if (!SLUG.test(slug) || !fs.existsSync(path.join(BLOG, slug, "index.md")) || git("ls-files", "--", `src/content/blog/${slug}`).trim()) continue;
    const files = contents(postDir(slug));
    const published = git("show", `origin/main:src/content/blog/${slug}/index.md`);
    const same = fs.readFileSync(path.join(postDir(slug), "index.md"), "utf8").replace(/^draft: true\n/m, "").trim() === published.trim();
    if (!same) {
      keepCopy(slug, { dir: postDir(slug), files, hash: hashOf(files), version: bump({}, state.mac.id), edited: Date.now() });
    }
    toTrash(slug);
    setPrivate(slug, false);
    noteRemoved(slug);
  }
  saveState();
}

// Posts.command runs this before it gets the latest from GitHub.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv[2] === "before-pull") {
  const running = await fetch(`http://localhost:${process.env.POSTS_PORT || 4300}/api/status`, { signal: AbortSignal.timeout(1500) }).then(() => true, () => false);
  if (!running) { // if it is, the app looks after this itself
    git("fetch", "--quiet", "origin", "main");
    sync();
    makeWay();
  }
}

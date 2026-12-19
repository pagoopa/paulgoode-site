// Shared helpers for the Posts app (tools/posts/server.mjs).
//
// A journal post is a folder: src/content/blog/<slug>/index.md, with its images
// beside it. A draft is the same folder with `draft: true` in its top block. The
// site shows drafts only when it runs on this computer (npm run dev).
//
// Drafts are kept off GitHub: the app lists each draft folder in .git/info/exclude,
// a private ignore list that never leaves this computer, so no `git add` picks them up.
// They reach Paul's other Macs through iCloud Drive instead (sync.mjs).

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const BLOG = path.join(ROOT, "src", "content", "blog");
export const IMAGE_EXT = /\.(jpe?g|png|gif|webp|avif|svg)$/i;
export const CATEGORIES = ["art", "design", "spirit", "life", "studio"];
export const TAG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const ALT_PLACEHOLDER = "Describe this image";
const EXCLUDE = path.join(ROOT, ".git", "info", "exclude");

// ── Front matter ────────────────────────────────────────────────────────────
function split(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  return m ? { yaml: m[1], body: text.slice(m[0].length) } : { yaml: "", body: text };
}

const toDateString = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? "" : String(v));

export function readPost(slug) {
  const file = path.join(postDir(slug), "index.md");
  if (!fs.existsSync(file)) return null;
  const { yaml, body } = split(fs.readFileSync(file, "utf8"));
  const data = YAML.parse(yaml) || {};
  const dir = postDir(slug);
  return {
    slug,
    draft: data.draft === true,
    meta: {
      title: data.title ?? "",
      description: data.description ?? "",
      pubDate: toDateString(data.pubDate),
      category: data.category ?? "",
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      thumbnail: data.thumbnail ? String(data.thumbnail).replace(/^\.\//, "") : "",
    },
    body: body.replace(/^\n+/, ""),
    images: fs.readdirSync(dir).filter((f) => IMAGE_EXT.test(f)).sort(naturalSort),
    updated: fs.statSync(file).mtimeMs,
  };
}

const naturalSort = (a, b) => a.localeCompare(b, undefined, { numeric: true });

// Writes the fields the app edits and keeps anything else in the top block as it was.
export function writePost(slug, meta, body, { draft } = {}) {
  const file = path.join(postDir(slug), "index.md");
  const old = fs.existsSync(file) ? split(fs.readFileSync(file, "utf8")).yaml : "";
  const doc = YAML.parseDocument(old);
  if (!doc.contents) doc.contents = new YAML.YAMLMap();
  const set = (key, value, keep = false) => {
    if (value === "" || value == null || (Array.isArray(value) && !value.length && !keep)) doc.delete(key);
    else doc.set(key, value);
  };
  const title = String(meta.title ?? "").trim();
  doc.set("title", doc.createNode(title, { flow: true }));
  const t = doc.get("title", true);
  if (t) t.type = "QUOTE_DOUBLE";
  set("description", String(meta.description ?? "").trim());
  set("pubDate", String(meta.pubDate ?? "").trim());
  const thumb = String(meta.thumbnail ?? "").trim();
  set("thumbnail", thumb ? `./${thumb.replace(/^\.\//, "")}` : "");
  set("category", String(meta.category ?? "").trim());
  const tags = (Array.isArray(meta.tags) ? meta.tags : String(meta.tags ?? "").split(","))
    .map((x) => String(x).trim())
    .filter(Boolean);
  doc.set("tags", doc.createNode(tags, { flow: true }));
  if (draft === true) doc.set("draft", true);
  else if (draft === false) doc.delete("draft");
  // A stable order, matching the existing posts.
  const order = ["title", "description", "pubDate", "updatedDate", "thumbnail", "category", "tags", "draft"];
  doc.contents.items.sort((a, b) => {
    const ia = order.indexOf(String(a.key)), ib = order.indexOf(String(b.key));
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const yaml = doc.toString({ lineWidth: 0, flowCollectionPadding: false }).trimEnd();
  fs.writeFileSync(file, `---\n${yaml}\n---\n\n${String(body ?? "").replace(/\r\n/g, "\n").trim()}\n`);
}

// ── Posts ───────────────────────────────────────────────────────────────────
export function postDir(slug) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug || "")) throw new Error("Bad post address");
  return path.join(BLOG, slug);
}

export function listPosts() {
  return fs
    .readdirSync(BLOG, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(BLOG, d.name, "index.md")))
    .map((d) => readPost(d.name))
    .filter(Boolean)
    .sort((a, b) => b.meta.pubDate.localeCompare(a.meta.pubDate) || b.updated - a.updated);
}

export function slugify(title) {
  return (
    String(title)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/, "") || "untitled"
  );
}

export function uniqueSlug(title) {
  const base = slugify(title);
  let slug = base;
  for (let n = 2; fs.existsSync(path.join(BLOG, slug)); n++) slug = `${base}-${n}`;
  return slug;
}

export const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

// What would stop the site building, or look wrong once live.
export function problems(post) {
  const out = [];
  const { meta, body, images } = post;
  if (!meta.title.trim()) out.push("Give the post a title.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.pubDate)) out.push("Set the post's date.");
  if (!CATEGORIES.includes(meta.category)) out.push("Pick a category.");
  if (meta.tags.length > 5) out.push("Use five tags at most.");
  const bad = meta.tags.filter((t) => !TAG_RE.test(t));
  if (bad.length) out.push(`These tags need to be lowercase words joined by hyphens: ${bad.join(", ")}`);
  if (meta.thumbnail && !images.includes(meta.thumbnail)) out.push(`The card image ${meta.thumbnail} is missing from the post's folder.`);
  for (const [, alt, src] of body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)) {
    const file = src.replace(/^\.\//, "");
    if (!/^https?:/.test(src) && !images.includes(decodeURIComponent(file))) out.push(`The text uses an image that isn't in the folder: ${file}`);
    if (!alt.trim() || alt.trim() === ALT_PLACEHOLDER) out.push(`Describe ${file} for people who can't see it (the words in [ ] before it).`);
  }
  return [...new Set(out)];
}

// ── Keeping drafts off GitHub ───────────────────────────────────────────────
const excludeLine = (slug) => `/src/content/blog/${slug}/`;
const MARK = "# Posts app: drafts, kept off GitHub";

function readExclude() {
  return fs.existsSync(EXCLUDE) ? fs.readFileSync(EXCLUDE, "utf8").split("\n") : [];
}

export function setPrivate(slug, isPrivate) {
  if (!fs.existsSync(path.dirname(EXCLUDE))) return;
  let lines = readExclude().filter((l) => l !== excludeLine(slug));
  if (isPrivate) {
    if (!lines.some((l) => l.startsWith("# Posts app: drafts"))) lines.push(MARK);
    lines.push(excludeLine(slug));
  }
  fs.writeFileSync(EXCLUDE, lines.join("\n").replace(/\n*$/, "\n"));
}

export function isTracked(slug) {
  try {
    return execFileSync("git", ["ls-files", "--", `src/content/blog/${slug}`], { cwd: ROOT }).toString().trim() !== "";
  } catch {
    return false;
  }
}

// Any draft that isn't on GitHub yet gets listed as private (drafts Claude made, say).
export function protectDrafts() {
  for (const p of listPosts()) if (p.draft && !isTracked(p.slug)) setPrivate(p.slug, true);
}

// Posts app: the editor. Talks to tools/posts/server.mjs.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ALT = "Describe this image";

const F = {
  title: $("f-title"), date: $("f-date"), category: $("f-category"),
  tags: $("f-tags"), description: $("f-description"), body: $("f-body"),
};
let current = null; // the open post, as the server last returned it
let dirty = false;
let saveTimer = null;
let saving = null;
let siteReady = false;

// ── Server calls ───────────────────────────────────────────────────────────
async function call(method, url, body, raw = false) {
  const res = await fetch(url, {
    method,
    headers: raw ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Something went wrong (${res.status})`);
  return data;
}
const postUrl = (slug, action = "") => `/api/posts/${slug}${action ? "/" + action : ""}`;

let toastTimer;
function toast(msg, kind = "", ms = 4000) {
  const t = $("toast");
  t.textContent = msg;
  t.className = `toast ${kind}`;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

const fmtDate = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d || "")
    ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
const ago = (ms) => {
  const s = (Date.now() - ms) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
const todayStr = () => new Date().toLocaleDateString("en-CA");

// ── Sidebar ────────────────────────────────────────────────────────────────
async function loadList() {
  const all = await call("GET", "/api/posts");
  const drafts = all.filter((p) => p.draft).sort((a, b) => b.updated - a.updated);
  const posts = all.filter((p) => !p.draft);
  const item = (p, sub) => `
    <li><button data-slug="${p.slug}" class="${current && current.slug === p.slug ? "active" : ""}">
      <span class="t">${esc(p.title || "Untitled")}</span><span class="d">${esc(sub)}</span>
    </button></li>`;
  $("drafts-list").innerHTML = drafts.length ? drafts.map((p) => item(p, `Edited ${ago(p.updated)}`)).join("") : `<li class="none">No drafts</li>`;
  $("posts-list").innerHTML = posts.length ? posts.map((p) => item(p, fmtDate(p.date))).join("") : `<li class="none">Nothing published yet</li>`;
  $("drafts-count").textContent = drafts.length || "";
  $("posts-count").textContent = posts.length || "";
}

document.querySelector(".sidebar").addEventListener("click", (e) => {
  const b = e.target.closest(".post-list button");
  if (b) openPost(b.dataset.slug);
});

let draftChanges = null; // how many times drafts have arrived from another Mac
function draftsNote(d) {
  if (!d) return "";
  if (!d.on) return `<span class="note">${esc(d.note || "")}</span>`;
  return `<span class="note">${d.waiting ? "Getting drafts from iCloud…" : "Drafts are shared with your other Mac through iCloud Drive."}</span>`;
}

async function loadStatus() {
  const s = await call("GET", "/api/status").catch(() => null);
  const el = $("sync");
  if (s?.drafts) {
    if (draftChanges !== null && s.drafts.changes !== draftChanges) showArrivals();
    draftChanges = s.drafts.changes;
  }
  if (!s) return (el.innerHTML = `<span class="dot warn"></span>The Posts app has stopped. Double-click Posts.command to start it again.`);
  $("view-site").href = s.site + "/";
  const wasReady = siteReady;
  siteReady = s.siteState === "ready";
  if (siteReady && !wasReady && current) showPreview();
  if (!siteReady) {
    $("preview-wait").textContent = s.siteState === "stopped"
      ? "The preview stopped. Close this window, then double-click Posts.command to start again."
      : "Starting the preview… (this takes a few seconds)";
  }
  if (s.error) return (el.innerHTML = `<span class="dot warn"></span>Can't read the site folder's Git status.<span class="note">${esc(s.error)}</span>`);
  if (s.branch !== "main") {
    el.innerHTML = `<span class="dot warn"></span>Publishing is paused<span class="note">The site folder is on the branch “${esc(s.branch)}”, not main. Ask Claude to switch it back.</span>`;
    return;
  }
  if (s.ahead) {
    el.innerHTML = `<span class="dot warn"></span>${s.ahead} change${s.ahead > 1 ? "s" : ""} not sent to GitHub yet
      <button class="btn small" id="push-now">Send now</button>`;
    $("push-now").onclick = async (e) => {
      e.target.disabled = true;
      e.target.textContent = "Sending…";
      const r = await call("POST", "/api/push").catch((err) => ({ note: err.message }));
      toast(r.pushed ? "Sent. paulgoode.com updates in a minute or two." : r.note, r.pushed ? "ok" : "err", 8000);
      loadStatus();
    };
    return;
  }
  el.innerHTML = `<span class="dot ok"></span>Connected to paulgoode.com<span class="note">Published posts go live a minute or two after you publish.</span>${draftsNote(s.drafts)}`;
}

// ── Opening and saving ─────────────────────────────────────────────────────
async function openPost(slug) {
  await flush();
  current = await call("GET", postUrl(slug));
  const m = current.meta;
  F.title.value = m.title;
  F.date.value = m.pubDate;
  F.category.value = m.category;
  F.tags.value = m.tags.join(", ");
  F.description.value = m.description;
  F.body.value = current.body;
  dirty = false;
  $("empty").hidden = true;
  $("editor").hidden = false;
  $("saved").textContent = "";
  renderState();
  renderImages();
  showPreview();
  history.replaceState(null, "", `#${slug}`);
  loadList();
}

function showPreview() {
  $("open-preview").href = current.siteUrl;
  $("preview-wait").hidden = siteReady;
  const f = $("preview");
  f.style.visibility = siteReady ? "visible" : "hidden";
  if (siteReady && !f.src.startsWith(current.siteUrl)) f.src = current.siteUrl;
}

function renderState() {
  const live = !current.draft;
  const badge = $("badge");
  badge.textContent = current.draft ? "Draft" : current.pending ? "Published · edits not live" : "Published";
  badge.className = `badge ${live ? (current.pending ? "pending" : "live") : ""}`;
  $("publish").textContent = live ? "Update live site" : "Publish";
  $("publish").disabled = live && !current.pending;
  $("unpublish").hidden = !live;
  $("trash").hidden = live;
  const p = current.problems || [];
  $("problems").hidden = !p.length;
  $("problems").innerHTML = p.length
    ? `${live ? "Fix before updating" : "Before this can be published"}:<ul>${p.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
    : "";
}

const parseTags = (v) => v.split(",").map((t) => t.trim()).filter(Boolean);
function formMeta() {
  return {
    title: F.title.value, pubDate: F.date.value, category: F.category.value,
    tags: parseTags(F.tags.value), description: F.description.value, thumbnail: current.meta.thumbnail,
  };
}

F.tags.addEventListener("input", () => {
  if (parseTags(F.tags.value).length > 5) toast("Five tags at most. Only the first five are kept.", "err");
});

function changed() {
  dirty = true;
  $("saved").textContent = "Editing…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 800);
}
Object.values(F).forEach((el) => el.addEventListener("input", changed));
F.category.addEventListener("change", changed);

// Tags must be lowercase words joined by hyphens: tidy them when you leave the field.
F.tags.addEventListener("blur", () => {
  const tidy = parseTags(F.tags.value)
    .map((t) => t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))
    .filter(Boolean)
    .join(", ");
  if (tidy !== F.tags.value) { F.tags.value = tidy; changed(); }
});

$("date-today").onclick = () => { F.date.value = todayStr(); changed(); };

async function save() {
  clearTimeout(saveTimer);
  if (!current || !dirty) return saving;
  dirty = false;
  const slug = current.slug;
  saving = call("PUT", postUrl(slug), { meta: formMeta(), body: F.body.value, updated: current.updated })
    .then(async (p) => {
      if (p.copied) {
        if (current?.slug === slug) {
          const body = F.body.value;
          current = p;
          dirty = false;
          await openPost(p.slug);
          if (body !== p.body) { F.body.value = body; changed(); } // typed since
        }
        toast("This draft also changed on your other Mac. Both versions are in your drafts; you're in your own copy.", "", 12000);
        return;
      }
      if (current && current.slug === p.slug) {
        current = { ...p, meta: { ...p.meta } };
        $("saved").textContent = current.draft ? "Saved" : "Saved here — press Update live site to publish the change";
        renderState();
      }
      loadList();
    })
    .catch((e) => {
      dirty = true;
      toast(`Couldn't save: ${e.message}`, "err", 6000);
    });
  return saving;
}
const flush = async () => { if (dirty) await save(); else if (saving) await saving; };

window.addEventListener("beforeunload", () => {
  if (dirty && current) {
    fetch(postUrl(current.slug), {
      method: "PUT", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meta: formMeta(), body: F.body.value, updated: current.updated }),
    });
  }
});

// ── New / publish / unpublish / trash ──────────────────────────────────────
$("new-post").onclick = () => {
  $("new-title").value = "";
  $("new-category").value = "";
  $("new-dialog").showModal();
};
$("new-dialog").addEventListener("close", async () => {
  if ($("new-dialog").returnValue !== "create") return;
  await flush();
  try {
    const p = await call("POST", "/api/posts", { title: $("new-title").value.trim() || "Untitled post", category: $("new-category").value });
    await openPost(p.slug);
    F.body.focus();
  } catch (e) {
    toast(e.message, "err");
  }
});

$("publish").onclick = async () => {
  await flush();
  const live = !current.draft;
  if (current.problems?.length) return toast(`Before ${live ? "updating" : "publishing"}:\n• ${current.problems.join("\n• ")}`, "err", 8000);
  const date = F.date.value;
  const notToday = !live && date !== todayStr()
    ? `\n\nIt's dated ${fmtDate(date)}, not today. Press Cancel and use the Today button if it should be today's post.`
    : "";
  const q = live
    ? `Update “${F.title.value}” on paulgoode.com with your changes?`
    : `Publish “${F.title.value}” to paulgoode.com?\n\nIt will be on your journal and visible to everyone.${notToday}`;
  if (!confirm(q)) return;
  const b = $("publish");
  b.disabled = true;
  b.textContent = live ? "Updating…" : "Publishing…";
  try {
    const r = await call("POST", postUrl(current.slug, "publish"));
    toast(r.pushed ? `${live ? "Updated" : "Published"}. paulgoode.com updates in a minute or two.` : r.note, r.pushed ? "ok" : "err", 9000);
    await openPost(r.post.slug);
  } catch (e) {
    toast(e.message, "err", 9000);
  } finally {
    b.disabled = false;
    renderState();
    loadStatus();
  }
};

$("more").onclick = (e) => { e.stopPropagation(); $("more-items").hidden = !$("more-items").hidden; };
document.addEventListener("click", () => ($("more-items").hidden = true));

$("unpublish").onclick = async () => {
  await flush();
  if (!confirm(`Take “${F.title.value}” off paulgoode.com?\n\nIt goes back to your drafts; nothing is lost.`)) return;
  try {
    const r = await call("POST", postUrl(current.slug, "unpublish"));
    toast(r.pushed ? "Unpublished. It's back in your drafts." : r.note, r.pushed ? "ok" : "err", 8000);
    await openPost(r.post.slug);
  } catch (e) {
    toast(e.message, "err", 8000);
  }
  loadStatus();
};

$("trash").onclick = async () => {
  await flush();
  if (!confirm(`Move the draft “${F.title.value}” and its images to the Trash?\n\nIt leaves your other Mac too. You can get it back from the Trash in Finder until you empty it.`)) return;
  await call("POST", postUrl(current.slug, "trash"));
  current = null;
  $("editor").hidden = true;
  $("empty").hidden = false;
  history.replaceState(null, "", "#");
  toast("Moved to the Trash.");
  loadList();
};

$("reveal").onclick = () => call("POST", postUrl(current.slug, "reveal"));

$("toggle-preview").onclick = () => {
  const p = $("preview-pane");
  p.hidden = !p.hidden;
  $("toggle-preview").textContent = p.hidden ? "Show preview" : "Hide preview";
};

// ── Images ─────────────────────────────────────────────────────────────────
function renderImages(uploading = []) {
  const base = `/images/${current.slug}/`;
  $("image-grid").innerHTML =
    current.images
      .map((name) => {
        const isCard = current.meta.thumbnail === name;
        return `<div class="img-card ${isCard ? "cover" : ""}" data-name="${esc(name)}">
          ${isCard ? `<span class="cover-tag">Card</span>` : ""}
          <img src="${base}${encodeURIComponent(name)}?v=${current.updated}" alt="" loading="lazy" />
          <div class="name" title="${esc(name)}">${esc(name)}</div>
          <div class="acts">
            ${isCard ? "" : `<button data-act="insert" title="Put this image in the text where the cursor is">Insert</button>
            <button data-act="card" title="Make the journal card picture from this image">Card</button>`}
            <button data-act="delete" class="del" title="Remove this image">✕</button>
          </div>
        </div>`;
      })
      .join("") + uploading.map((n) => `<div class="img-card uploading"><img alt="" /><div class="name">${esc(n)}</div><div class="acts"></div></div>`).join("");
}

$("image-grid").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const name = b.closest(".img-card").dataset.name;
  if (b.dataset.act === "insert") insertImages([name]);
  if (b.dataset.act === "card") {
    await flush();
    b.textContent = "…";
    try {
      current = await call("POST", postUrl(current.slug, "card"), { name });
      renderImages();
      renderState();
      toast("Card picture made from that image (cropped to 16:10).", "ok");
    } catch (err) {
      toast(err.message, "err");
    }
  }
  if (b.dataset.act === "delete") {
    const used = F.body.value.includes(`(./${name})`) || F.body.value.includes(`(${name})`);
    if (!confirm(`Remove ${name} from this post?${used ? "\n\nIt's used in the text. Take it out of the text too, or the site won't build." : ""}`)) return;
    await flush();
    const r = await call("DELETE", `${postUrl(current.slug, "images")}?name=${encodeURIComponent(name)}`);
    current.images = r.images;
    if (current.meta.thumbnail === name) current.meta.thumbnail = "";
    dirty = true;
    await save();
    renderImages();
  }
});

let lastCaret = null;
F.body.addEventListener("blur", () => (lastCaret = [F.body.selectionStart, F.body.selectionEnd]));

function focusBody() {
  if (document.activeElement === F.body) return;
  F.body.focus();
  if (lastCaret) F.body.setSelectionRange(...lastCaret);
}

function insertAtCaret(text) {
  focusBody();
  // execCommand keeps ⌘Z working; fall back if it isn't supported.
  if (!document.execCommand("insertText", false, text)) F.body.setRangeText(text, F.body.selectionStart, F.body.selectionEnd, "end");
  changed();
}

function insertImages(names) {
  focusBody();
  const start = F.body.selectionStart;
  const before = F.body.value.slice(0, start);
  const lead = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
  insertAtCaret(lead + names.map((n) => `![${ALT}](./${n})`).join("\n\n") + "\n\n");
  // Select the first description so typing replaces it.
  const at = F.body.value.indexOf(`![${ALT}]`, start);
  if (at >= 0) F.body.setSelectionRange(at + 2, at + 2 + ALT.length);
}

async function upload(files, { insert = false } = {}) {
  files = [...files].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
  if (!files.length || !current) return;
  await flush();
  const target = current.slug;
  let pending = files.map((f) => f.name);
  renderImages(pending);
  const added = [];
  for (const f of files) {
    try {
      const name = f.name && f.name !== "image.png" ? f.name : `pasted-${Date.now()}.png`;
      const r = await call("POST", `${postUrl(target, "images")}?name=${encodeURIComponent(name)}`, f, true);
      added.push(r.name);
      if (current?.slug === target) current.images = r.images;
    } catch (e) {
      toast(`${f.name}: ${e.message}`, "err", 6000);
    }
    pending = pending.slice(1);
    if (current?.slug === target) renderImages(pending);
  }
  if (current?.slug !== target || !added.length) return;
  if (insert) insertImages(added);
  toast(`Added ${added.length} image${added.length > 1 ? "s" : ""}.${insert ? " Type what the picture shows in the highlighted words." : " Use Insert to put them in the text."}`, "ok", 6000);
}

$("file-input").onchange = (e) => { upload(e.target.files, { insert: true }); e.target.value = ""; };

// Drag photos in from Finder or Photos
let dragDepth = 0;
const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
$("workspace").addEventListener("dragenter", (e) => {
  if (!hasFiles(e) || !current) return;
  dragDepth++;
  $("drop-overlay").hidden = false;
});
$("workspace").addEventListener("dragleave", () => { if (--dragDepth <= 0) { dragDepth = 0; $("drop-overlay").hidden = true; } });
$("workspace").addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
$("workspace").addEventListener("drop", (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  dragDepth = 0;
  $("drop-overlay").hidden = true;
  const onBody = e.target === F.body;
  if (onBody && document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(e.clientX, e.clientY);
    if (pos && pos.offsetNode === F.body) F.body.setSelectionRange(pos.offset, pos.offset);
  }
  upload(e.dataTransfer.files, { insert: onBody });
});

F.body.addEventListener("paste", (e) => {
  const files = [...(e.clipboardData?.files || [])];
  if (files.length) { e.preventDefault(); upload(files, { insert: true }); }
});

// ── Formatting buttons ─────────────────────────────────────────────────────
function wrap(left, right = left, placeholder = "text") {
  focusBody();
  const { selectionStart: s, selectionEnd: e, value } = F.body;
  const sel = value.slice(s, e) || placeholder;
  insertAtCaret(left + sel + right);
  F.body.setSelectionRange(s + left.length, s + left.length + sel.length);
}
function linePrefix(prefix) {
  focusBody();
  const { selectionStart: s, value } = F.body;
  const lineStart = value.lastIndexOf("\n", s - 1) + 1;
  F.body.setSelectionRange(lineStart, lineStart);
  insertAtCaret(prefix);
}

function videoEmbed(url) {
  let m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([\w-]{6,})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return `https://player.vimeo.com/video/${m[1]}`;
  return null;
}

const actions = {
  bold: () => wrap("**"),
  italic: () => wrap("*"),
  h2: () => linePrefix("## "),
  quote: () => linePrefix("> "),
  list: () => linePrefix("- "),
  link: () => {
    const url = prompt("Link address (https://…)");
    if (url) wrap("[", `](${url.trim()})`, "link text");
  },
  image: () => $("file-input").click(),
  gallery: () => {
    focusBody();
    const { selectionStart: s, selectionEnd: e, value } = F.body;
    const sel = value.slice(s, e).trim();
    if (!sel.includes("![")) return toast("Select two or more images in the text first, then press Gallery.", "", 5000);
    insertAtCaret(`<div class="gallery">\n\n${sel}\n\n</div>`);
  },
  video: () => {
    const url = prompt("Paste a YouTube or Vimeo link");
    if (!url) return;
    const src = videoEmbed(url.trim());
    if (!src) return toast("That doesn't look like a YouTube or Vimeo link.", "err");
    const title = (prompt("A short title for the video (read out by screen readers)", F.title.value) || "Video").replace(/"/g, "&quot;");
    insertAtCaret(`\n\n<div class="video-embed"><iframe src="${src}" title="${title}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>\n\n`);
  },
  help: () => ($("md-help").hidden = !$("md-help").hidden),
};
document.querySelector(".body-tools").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-md]");
  if (b) actions[b.dataset.md]();
});

document.addEventListener("keydown", (e) => {
  if (!(e.metaKey || e.ctrlKey) || !current) return;
  const k = e.key.toLowerCase();
  if (k === "s") { e.preventDefault(); dirty = true; save(); }
  if (document.activeElement !== F.body) return;
  if (k === "b") { e.preventDefault(); actions.bold(); }
  if (k === "i") { e.preventDefault(); actions.italic(); }
  if (k === "k") { e.preventDefault(); actions.link(); }
});

// ── Start ──────────────────────────────────────────────────────────────────
(async () => {
  await loadList();
  await loadStatus();
  const slug = location.hash.slice(1);
  if (/^[a-z0-9-]+$/.test(slug)) openPost(slug).catch(() => history.replaceState(null, "", "#"));
  // Until the preview is up, check every two seconds.
  const wait = setInterval(() => (siteReady ? clearInterval(wait) : loadStatus()), 2000);
  setInterval(loadStatus, 5000); // drafts arriving from the other Mac
})();

async function showArrivals() {
  loadList();
  if (!current || dirty) return;
  if (saving) await saving;
  const slug = current.slug;
  const res = await fetch(postUrl(slug)).catch(() => null);
  if (!res || dirty || current?.slug !== slug) return;
  if (res.status === 404) {
    current = null;
    $("editor").hidden = true;
    $("empty").hidden = false;
    history.replaceState(null, "", "#");
    return toast("This draft was published or trashed on your other Mac.", "", 8000);
  }
  if (res.ok && (await res.json()).updated !== current.updated && !dirty) {
    await openPost(slug);
    toast("Showing the latest version from your other Mac.");
  }
}

// If the open post was changed outside the app (by Claude, say) and you have
// no unsaved edits, show the new version.
window.addEventListener("focus", async () => {
  loadList();
  loadStatus();
  if (!current || dirty) return;
  if (saving) await saving;
  const fresh = await call("GET", postUrl(current.slug)).catch(() => null);
  if (fresh && fresh.updated !== current.updated && !dirty) {
    openPost(fresh.slug);
    toast("This post was changed outside the app. Showing the latest version.");
  }
});

// Two pretend Macs, each with its own clone of a small repo, sharing one pretend iCloud folder.
//   npm run test:posts
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../..");

function setup(t) {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), "posts-sync-"));
  t.after(() => fs.rmSync(top, { recursive: true, force: true }));
  const icloud = path.join(top, "icloud");
  fs.mkdirSync(icloud);
  const git = (cwd, ...a) => execFileSync("git", ["-c", "user.name=T", "-c", "user.email=t@example.test", ...a], { cwd, stdio: "pipe" }).toString();
  const seed = path.join(top, "seed");
  fs.mkdirSync(path.join(seed, "tools/posts"), { recursive: true });
  fs.mkdirSync(path.join(seed, "src/content/blog/live"), { recursive: true });
  for (const f of ["lib.mjs", "sync.mjs"]) fs.copyFileSync(path.join(HERE, f), path.join(seed, "tools/posts", f));
  fs.writeFileSync(path.join(seed, ".gitignore"), "node_modules\n");
  fs.writeFileSync(path.join(seed, "src/content/blog/live/index.md"), `---\ntitle: "Live"\n---\n\nHi\n`);
  git(seed, "init", "-q", "-b", "main");
  git(seed, "add", "-A");
  git(seed, "commit", "-qm", "seed");
  execFileSync("git", ["clone", "-q", "--bare", seed, path.join(top, "hub")]);

  const mac = (name) => {
    const root = path.join(top, name);
    execFileSync("git", ["clone", "-q", path.join(top, "hub"), root]);
    fs.symlinkSync(path.join(REPO, "node_modules"), path.join(root, "node_modules"));
    const env = { ...process.env, POSTS_ICLOUD_DIR: icloud, POSTS_TRASH_DIR: path.join(top, `${name}-trash`), POSTS_PORT: "1" };
    const node = (code) =>
      JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", `import * as S from "${root}/tools/posts/sync.mjs"; ${code}`], { cwd: root, env, stdio: ["ignore", "pipe", "inherit"] }).toString());
    const dir = (slug) => path.join(root, "src/content/blog", slug);
    return {
      root, dir,
      git: (...a) => git(root, ...a),
      sync: () => node(`console.log(JSON.stringify(S.sync()))`),
      syncWhileTyping: () => node(`console.log(JSON.stringify(S.sync({ recent: () => Date.now() })))`),
      beforePull: () => execFileSync(process.execPath, ["tools/posts/sync.mjs", "before-pull"], { cwd: root, env }),
      write: (slug, body, images = {}) => {
        fs.mkdirSync(dir(slug), { recursive: true });
        fs.writeFileSync(path.join(dir(slug), "index.md"), `---\ntitle: "${slug}"\ndraft: true\n---\n\n${body}\n`);
        for (const [n, v] of Object.entries(images)) fs.writeFileSync(path.join(dir(slug), n), v);
      },
      read: (slug) => fs.readFileSync(path.join(dir(slug), "index.md"), "utf8"),
      has: (slug) => fs.existsSync(path.join(dir(slug), "index.md")),
      files: (slug) => fs.readdirSync(dir(slug)).sort(),
      drafts: () => fs.readdirSync(path.join(root, "src/content/blog")).filter((s) => s !== "live").sort(),
      trash: (slug) => node(`S.sync(); (await import("node:fs")).rmSync(${JSON.stringify(dir(slug))}, { recursive: true }); S.noteRemoved("${slug}"); console.log(JSON.stringify(S.sync()))`),
      inTrash: () => (fs.existsSync(env.POSTS_TRASH_DIR) ? fs.readdirSync(env.POSTS_TRASH_DIR) : []),
      cloud: () => {
        const base = path.join(icloud, "Paul Goode Drafts");
        const id = JSON.parse(fs.readFileSync(path.join(root, ".git/posts-sync.json"), "utf8")).mac.folder;
        return path.join(base, id);
      },
    };
  };
  return { a: mac("a"), b: mac("b"), top };
}

test("a draft and its images arrive, and edits go both ways", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one", { "pic.jpg": "PIC", "old.jpg": "OLD" });
  assert.equal(a.sync().on, true);
  b.sync();
  assert.match(b.read("orb"), /one/);
  assert.deepEqual(b.files("orb"), ["index.md", "old.jpg", "pic.jpg"]);
  assert.equal(b.git("status", "--porcelain"), "", "Git must not see the draft");

  b.write("orb", "two");
  fs.rmSync(path.join(b.dir("orb"), "old.jpg"));
  b.sync(); a.sync();
  assert.match(a.read("orb"), /two/);
  assert.deepEqual(a.files("orb"), ["index.md", "pic.jpg"]);

  // Going back to earlier words is still an edit.
  a.write("orb", "one"); a.sync(); b.sync();
  assert.match(b.read("orb"), /one/);
  assert.deepEqual([a.drafts(), b.drafts()], [["orb"], ["orb"]]);
});

test("nothing is replaced while you type", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one"); a.sync(); b.sync();
  b.write("orb", "two"); b.sync();
  a.syncWhileTyping();
  assert.match(a.read("orb"), /one/);
  a.sync();
  assert.match(a.read("orb"), /two/);
});

for (const order of ["one after the other", "both at once"]) {
  test(`edits on both Macs keep both versions (${order})`, (t) => {
    const { a, b, top } = setup(t);
    a.write("orb", "start"); a.sync(); b.sync();
    a.write("orb", "from A"); b.write("orb", "from B");
    if (order === "both at once") {
      // Each Mac saves before it has seen the other's edit, then both see it together.
      const ic = path.join(top, "icloud"), hold = path.join(top, "hold");
      const bCloud = b.cloud();
      fs.cpSync(bCloud, hold, { recursive: true });
      b.sync(); // sends B
      const bNew = path.join(top, "bnew");
      fs.renameSync(bCloud, bNew); fs.renameSync(hold, bCloud);
      a.sync(); // A still sees B's old version
      fs.rmSync(bCloud, { recursive: true }); fs.renameSync(bNew, bCloud);
      const snap = path.join(top, "snap");
      fs.cpSync(ic, snap, { recursive: true, preserveTimestamps: true });
      a.sync(); // A settles it
      const aDone = path.join(top, "adone"); fs.cpSync(a.cloud(), aDone, { recursive: true });
      const aCloud = a.cloud();
      fs.rmSync(ic, { recursive: true }); fs.renameSync(snap, ic);
      b.sync(); // B settles it without seeing that A has
      fs.rmSync(aCloud, { recursive: true }); fs.renameSync(aDone, aCloud);
    }
    for (let i = 0; i < 3; i++) { a.sync(); b.sync(); }
    assert.equal(a.drafts().length, 2);
    assert.deepEqual(a.drafts(), b.drafts());
    for (const s of a.drafts()) assert.equal(a.read(s), b.read(s));
    const all = a.drafts().map(a.read).join();
    assert.match(all, /from A/); assert.match(all, /from B/); assert.match(all, /other copy/);
  });
}

test("the same title started on both Macs keeps both", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "A's"); b.write("orb", "B's");
  for (let i = 0; i < 3; i++) { a.sync(); b.sync(); }
  assert.equal(a.drafts().length, 2);
  assert.deepEqual(a.drafts(), b.drafts());
});

test("trashing a draft moves it to the other Mac's Trash, and the name can be used again", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one"); a.sync(); b.sync();
  a.trash("orb"); b.sync(); a.sync();
  assert.deepEqual([a.drafts(), b.drafts()], [[], []]);
  assert.equal(b.inTrash().length, 1);
  a.write("orb", "one"); a.sync(); b.sync(); a.sync();
  assert.deepEqual([a.drafts(), b.drafts()], [["orb"], ["orb"]]);
});

test("a draft trashed on one Mac but edited on the other is kept", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one"); a.sync(); b.sync();
  b.write("orb", "more"); a.trash("orb");
  b.sync(); a.sync(); b.sync();
  assert.match(a.read("orb"), /more/); assert.match(b.read("orb"), /more/);
});

function publish(m, slug) {
  fs.writeFileSync(path.join(m.dir(slug), "index.md"), m.read(slug).replace("draft: true\n", ""));
  m.git("add", "-f", `src/content/blog/${slug}`); m.git("commit", "-qm", "publish"); m.git("push", "-q", "origin", "main");
  m.sync();
}

test("publishing clears the draft, and the published post arrives from GitHub", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one"); a.sync(); b.sync();
  publish(a, "orb");
  b.beforePull(); b.git("pull", "-q", "--rebase", "origin", "main"); b.sync(); a.sync();
  assert.doesNotMatch(b.read("orb"), /draft: true/);
  assert.deepEqual(b.drafts(), ["orb"]);
  assert.equal(b.git("status", "--porcelain"), "");
});

test("a pull never overwrites a draft edited here after it was published there", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one"); a.sync(); b.sync();
  publish(a, "orb");
  b.write("orb", "unsent edit");
  b.beforePull(); b.git("pull", "-q", "--rebase", "origin", "main"); b.sync();
  assert.match(b.read("orb"), /one/);
  const copy = b.drafts().find((s) => s !== "orb");
  assert.match(b.read(copy), /unsent edit/);
  assert.match(b.read(copy), /draft: true/);
});

test("unpublishing sends it back to both Macs' drafts", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one"); a.sync(); b.sync();
  publish(a, "orb");
  b.beforePull(); b.git("pull", "-q", "--rebase", "origin", "main"); b.sync();
  a.git("rm", "-rq", "--cached", "src/content/blog/orb"); a.git("commit", "-qm", "unpublish"); a.git("push", "-q", "origin", "main");
  a.write("orb", "one"); a.sync();
  b.beforePull(); b.git("pull", "-q", "--rebase", "origin", "main"); b.sync(); a.sync();
  assert.match(b.read("orb"), /draft: true/); assert.match(a.read("orb"), /draft: true/);
});

test("a draft that has only partly downloaded waits", (t) => {
  const { a, b } = setup(t);
  a.write("orb", "one", { "pic.jpg": "PICTURE" }); a.sync();
  const pic = path.join(a.cloud(), "orb", "pic.jpg");
  fs.writeFileSync(pic, "PIC");
  assert.equal(b.sync().waiting, 1);
  assert.equal(b.has("orb"), false);
  fs.writeFileSync(pic, "PICTURE");
  assert.equal(b.sync().waiting, 0);
  assert.equal(b.has("orb"), true);
});

test("without iCloud, drafts stay put", (t) => {
  const { a, top } = setup(t);
  a.write("orb", "one"); a.sync();
  fs.renameSync(path.join(top, "icloud"), path.join(top, "off"));
  assert.equal(a.sync().on, false);
  assert.equal(a.has("orb"), true);
  fs.mkdirSync(path.join(top, "icloud")); // back, but empty
  a.sync();
  assert.equal(a.has("orb"), true);
});

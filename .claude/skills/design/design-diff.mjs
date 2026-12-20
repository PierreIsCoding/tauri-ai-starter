// Prints what changed in a .figcraft file, compactly, so /design reads only the changes.
//
//   node .claude/skills/design/design-diff.mjs [--all] [BASE] [FILE]
//
// BASE defaults to the last commit's design/shell.figcraft (git show HEAD:...), FILE to the
// working copy. Geometry that FigCraft computes is counted, not listed (unless --all): sizes of
// text and of hug/fill layers, positions inside auto layout, values that appear or disappear in
// instance overrides. So text reflow after a font change doesn't drown the real changes; a resize
// of a fixed layer, or a change to gap, padding or sizing, is still listed.
// Exit code 0 always; "No changes." when there are none.
//
//   node .claude/skills/design/design-diff.mjs --components [FILE]
//
// Instead of a diff, compares three lists: the main components on the FigCraft Components page,
// the mapping tables in design/README.md, and the shadcn/ui files in src/components/ui/. Prints
// what is missing on any side, and the shadcn/ui components that have no FigCraft copy yet.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const args = process.argv.slice(2);
const all = args.includes("--all");
const positional = args.filter((a) => !a.startsWith("--"));

if (args.includes("--components")) {
  checkComponents(positional[0] ?? "design/shell.figcraft");
  process.exit(0);
}

const [basePath, filePath = "design/shell.figcraft"] = positional;

const baseZip = basePath
  ? readFileSync(basePath)
  : execFileSync("git", ["show", "HEAD:design/shell.figcraft"], { maxBuffer: 1 << 28 });
const base = readDocument(baseZip);
const file = readDocument(readFileSync(filePath));

// --- zip: read document.json without a library ---
function readDocument(zip) {
  let eocd = zip.length - 22;
  while (eocd >= 0 && zip.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error("not a .figcraft (zip) file");
  const count = zip.readUInt16LE(eocd + 10);
  let p = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(p + 10);
    const size = zip.readUInt32LE(p + 20);
    const nameLen = zip.readUInt16LE(p + 28);
    const extraLen = zip.readUInt16LE(p + 30);
    const commentLen = zip.readUInt16LE(p + 32);
    const local = zip.readUInt32LE(p + 42);
    const name = zip.toString("utf8", p + 46, p + 46 + nameLen);
    if (name === "document.json") {
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + size);
      return JSON.parse((method === 8 ? inflateRawSync(data) : data).toString("utf8"));
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error("document.json not found in the .figcraft file");
}

// --- helpers ---
const hex = (c) =>
  "#" +
  [c.r, c.g, c.b, ...(c.a < 1 ? [c.a] : [])]
    .map((v) => Math.round(v * 255).toString(16).padStart(2, "0").toUpperCase())
    .join("");
const short = (v) => {
  if (v && typeof v === "object" && "r" in v && "g" in v && "b" in v) return hex(v);
  const s = JSON.stringify(v);
  return s === undefined ? "—" : s.length > 120 ? s.slice(0, 117) + "..." : s;
};

function parents(doc) {
  const up = {};
  for (const n of Object.values(doc.nodes)) for (const c of n.children ?? []) up[c] = n.id;
  return up;
}
function pathOf(doc, up, id) {
  const names = [];
  for (let cur = id; cur !== undefined; cur = up[cur]) names.unshift(doc.nodes[cur]?.name ?? `#${cur}`);
  return names.join(" / ");
}

const out = [];

// --- variables ---
const modeName = {};
for (const col of [...(base.variables?.collections ?? []), ...(file.variables?.collections ?? [])])
  for (const m of col.modes) modeName[m.id] = m.name;
const vars = (doc) => Object.fromEntries((doc.variables?.variables ?? []).map((v) => [v.name, v]));
const bv = vars(base), fv = vars(file);
for (const name of new Set([...Object.keys(bv), ...Object.keys(fv)])) {
  const a = bv[name], b = fv[name];
  if (!a) { out.push(`variable added: ${name}`); continue; }
  if (!b) { out.push(`variable removed: ${name}`); continue; }
  for (const mode of new Set([...Object.keys(a.values), ...Object.keys(b.values)])) {
    const x = short(a.values[mode]?.value), y = short(b.values[mode]?.value);
    if (x !== y) out.push(`variable ${name} [${modeName[mode] ?? mode}]: ${x} -> ${y}`);
  }
}

// --- pages ---
const pageNames = (doc) => doc.pages.map((id) => doc.nodes[id]?.name);
for (const p of pageNames(file)) if (!pageNames(base).includes(p)) out.push(`page added: ${p}`);
for (const p of pageNames(base)) if (!pageNames(file).includes(p)) out.push(`page removed: ${p}`);

// --- nodes ---
const upA = parents(base), upB = parents(file);
const GEOMETRY = /^(width|height|transform(\[\d\])?)$/;
let computed = 0;
function isComputed(key, x, y, node, parent) {
  if (!GEOMETRY.test(key)) return false;
  if (x === undefined || y === undefined) return true; // instance override recomputed
  if (!node.type || node.type === "text") return true;
  const sizing = node.child_layout ?? {};
  if (key === "width" && ["hug", "fill"].includes(sizing.sizing_h)) return true;
  if (key === "height" && ["hug", "fill"].includes(sizing.sizing_v)) return true;
  if (key.startsWith("transform") && parent?.layout?.mode && !sizing.absolute) return true;
  return false;
}
const ids = new Set([...Object.keys(base.nodes), ...Object.keys(file.nodes)]);
for (const id of ids) {
  const a = base.nodes[id], b = file.nodes[id];
  if (!a) { out.push(`added: ${pathOf(file, upB, id)} (${b.type}, id ${id})`); continue; }
  if (!b) { out.push(`removed: ${pathOf(base, upA, id)} (${a.type}, id ${id})`); continue; }
  const changes = [];
  diff(a, b, "", changes);
  const parent = file.nodes[upB[id]];
  const shown = changes.filter(([k, x, y]) => {
    const hide = isComputed(k, x, y, b, parent);
    if (hide && !all) computed++;
    return all || !hide;
  });
  if (shown.length)
    out.push(`changed: ${pathOf(file, upB, id)} (id ${id})\n` +
      shown.map(([k, x, y]) => `    ${k}: ${short(x)} -> ${short(y)}`).join("\n"));
}

function diff(x, y, path, acc) {
  if (JSON.stringify(x) === JSON.stringify(y)) return;
  const isObj = (v) => v && typeof v === "object";
  if (path === "/children") { acc.push(["children", x, y]); return; }
  if (Array.isArray(x) && Array.isArray(y) && x.length === y.length && x.every((v) => typeof v === "number")) {
    x.forEach((v, i) => v !== y[i] && acc.push([`${path.slice(1)}[${i}]`, v, y[i]]));
    return;
  }
  if (isObj(x) && isObj(y) && !Array.isArray(x) && !Array.isArray(y) && !("r" in x && "g" in x)) {
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) diff(x[k], y[k], `${path}/${k}`, acc);
    return;
  }
  acc.push([path.slice(1), x, y]);
}

if (computed) out.push(`(${computed} computed geometry changes not shown: text reflow and auto layout; --all lists them)`);
console.log(out.length ? out.join("\n") : "No changes.");

// --- --components: FigCraft components vs design/README.md vs src/components/ui/ ---
function checkComponents(path) {
  const doc = readDocument(readFileSync(path));
  const page = doc.pages.map((id) => doc.nodes[id]).find((p) => p?.name === "Components");
  if (!page) throw new Error("no page named Components in " + path);
  const mains = (page.children ?? [])
    .map((id) => doc.nodes[id])
    .filter((n) => ["component", "componentSet"].includes(n?.type) && !n.name.startsWith("Icon/"))
    .map((n) => n.name);

  // Tables in design/README.md, by the heading above them.
  const tables = { code: [], design: [], noCopy: [], helper: [] };
  let current = null;
  for (const line of readFileSync("design/README.md", "utf8").split(/\r?\n/)) {
    if (line.startsWith("#")) {
      current = /owned by the code/i.test(line) ? "code"
        : /owned by the design/i.test(line) ? "design"
        : /without a FigCraft copy/i.test(line) ? "noCopy"
        : /design-only helpers/i.test(line) ? "helper" : null;
      continue;
    }
    if (!current || !line.startsWith("|") || /^\|\s*-/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const name = cells[0].startsWith("`") ? cells[0].match(/`([^`]+)`/)[1] : null;
    if (!name || name.includes("<")) continue; // header row, `Icon/<Name>`, "Shell frames"
    const files = [...cells[cells.length - 1].matchAll(/`(src\/[^`]+)`/g)].map((m) => m[1]);
    tables[current].push({ name, files });
  }

  const mapped = [...tables.code, ...tables.design, ...tables.helper].map((r) => r.name);
  const listedFiles = new Set(Object.values(tables).flat().flatMap((r) => r.files));
  const uiFiles = readdirSync("src/components/ui")
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => `src/components/ui/${f}`);

  const problems = [
    ["In FigCraft, not in the mapping", mains.filter((n) => !mapped.includes(n))],
    ["In the mapping, not in FigCraft", mapped.filter((n) => !mains.includes(n))],
    ["Listed without a copy, but FigCraft has one (move it to the code table)",
      tables.noCopy.map((r) => r.name).filter((n) => mains.includes(n))],
    ["In src/components/ui/, not in design/README.md", uiFiles.filter((f) => !listedFiles.has(f))],
    ["design/README.md points to a missing file", [...listedFiles].filter((f) => !existsSync(f))],
  ].filter(([, items]) => items.length);

  const lines = [];
  for (const [title, items] of problems) lines.push(`${title}:`, ...items.map((i) => `  ${i}`));
  if (!problems.length) lines.push("FigCraft, the mapping and src/components/ui/ are in step.");
  if (tables.noCopy.length)
    lines.push(`shadcn/ui components without a FigCraft copy yet (${tables.noCopy.length}):`,
      "  " + tables.noCopy.map((r) => r.name).join(", "));
  console.log(lines.join("\n"));
}

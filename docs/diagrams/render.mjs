// Renders the Mermaid diagrams in docs/diagrams/*.mmd to docs/images/<name>.png.
//
//   node docs/diagrams/render.mjs              every diagram
//   node docs/diagrams/render.mjs feature-flow  one diagram
//
// Why images: GitHub's own Mermaid cuts off text in the boxes. Here the diagrams are drawn
// in headless Microsoft Edge with Mermaid from the jsDelivr CDN (needs a network connection,
// no npm package), on a white background at 2x. A command written as <code>/feature start</code>
// is drawn as a dark chip, so it reads as something you type.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const imagesDir = path.join(here, "..", "images");
const wanted = process.argv.slice(2);
const names = fs
  .readdirSync(here)
  .filter((f) => f.endsWith(".mmd"))
  .map((f) => f.slice(0, -4))
  .filter((n) => wanted.length === 0 || wanted.includes(n));
if (names.length === 0) throw new Error(`No diagram found: ${wanted.join(", ")}`);

const edge = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].find((p) => fs.existsSync(p));
if (!edge) throw new Error("Microsoft Edge not found");

const css =
  "code { font-family: Consolas, 'Cascadia Mono', monospace; font-size: 16px; font-weight: 600;" +
  " color: #F8FAFC; background: #1E293B; border-radius: 5px; padding: 2px 7px;" +
  " display: inline-block; margin-bottom: 4px; }";
const config = { startOnLoad: false, theme: "default", themeVariables: { background: "#ffffff" },
  themeCSS: css,
  // Natural size: otherwise Mermaid shrinks the diagram to its container.
  flowchart: { useMaxWidth: false },
};

const work = fs.mkdtempSync(path.join(os.tmpdir(), "mermaid-"));
const port = 9333;
const proc = spawn(
  edge,
  ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(work, "profile")}`, "--window-size=2400,4000", "about:blank"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Edge did not start");

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const evaluate = async (expr) =>
    (await send("Runtime.evaluate", { expression: expr, returnByValue: true })).result?.result?.value;

  for (const name of names) {
    const code = fs.readFileSync(path.join(here, `${name}.mmd`), "utf8");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#fff}#d{display:inline-block;padding:24px;background:#fff}</style></head>
<body><div id="d"><pre class="mermaid">${code.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre></div>
<script type="module">
import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
mermaid.initialize(${JSON.stringify(config)});
try { await mermaid.run(); document.title = "done"; } catch (e) { document.title = "error: " + e.message; }
</script></body></html>`;
    const htmlPath = path.join(work, `${name}.html`);
    fs.writeFileSync(htmlPath, html);

    await send("Page.navigate", { url: "file:///" + htmlPath.replace(/\\/g, "/") });
    let title = "";
    for (let i = 0; i < 100 && title !== "done" && !title.startsWith("error"); i++) {
      await sleep(200);
      title = (await evaluate("document.title")) ?? "";
    }
    if (title !== "done") throw new Error(`${name}: ${title || "Mermaid did not finish (no network?)"}`);
    await sleep(300);

    const box = await evaluate(
      `(() => { const r = document.getElementById("d").getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()`,
    );
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { ...box, scale: 2 }, captureBeyondViewport: true });
    const out = path.join(imagesDir, `${name}.png`);
    fs.writeFileSync(out, Buffer.from(shot.result.data, "base64"));
    console.log(`docs/images/${name}.png  ${Math.round(box.width)} x ${Math.round(box.height)}`);
  }
  ws.close();
} finally {
  proc.kill();
}

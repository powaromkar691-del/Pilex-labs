// Builds the website into dist/, and dist/demo.html: the same app in one file, with sample data only.
//
// Settings (environment variables): SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, META_APP_ID, META_CONFIG_ID.
// Without SUPABASE_URL the website is the demo too. "--serve" also shows the result on http://127.0.0.1:4173.
//
// The public pages (privacy.html, terms.html, refunds.html, data-deletion.html) are made from the drafts in legal/.
//
// The page carries its own Content-Security-Policy. These headers can't be set from inside a page, so add them where it is hosted:
//   X-Frame-Options: DENY
//   Content-Security-Policy: frame-ancestors 'none'
//   Strict-Transport-Security: max-age=31536000; includeSubDomains
//   X-Content-Type-Options: nosniff
//   Permissions-Policy: camera=(), microphone=(), geolocation=()
//   Cache-Control: no-cache                (for / and /index.html; files in /assets/ can be kept for a year)
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const at = (...path) => join(here, ...path);
const out = process.env.OUT_DIR || at("dist");
const { SUPABASE_URL = "", SUPABASE_PUBLISHABLE_KEY = "", META_APP_ID = "", META_CONFIG_ID = "" } = process.env;
if (SUPABASE_URL && !SUPABASE_PUBLISHABLE_KEY) throw new Error("SUPABASE_PUBLISHABLE_KEY is missing");
if (/^sb_secret_/.test(SUPABASE_PUBLISHABLE_KEY)) throw new Error("That is the secret key. The website needs the publishable key.");

const settings = (values) => Object.fromEntries(Object.entries(values).map(([k, v]) => [`BUILD.${k}`, JSON.stringify(v)]));
const common = { bundle: true, minify: true, target: ["es2022", "safari16"], legalComments: "inline", logLevel: "warning", absWorkingDir: here };
const page = (head, foot = "") => readFileSync(at("app/index.html"), "utf8").replace("<!-- head -->", () => head).replace("<!-- foot -->", () => foot);
const policy = (rules) => `<meta http-equiv="Content-Security-Policy" content="${Object.entries(rules).map(([k, v]) => `${k} ${v.filter(Boolean).join(" ")}`).join("; ")}">`;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

/* The website */
const site = await build({
  ...common, entryPoints: [at("app/main.js"), at("app/style.css")], outdir: join(out, "assets"), format: "esm", splitting: true, metafile: true,
  entryNames: "[name]-[hash]", chunkNames: "[name]-[hash]", assetNames: "[name]-[hash]", loader: { ".woff2": "file" },
  define: settings({ SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, META_APP_ID, META_CONFIG_ID, PAGES: true }),
});
const made = (entry) => "assets/" + basename(Object.keys(site.metafile.outputs).find((f) => site.metafile.outputs[f].entryPoint === entry));
const meta = Boolean(SUPABASE_URL && META_APP_ID);
writeFileSync(join(out, "index.html"), page([
  policy({
    "default-src": ["'none'"],
    "script-src": ["'self'", meta && "https://connect.facebook.net"],
    "style-src": ["'self'"],
    "font-src": ["'self'"],
    "img-src": ["'self'", "data:", meta && "https://*.facebook.com"],
    "connect-src": [SUPABASE_URL ? new URL(SUPABASE_URL).origin : "'none'", meta && "https://*.facebook.com"],
    ...(meta ? { "frame-src": ["https://*.facebook.com"] } : {}),
    "base-uri": ["'none'"],
    "form-action": ["'none'"],
  }),
  `<link rel="stylesheet" href="${made("app/style.css")}">`,
  `<script type="module" src="${made("app/main.js")}"></script>`,
].join("\n")));

/* The public pages. All text is escaped first, so a draft can only make the few elements below. */
const PAGES = ["privacy", "terms", "refunds", "data-deletion"];
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inline = (s) => escape(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
  .replace(/\[([^\]]+)\]\(([\w-]+)\.md\)/g, (all, label, file) => (PAGES.includes(file) ? `<a href="${file}.html">${label}</a>` : label));
const cells = (line, tag) => `<tr>${line.replace(/^\||\|$/g, "").split("|").map((c) => `<${tag}>${inline(c.trim())}</${tag}>`).join("")}</tr>`;
const markdown = (source) => source.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean).map((part) => {
  const lines = part.split("\n"), heading = part.match(/^(#{1,4}) (.*)$/), items = (mark) => part.split(mark).slice(1).map((i) => `<li>${inline(i.replace(/\s+/g, " ").trim())}</li>`).join("");
  if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
  if (/^\|/.test(part)) return `<div class="wide-table" tabindex="0"><table><thead>${cells(lines[0], "th")}</thead><tbody>${lines.slice(2).map((l) => cells(l, "td")).join("")}</tbody></table></div>`;
  if (/^- /.test(part)) return `<ul>${items(/^- /m)}</ul>`;
  if (/^\d+\. /.test(part)) return `<ol>${items(/^\d+\. /m)}</ol>`;
  if (/^> /.test(part)) return `<p class="notice bad">${inline(part.replace(/^> ?/gm, "").replace(/\n/g, " "))}</p>`;
  return `<p>${lines.map(inline).join("<br>")}</p>`;
}).join("\n");
const unfinished = [];
for (const name of PAGES) {
  const source = readFileSync(at("legal", `${name}.md`), "utf8").replace(/\r/g, ""), gaps = source.split("[FILL IN").length - 1, draft = /^> .*Draft/m.test(source);
  if (gaps || draft) unfinished.push(`  legal/${name}.md: ${gaps} x "[FILL IN"${draft ? ", and the draft note at the top" : ""}`);
  writeFileSync(join(out, `${name}.html`), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${policy({ "default-src": ["'none'"], "style-src": ["'self'"], "font-src": ["'self'"], "base-uri": ["'none'"], "form-action": ["'none'"] })}
<title>${escape(source.match(/^# (.*)$/m)[1])}</title>
<link rel="stylesheet" href="${made("app/style.css")}">
</head>
<body>
<main class="legal">
<p><a href="./">Back to the app</a></p>
${markdown(source)}
</main>
</body>
</html>
`);
}

/* The demo, in one file that opens from anywhere */
const one = await build({
  ...common, entryPoints: [at("app/main.js"), at("app/style.css")], outdir: "/demo", write: false, format: "iife", loader: { ".woff2": "dataurl" },
  define: settings({ SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "", META_APP_ID: "", META_CONFIG_ID: "", PAGES: false }),
});
const text = (ext) => one.outputFiles.find((f) => f.path.endsWith(ext)).text.trim();
const script = text(".js").replace(/<\/(script)/gi, "<\\/$1"), style = text(".css");
const hash = (s) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`;
writeFileSync(join(out, "demo.html"), page([
  policy({ "default-src": ["'none'"], "script-src": [hash(script)], "style-src": [hash(style)], "font-src": ["data:"], "img-src": ["data:"], "base-uri": ["'none'"], "form-action": ["'none'"] }),
  `<style>${style}</style>`,
].join("\n"), `<script>${script}</script>`));

if (unfinished.length) console.warn(`\nWARNING: these public pages are not finished. Do not publish them yet:\n${unfinished.join("\n")}\n`);
console.log(`Built ${SUPABASE_URL ? "the website" : "the demo website"} into ${out}`);

if (process.argv.includes("--serve")) {
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
  const port = Number(process.env.PORT) || 4173;
  createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/\/$/, "/index.html");
    try {
      const body = readFileSync(join(out, path));
      response.writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream", "Cache-Control": "no-cache" }).end(body);
    } catch { response.writeHead(404).end("Not found"); }
  }).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}`));
}

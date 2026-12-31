// Runs after `next build`. Gives every exported page a Content-Security-Policy
// that lists the exact inline scripts the build produced, so an injected script won't run.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
// The AI side of the chat, on Supabase.
const CHAT = "https://toxwaefxtfmktxhqnfxp.supabase.co";
const FRAMES = ["https://shiny-gnome-ad79ca.netlify.app", "https://funny-druid-60d877.netlify.app"];

const pages = readdirSync(OUT, { recursive: true }).map(String).filter((file) => file.endsWith(".html"));
for (const page of pages) {
  const path = join(OUT, page);
  const html = readFileSync(path, "utf8");
  const hashes = new Set();
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes) || /type="application\/(ld\+)?json"/.test(attributes) || !code) continue;
    hashes.add(`'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  }
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${CHAT}`,
    `frame-src ${FRAMES.join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  const charset = html.match(/<meta charset="utf-8"\s*\/?>/i);
  if (!charset) throw new Error(`No charset tag to place the security policy after in ${page}`);
  writeFileSync(path, html.replace(charset[0], () => `${charset[0]}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`));
}
if (!pages.length) throw new Error("No pages found to protect");
console.log(`Security policy added to ${pages.length} pages`);

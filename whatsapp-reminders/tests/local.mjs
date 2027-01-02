// The two keys of the Supabase on this computer. They come from the environment, or from tests/.env, which stays out of git.
// To make that file, run "supabase status" and copy the two keys: PUBLISHABLE_KEY=... and SECRET_KEY=...
import { existsSync, readFileSync } from "node:fs";

const file = new URL(".env", import.meta.url);
const saved = existsSync(file) ? Object.fromEntries(readFileSync(file, "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()])) : {};
const key = (name) => process.env[name] ?? saved[name] ?? (() => { throw new Error(`${name} is missing. See tests/local.mjs.`); })();
export const local = { PUBLISHABLE_KEY: key("PUBLISHABLE_KEY"), SECRET_KEY: key("SECRET_KEY") };

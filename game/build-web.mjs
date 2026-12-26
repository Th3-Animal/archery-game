// Copies the web game (no tests, no node_modules) into www/ for Capacitor.
import { cpSync, mkdirSync, rmSync, readdirSync } from "node:fs";

rmSync("www", { recursive: true, force: true });
mkdirSync("www");
for (const f of readdirSync(".")) {
  if (/^(index\.html|style\.css)$/.test(f) || (/\.js$/.test(f) && f !== "build-web.mjs")) cpSync(f, `www/${f}`);
}
console.log("www/ ready:", readdirSync("www").join(", "));

// Renders scripts/og/og-image.html to public/og-image.png (1200x630) with local Chrome.
// Usage: node scripts/og/render.mjs [path-to-chrome]
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const chrome = process.argv[2] ?? process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const html = path.join(here, "og-image.html");
const out = path.resolve(here, "../../public/og-image.png");

execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--allow-file-access-from-files",
  "--window-size=1200,630",
  "--virtual-time-budget=2000",
  `--screenshot=${out}`,
  `file://${html}`,
], { stdio: "ignore" });
console.log(`wrote ${out}`);

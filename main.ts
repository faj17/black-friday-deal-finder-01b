// FridayFind — Black Friday deal finder entry for make.fun.
// main.ts hands the site in: it copies app/ and screenshots/ from this
// repository to /output and writes /output/dossier.json with buildDossier
// from vendor/makefun-frontend.ts, as the starter's main.ts does.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Verify the handoff before reporting success: the gate refuses an entry
// whose dossier does not match, so a missing file here must fail loudly
// now instead of silently shipping a broken /output.
const mustExist = [join(out, "app", "index.html"), join(out, "dossier.json")];
for (const f of mustExist) {
  if (!existsSync(f)) throw new Error(`main.ts: expected output missing: ${f}`);
}
const shotCount = readdirSync(join(out, "screenshots")).filter((f) =>
  /\.(png|jpe?g)$/i.test(f),
).length;
if (shotCount < 3 || shotCount > 4) {
  throw new Error(`main.ts: expected 3-4 screenshots, found ${shotCount}`);
}
const appBytes = readdirSync(join(out, "app")).reduce(
  (sum, f) => sum + statSync(join(out, "app", f)).size,
  0,
);
console.log(
  `FridayFind handed in: ${shotCount} screenshots, app/ ${appBytes} bytes, dossier.json ${statSync(join(out, "dossier.json")).size} bytes -> ${out}`,
);

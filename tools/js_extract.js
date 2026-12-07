#!/usr/bin/env node
// pulls the lyrics / sync client logic out of a next.js chunk directory.
// usage: node js_extract.js path/to/chunks

const fs = require("fs");
const path = require("path");

const dir = process.argv[2];
if (!dir) { console.error("usage: node js_extract.js path/to/chunks"); process.exit(1); }

const files = fs.readdirSync(dir).filter(f => f.endsWith(".js"));
const NEEDLES = ["/api/lyrics/sync", "/api/lyrics?id=", "upgradeAvailable",
                 "process_sync", "Synced by Evi"];

for (const f of files) {
  const full = path.join(dir, f);
  const src = fs.readFileSync(full, "utf8");
  const hits = NEEDLES.filter(n => src.includes(n));
  if (!hits.length) continue;

  console.log(`\n########## ${f}  (${src.length} B)  hits: ${hits.join(", ")}`);

  for (const needle of hits) {
    const i = src.indexOf(needle);
    const from = Math.max(0, i - 600);
    const to = Math.min(src.length, i + 1400);
    console.log(`\n--- ${needle} ---`);
    console.log(src.slice(from, to));
  }

  const statuses = ["queued", "processing", "complete", "failed", "reviewed"]
    .filter(s => src.includes(`"${s}"`));
  if (statuses.length) console.log(`\nsync status literals: ${statuses.join(", ")}`);
}

#!/usr/bin/env node
// sweeps the duration parameter on one track. shows that duration selects the
// candidate instead of filtering it, and that it is never re-validated.
// usage: node dur_sweep.js "Numb" "Linkin Park"

const BASE = "https://evi.wtf";
const [title, artist] = process.argv.slice(2);
if (!title) { console.error('usage: node dur_sweep.js "<title>" "<artist>"'); process.exit(1); }

const DURATIONS = ["", "0", "100", "150", "160", "170", "175", "180", "182",
                   "185", "187", "190", "200", "210", "220", "230", "240",
                   "260", "300", "400"];

(async () => {
  for (const d of DURATIONS) {
    const q = new URLSearchParams({ title, artist });
    if (d !== "") q.set("duration", d);
    const r = await fetch(`${BASE}/api/lyrics?${q}`, { headers: { "user-agent": "EviNative/0.2.2" } });
    if (!r.ok) { console.log(`duration=${d.padEnd(5)} HTTP ${r.status}`); continue; }
    const j = await r.json();
    const w0 = j.lines?.[0]?.words?.length ?? 0;
    const first = j.lines?.[0]?.startTime ?? 0;
    console.log(
      `duration=${(d || "omit").padEnd(5)} src=${String(j.source).padEnd(9)} ` +
      `lines=${String(j.lines.length).padEnd(4)} w0=${String(w0).padEnd(3)} ` +
      `firstStart=${first}`
    );
  }
})();

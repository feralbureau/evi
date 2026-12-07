#!/usr/bin/env node
// word timing statistics for one track. tells you whether the alignment is
// word level, line level, or char-proportional.
// usage: node lyrics_stats.js "Creep" "Radiohead" 239

const BASE = "https://evi.wtf";
const [title, artist, dur] = process.argv.slice(2);
if (!title) { console.error('usage: node lyrics_stats.js "<title>" "<artist>" [duration]'); process.exit(1); }

const q = new URLSearchParams({ title, artist });
if (dur) q.set("duration", dur);

(async () => {
  const r = await fetch(`${BASE}/api/lyrics?${q}`, { headers: { "user-agent": "EviNative/0.2.2" } });
  const j = await r.json();

  console.log(`source : ${JSON.stringify(j.source)}`);
  console.log(`lines  : ${j.lines.length}`);
  console.log(`sync   : ${JSON.stringify(j.sync)}`);
  console.log(`plain  : ${j.plain != null}\n`);

  const rows = [];
  const times = [];
  let contained = 0, broken = 0;
  let adjacent = 0, gap = 0, overlap = 0;

  for (const ln of j.lines) {
    times.push(ln.startTime, ln.endTime);
    if (ln.words.length) {
      if (ln.startTime === ln.words[0].startTime && ln.endTime === ln.words.at(-1).endTime) contained++;
      else broken++;
    }
    for (let i = 0; i < ln.words.length; i++) {
      const w = ln.words[i];
      times.push(w.startTime, w.endTime);
      const chars = w.word.replace(/\s/g, "").length;
      const d = w.endTime - w.startTime;
      if (chars > 0 && d > 0) rows.push({ w: w.word, chars, d, ms: d / chars, start: w.startTime });
      if (i < ln.words.length - 1) {
        const delta = ln.words[i + 1].startTime - w.endTime;
        if (delta === 0) adjacent++; else if (delta > 0) gap++; else overlap++;
      }
    }
  }

  const ms = rows.map(x => x.ms);
  const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
  console.log(`words        : ${rows.length}`);
  console.log(`ms/char      : avg ${avg.toFixed(1)}  min ${Math.min(...ms).toFixed(1)}  max ${Math.max(...ms).toFixed(1)}`);
  console.log(`line contain : ok ${contained}  bad ${broken}`);
  console.log(`seams        : adjacent ${adjacent}  gap ${gap}  overlap ${overlap}`);
  console.log(`grid %100==0 : ${times.filter(t => t % 100 === 0).length}/${times.length}`);
  console.log(`grid %10==0  : ${times.filter(t => t % 10 === 0).length}/${times.length}\n`);

  console.log("first 25 words:");
  for (const r of rows.slice(0, 25)) {
    console.log(`  ${String(r.start).padStart(7)}  ${String(r.d).padStart(5)}ms  ${String(r.chars).padStart(2)}ch  ${r.ms.toFixed(1).padStart(6)}ms/ch  ${JSON.stringify(r.w)}`);
  }

  const spread = Math.max(...ms) / Math.min(...ms);
  console.log(`\nspread max/min : ${spread.toFixed(1)}x`);
  console.log(spread > 20
    ? "verdict: not char-proportional, real alignment"
    : "verdict: char-proportional, synthetic timing");
})();

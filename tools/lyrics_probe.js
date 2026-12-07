#!/usr/bin/env node
// classifies /api/lyrics responses across a track list.
// usage: node lyrics_probe.js [base] [file-with-title|artist-lines]

const BASE = process.argv[2] || "https://evi.wtf";

const TRACKS = [
  ["Creep", "Radiohead"], ["Numb", "Linkin Park"], ["In the End", "Linkin Park"],
  ["Kryptonite", "3 Doors Down"], ["As It Was", "Harry Styles"],
  ["Blinding Lights", "The Weeknd"], ["Heat Waves", "Glass Animals"],
  ["Mr Brightside", "The Killers"], ["Africa", "Toto"], ["Take On Me", "a-ha"],
  ["Wonderwall", "Oasis"], ["505", "Arctic Monkeys"], ["Everlong", "Foo Fighters"],
  ["Chop Suey", "System of a Down"], ["Yellow", "Coldplay"],
  ["The Scientist", "Coldplay"], ["Seven Nation Army", "The White Stripes"],
  ["Feel Good Inc", "Gorillaz"], ["Kids", "MGMT"], ["Electric Feel", "MGMT"],
  ["One More Time", "Daft Punk"], ["Get Lucky", "Daft Punk"],
  ["Midnight City", "M83"], ["Sweater Weather", "The Neighbourhood"],
  ["Ivy", "Frank Ocean"], ["Redbone", "Childish Gambino"],
  ["Rolling in the Deep", "Adele"], ["Someone Like You", "Adele"],
  ["Voyage Voyage", "Desireless"], ["99 Luftballons", "Nena"],
  ["Derniere danse", "Indila"], ["Gangnam Style", "PSY"],
  ["Despacito", "Luis Fonsi"], ["Dance Monkey", "Tones and I"],
  ["Sunflower", "Post Malone"], ["Circles", "Post Malone"],
  ["Stay", "The Kid LAROI"], ["Levitating", "Dua Lipa"],
  ["Save Your Tears", "The Weeknd"], ["Starboy", "The Weeknd"],
  ["Батарейка", "Сплин"], ["Группа крови", "Кино"],
];

async function one(title, artist) {
  const q = new URLSearchParams({ title, artist, duration: "240" });
  const r = await fetch(`${BASE}/api/lyrics?${q}`, {
    headers: { "user-agent": "EviNative/0.2.2" }
  });
  if (!r.ok) return { title, artist, fail: r.status };
  const j = await r.json();
  const w0 = j.lines?.[0]?.words?.length ?? 0;
  return {
    title, artist,
    source: j.source === null ? "<null>" : j.source,
    lines: j.lines?.length ?? 0,
    w0,
    plain: j.plain !== null && j.plain !== undefined,
    sync: j.sync,
  };
}

(async () => {
  const hits = [];
  for (const [t, a] of TRACKS) {
    let row;
    try { row = await one(t, a); } catch (e) { row = { title: t, artist: a, fail: e.message }; }
    if (row.fail) { console.log(`${t.padEnd(26)} ${a.padEnd(18)} FAIL ${row.fail}`); continue; }
    const flag = row.source === "evi" ? "  <-- EVI" : "";
    console.log(
      `${t.padEnd(26)} ${a.padEnd(18)} src=${String(row.source).padEnd(9)} ` +
      `lines=${String(row.lines).padEnd(4)} w0=${String(row.w0).padEnd(3)} ` +
      `plain=${row.plain ? "y" : "n"}${flag}`
    );
    if (row.source === "evi") hits.push(row);
  }
  console.log(`\nEvi-sourced responses: ${hits.length}`);
})();

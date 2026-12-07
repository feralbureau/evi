#!/usr/bin/env node
// probes the evi.wtf api surface and prints status + first bytes of body.
// usage: node api_probe.js [base]

const BASE = process.argv[2] || "https://evi.wtf";

const FULL = [
  ["GET",  "/api/lyrics?title=Creep&artist=Radiohead&duration=239"],
  ["GET",  "/api/lyrics"],
  ["GET",  "/api/preview/4bJ6dU9Fh1kK9j3q3kq3q3"],
  ["GET",  "/api/flairs"],
  ["GET",  "/api/handle/availability?handle=test"],
  ["GET",  "/api/native/update?bytes=0"],
  ["GET",  "/api/spotify/status"],
  ["GET",  "/api/lastfm/status"],
  ["GET",  "/api/profile/me"],
  ["GET",  "/api/profile/banner"],
  ["GET",  "/api/banner/storyboard"],
  ["GET",  "/api/stream/1"],
  ["GET",  "/api/download/1"],
  ["GET",  "/api/play/links?ids=1"],
  ["GET",  "/api/import"],
  ["GET",  "/api/embed/1"],
  ["GET",  "/api/tracks"],
  ["GET",  "/api/lyrics/sync"],
  ["GET",  "/api/lyrics/status"],
  ["POST", "/api/lyrics/sync", "{}"],
  ["POST", "/api/lyrics/report", "{}"],
  ["POST", "/api/lyrics/colors", "{}"],
  ["POST", "/api/lyrics/translate", "{}"],
];

async function probe(method, path, body) {
  const opt = { method, redirect: "manual" };
  if (body !== undefined) {
    opt.headers = { "content-type": "application/json", "user-agent": "EviNative/0.2.2" };
    opt.body = body;
  }
  try {
    const r = await fetch(BASE + path, opt);
    const ct = r.headers.get("content-type") || "";
    let preview = "";
    if (ct.includes("json")) preview = (await r.text()).slice(0, 140);
    else preview = ct.includes("html") ? "<next.js html 404>" : ct;
    return `${String(r.status).padEnd(3)} ${ct.split(";")[0].padEnd(16)} ${preview}`;
  } catch (e) {
    return `ERR ${e.message}`;
  }
}

(async () => {
  for (const [m, p, b] of FULL) {
    const line = await probe(m, p, b);
    console.log(`${m.padEnd(6)} ${p.padEnd(52)} ${line}`);
  }
})();

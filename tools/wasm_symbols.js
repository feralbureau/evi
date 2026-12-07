#!/usr/bin/env node
// dumps the lyric/aligner related symbols and struct field clusters out of
// evi_core.wasm, plus the ML-runtime absence check.
// usage: node wasm_symbols.js path/to/evi_core.wasm

const fs = require("fs");
const path = process.argv[2] || "evi_core.wasm";
const buf = fs.readFileSync(path);

// ascii view with control bytes flattened to spaces so regex windows behave
let text = "";
const CH = 1 << 22;
for (let i = 0; i < buf.length; i += CH) {
  text += buf.toString("latin1", i, Math.min(i + CH, buf.length));
}
text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, " ");

const uniq = arr => [...new Set(arr)];
const all = (re) => [...text.matchAll(re)].map(m => m[0]);

console.log(`file   : ${path}`);
console.log(`size   : ${buf.length} B\n`);

console.log("== core source paths mentioning lyr ==");
for (const p of uniq(all(/[A-Za-z0-9_/.\-]{0,30}\/lyr[A-Za-z0-9_/.\-]{0,40}\.rs/g))) console.log("  " + p);

console.log("\n== demangled evi_core lyr / lyrics / amll symbols ==");
const syms = uniq(all(/_RN[A-Za-z0-9_.]{0,180}evi_core(?:3lyr|6lyrics|4amll)[A-Za-z0-9_.]{0,140}/g))
  .map(s => s.replace(/\.llvm\.[0-9]+$/, ""))
  .sort();
for (const s of syms) console.log("  " + s);
console.log(`  total ${syms.length}`);

console.log("\n== Sync struct field cluster ==");
for (const s of uniq(all(/[\x20-\x7e]{0,100}statusidle[\x20-\x7e]{0,120}/g))) console.log("  " + s.trim());

console.log("\n== sync request body cluster ==");
for (const s of uniq(all(/[\x20-\x7e]{0,60}\/api\/lyrics\/sync[\x20-\x7e]{0,80}/g))) console.log("  " + s.trim());
for (const s of uniq(all(/[\x20-\x7e]{0,80}titledurationSecupgrade[\x20-\x7e]{0,60}/g))) console.log("  " + s.trim());

console.log("\n== Evi Sync ui strings ==");
for (const s of uniq(all(/[\x20-\x7e]{0,120}Synced by Evi[\x20-\x7e]{0,200}/g))) console.log("  " + s.trim());

console.log("\n== ml / dsp runtime presence (word boundary) ==");
const K = ["whisper", "onnxruntime", "onnx", "wav2vec", "hubert", "ctc_loss",
           "mfcc", "librosa", "aubio", "torch", "tensorflow", "ggml", "gguf",
           "cpal", "openh264"];
for (const k of K) {
  const n = (text.match(new RegExp(`\\b${k}\\b`, "gi")) || []).length;
  console.log(`  ${k.padEnd(14)} ${n}`);
}

console.log("\n== false positive check ==");
console.log(`  fft hits     ${(text.match(/fft/g) || []).length}  (handoFFTransition)`);
console.log(`  alignment    ${(text.match(/alignment/g) || []).length}  (qrcode)`);

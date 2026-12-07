# evi sync

server-side word-level aligner, client has no alignment code

## proof nothing is in client

word-boundary search over `evi_core.wasm` (0.2.19, 5 749 436 B)

```
whisper 0   onnxruntime 0   onnx 0   wav2vec 0   hubert 0
ctc_loss 0  mfcc 0          librosa 0  aubio 0   ggml 0
torch 0     tensorflow 0    gguf 0
```

false positives

```
fft 5        -> handoFFTransition, jam protocol field names
alignment 3  -> qrcodegen::QrCode::get_alignment_pattern_positions
ort 1362     -> import / export / support
tch 115      -> match / watch
```

audio stack in client: `cpal` (output), `openh264` + `mp4` (canvas video), `image/*` (art)

## client modules

```
core/src/lyr/sync.rs     poll, process_sync, can_process, can_upgrade,
                         report_bad, report_chip, sync_chip
core/src/lyrics.rs       Lyrics, Line, Word, Meta, Sync, Sync::from_value, Sync::busy
core/src/api.rs          Api::lyrics_sync, Api::lyrics_report, Api::lyrics_colors
core/src/amll.rs         renderer
core/src/lyr/measure.rs  text shaping
core/src/lyr/painting.rs paint_word, piece, sprite
core/src/lyr/steps.rs    step, step_one, stepped_for, draw
```

## sync object

field order from bincode table

```
status idle position upgradeAvailable quality revision error
```

```ts
type Sync = {
  status: "idle" | "queued" | "processing" | "complete" | "failed";
  version?: number;          // server engine version, 32
  position?: number;         // 1-based queue position
  upgradeAvailable?: boolean;
  quality?: string;          // "reviewed" checked by client
  revision?: number;         // monotonic revision
  error?: string;
};
```

## state machine

```
                 POST /api/lyrics/sync
idle ─────────────────────────────────► queued  (position 1..N)
                                          │  GET /api/lyrics (fresh)
                                          ▼
                                       processing
                                          │
                                          ▼
                           complete (source:"evi", revision++)
                                          │
                                          ▼
                                   accepted, status -> idle
     any error ───────────────────────► failed  (error:"...")
```

polling constants from `42l42i3x5y6rm.js`

```js
let i = busy ? 1500 : 1e4;                 // queued|processing 1.5 s, report 10 s
i = Math.min(busy ? 3000 : 1e4, 1.4 * i);  // x1.4 growth, cap 3 s
```

acceptance gate

```js
if ("evi" === t.source && "complete" === t.sync.status &&
    (!reporting || (t.sync.revision ?? 0) > (D.revision ?? 0))) {
  apply(t); setState("idle"); setError(null);
  window.evi.desktop?.island?.refreshLyrics?.();
}
```

## trigger

```js
async function B(song, durationSec, lines, upgrade = false) {
  clearCache(song.id);
  const r = await fetch("/api/lyrics/sync", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: song.id, title: song.title, artist: song.artist,
      durationSec, lines, upgrade
    })
  });
  const a = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(a.error || `word sync ${r.status}`);
  return a.sync ?? { status: "queued", position: 1 };
}
```

client sends text and duration only, no audio

## gates

```js
canProcess = (ready||plain) && source !== "evi" &&
             (!isCJK(lines) || sync.upgradeAvailable === true);

canUpgrade = (ready||plain) && source === "evi" &&
             sync.quality !== "reviewed" &&
             (sync.upgradeAvailable === true || sync.status === "failed");

requestWordSync(song, duration, lines, canUpgrade || sync.upgradeAvailable === true);
```

- `quality: "reviewed"` blocks resync in client
- `upgradeAvailable` means stored sync came from older engine, tooltip: `"Synced with an older version. Re-sync to update."`
- CJK hides button by default, YOASOBI and PSY return whole-line

## confirmed live — `source:"evi"` observed

earlier sections reasoned from the binary and response shapes. on 2026-12-06 the
aligner was driven end to end against a real account (`Evi Lite 0.2.2`,
authenticated `aural_session`), and a real `source:"evi"` payload was captured.
everything below is measured, not inferred.

### request that works

```
POST /api/lyrics/sync
cookie: aural_session=<32 chars>
content-type: application/json

{ "id":"<catalog id>", "title":"...", "artist":"...",
  "durationSec":<int>, "lines":<lines array from GET /api/lyrics>,
  "upgrade":false }
```

`id` is **not** cosmetic. a plausible-looking id returns
`400 {"error":"invalid song"}`. the id must resolve in the catalog and match
`title`/`artist`. `lines` is the line-level scaffold the aligner distributes
words inside.

### lifecycle measured

```
t+0     POST -> {"sync":{"status":"queued","position":1,"error":null,
                         "updatedAt":<epoch ms>,"revision":0}}
t+~4s   POST -> {"sync":{"status":"complete","error":null,
                         "updatedAt":...,"revision":1}}
```

43-line, 3:36 track: **under 5 s** total. `position:1` on every enqueue even
with an empty queue — it counts what is *ahead*, not queue length.

### the payload

```
source                "evi"
sync.status           "complete"
sync.version          32
sync.revision         1
sync.quality          "aligned"     <- new value, was unknown
sync.alignedWords     230
sync.sourceWords      230           <- 100% word coverage
sync.upgradeAvailable false
```

`quality:"aligned"` was never visible in unauthenticated probes. known set is
now `aligned` (fresh machine output), `reviewed` (human-fixed, resync
disabled), and absent.

### word timing granularity

real sample, "As It Was" line 1:

```
"Hol"     14224 -> 14458     (234 ms)
"ding "   14507 -> 14728     (221 ms)
"me "     14745 -> 14904     (159 ms)
"back"    14978 -> 15604     (626 ms)
```

sub-100 ms boundary resolution, per word, with breath gaps left intact
(`back` end 15604 -> next line start 16276 = 672 ms hole). `alignedWords ==
sourceWords` means no word dropped or merged.

### rate limit

second sync inside a minute on the same account:

```
400 {"error":"Too many sync requests. Wait a minute and try again."}
```

~one sync per minute per account, server side. the client's `10000 ms` reporting
poll and `1.4x` backoff already respect it.

### what this closes

| question | answer |
|---|---|
| does `source:"evi"` exist | yes. real output of the real pipeline. |
| `quality` values | `aligned` (machine), `reviewed` (manual). |
| `version:32` | pipeline constant, unrelated to client build. |
| enablement | free account, no premium, one POST, under 5 s. |
| id required | yes, must resolve in catalog. |

## open questions

| question | status |
|---|---|
| exact aligner model | still open — needs two alignments of one track diffed at the boundary. error signature (consonant shift, breath dropouts) separates CTC / Whisper / DTW. |
| `quality` values | **closed.** `aligned` / `reviewed`. |
| `version: 32` | **closed.** engine constant across 0.1.29 / 0.2.2 / 0.2.3 / core 0.2.19-0.2.20, server side. |
| storage | not in r2 (r2 holds binaries and manifests only). almost certainly the app db. |
| queue backend | `position` is the only trace, always 1 on enqueue. |

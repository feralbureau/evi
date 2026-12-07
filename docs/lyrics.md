# lyrics

## contract

### GET /api/lyrics

```
?id&title&artist&duration
```

`title` is required, everything else is a hint

```json
{
  "lines": [{
    "words": [{"word": "i", "startTime": 21890, "endTime": 22150}],
    "startTime": 21890,
    "endTime": 25580,
    "translatedLyric": "",
    "romanLyric": "",
    "isBG": false,
    "isDuet": false,
    "singer": ""
  }],
  "plain": null,
  "source": "binimum",
  "extras": {},
  "sync": {"status": "idle", "version": 32}
}
```

- `id` is ignored for lookup
- missing title -> `400 {"error":"title required"}`
- no rate limit observed
- cold fetch ~860 ms, warm ~190 ms

### POST /api/lyrics/sync

```json
{"id":"","title":"","artist":"","durationSec":0,"lines":[],"upgrade":false}
```

```
200  {"sync":{"status":"queued","position":1}}
401  {"error":"unauthorized"}
```

`GET`/`HEAD` -> 405, `OPTIONS` -> 401, auth runs before body parse

### POST /api/lyrics/colors

```json
{"title":"","artist":"","lines":[{"startTime":0,"endTime":0,"isBG":false,"words":[]}]}
```

```
-> {"highlights":[...]}
```

verb highlight by meaning, backed by `verb_map`, `VerbOccurrence`, `verb_maps`, `occurrences` in `lyrics.rs`, rendered with `verb-lit` class

### POST /api/lyrics/translate

```json
{"title":"","artist":"","lines":[],"to":"ru"}
```

```
-> {"lines":[...],"same":false}
```

### POST /api/lyrics/report

```json
{"id":"","title":"","artist":"","durationSec":0,"source":"","lines":[]}
```

```
401 {"error":"Sign in to report a bad word sync"}
```

human review loop, moderator fixes sync or marks `quality: "reviewed"`

## data model

AMLL, apple music lyrics format

```ts
type Word = { word: string; startTime: number; endTime: number };
type Line = {
  words: Word[];
  startTime: number;
  endTime: number;
  translatedLyric: string;
  romanLyric: string;
  isBG: boolean;
  isDuet: boolean;
  singer: string;
};
```

```
line.startTime == words[0].startTime
line.endTime   == words[-1].endTime
```

## response classes

| class | `source` | `lines` | `words` per line | meaning |
|---|---|---|---|---|
| apple word level | `"binimum"` | yes | 5-8 | per-word timings |
| line level | `""` | yes | 1 | line timings, whole line is one word |
| plain | `null` + `plain` | untimed | `timing:"untimed"` | text, no timings |
| empty | `null` | 0 | - | nothing found |
| evi | `"evi"` | yes | many | never observed publicly |

sample of ~90 tracks, en/ru/ko/es/fr/de, `source: "evi"` appears zero times

## duration as track selector

```
Numb / Linkin Park, real length 185 s

duration=100..160   -> different track, 34..49 lines, firstStart 21580
duration=175..200   -> correct track, 34 lines, firstStart 21890
duration=210..230   -> different track, 44..81 lines, firstStart 1362
duration=240        -> different track, 71 lines, firstStart 0
```

server matches `title+artist+duration` with tolerance, never re-validates duration against fetched audio

## cache

```js
TTL   = 3e5        // 5 minutes
MAX   = 60
key   = `${id}::${title}::${artist}::${Math.round(duration)}`
```

- not cached while `queued` or `processing`
- `fresh: true` bypasses cache with `cache: "no-store"`
- in-flight requests for same key deduped into one promise
- next track prefetch after 2 s, `priority: "low"`
- first load delayed 400 ms after track change

## ui

```
badge = view !== "ready" && view !== "plain" ? "hidden"
      : source === "evi" ? (upgradeAvailable || canUpgrade ? "process" : "evi")
      : canProcess        ? "process"
      : source !== "binimum" || isCJK(lines) ? "hidden"
      : "apple"
```

| mode | render |
|---|---|
| `apple` | evi mark + `▪` + apple music icon, tooltip `"Apple Music"` |
| `evi` | evi mark, tooltip `"Synced by Evi"` |
| `process` | button: `Sync words` / `Re-sync lyrics` / `Queued #N` / `Processing…` / `Try word sync again` |
| `hidden` | nothing |

strings from wasm

```
Report sync
Sending…            Couldn't send, try again
queued              Synced by Evi
Re-sync with Evi    Try Evi Sync again
Syncing…
```

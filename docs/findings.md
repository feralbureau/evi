# findings

| what | severity |
|---|---|
| aligner is server side, closed | note |
| `GET /api/lyrics` unauthenticated, no rate limit | low |
| `duration` selects track, not re-validated against audio | low |
| `/api/lyrics/sync` auth runs before body parse | note |
| 40+ debug env hooks in release | note |
| `x-evi-pin` is device pin, not session | note |
| dev account `Alica` leaked in build paths | low |
| no dmarc, no caa, no hsts, spf `~all` | low |
| `evi-lite` ships two core versions | note |
| aligner degrades to whole-line on cjk, empty on ru | note |
| `evi-desktop` and `evi-lite` uploaded by two different accounts | note |

## proof

### lyrics is public and unlimited

```
GET /api/lyrics?title=Creep&artist=Radiohead
200, source binimum, 38 lines, 14527 B, 190 ms warm
```

no cookie, no key, no rate limit over ~200 requests

### id is ignored

```
GET /api/lyrics?id=whatever&title=Creep&artist=Radiohead&duration=239
200, source binimum, 38 lines
```

same response as without id

### duration picks track

```
title=Numb&artist=Linkin+Park

duration=100   -> 34 lines, firstStart 21580
duration=175   -> 34 lines, firstStart 21890   (correct)
duration=240   -> 71 lines, firstStart 0
```

### sync endpoint

```
POST /api/lyrics/sync  {}
401 {"error":"unauthorized"}

POST /api/lyrics/sync  {"title":"x","durationSec":200,"upgrade":true}
401 {"error":"unauthorized"}

GET  /api/lyrics/sync
405

OPTIONS /api/lyrics/sync
401
```

### no aligner in client

```
whisper 0   onnx 0   wav2vec 0   mfcc 0   librosa 0   aubio 0   ggml 0
fft hits are handoFFTransition
alignment hits are qrcode alignment patterns
```

### debug hooks

```
EVI_DIRTY  EVI_MUTE  EVI_PULSE_DUMP  EVI_MEMLOG  EVI_SHOT*
EVI_MIX_PAIR  EVI_MIX_REPEAT  EVI_MIX_SKIP  EVI_ONE_CORE
EVI_SLOW  EVI_TELL  EVI_TIME  EVI_COLD  EVI_FLICKER
EVI_OFFLINE_DIR  EVI_APP_FEED  EVI_CORE_MANIFEST  EVI_URL
```

### identity

```
C:\Users\Alica\.cargo\...
C:\Users\Alica\.rustup\...
```

windows builds only, linux builds come from `/home/runner`

## surface that did not fall (auth walls, not a posture)

```
/api/stream, /api/download, /api/play/links   403 without session
/api/import                                    401
/api/profile/banner{,-video}                   401
/api/banner/storyboard                         403
/api/embed/{id}, /api/tracks, /api/media/*     404
/api/lyrics/{status,jobs,queue,quality,
             upgrade,align,evi,health,
             models,version,sources,stats}     404
artist-art ssrf                                name is query, host fixed to mzstatic
catalog pagination                             ignored, fixed 30
preview range past 30 s                        416
```

the walls are `401` and `403` from an auth middleware. behind them the aligner is
unauditable, the release carries 40+ debug env hooks, and the device pin is not a
session. "no session minted" is a scope note, not a defence of theirs.

## scope

read-only, no writes, no auth bypass, no session minted

# clients

## shape

rust + webview2 on windows, rust + webkitgtk on linux, wasm core, immediate-mode ui
ui is drawn in rust, webview is canvas and network surface

```
.text ~18 MB          rust, statically linked, no .NET, no node
evi_core.wasm         ui + logic module, 5.7 MB, signed
webview2              bundled, boots wasm
```

`EVI_CORE_MANIFEST` and `EVI_APP_FEED` point to signed core and feed
client 0.2.2 ships cores 0.2.2 and 0.2.14, linux 0.2.3 ships core 0.2.19

## crates

```
curve25519-dalek 4.1.3     signing, licence / ticket checks
cranelift 0.137.2          wasmtime jit
wasmtime                   runs evi_core.wasm
cpal 0.15.3                audio output
openh264 0.6.6 + mp4       canvas video decode
image 0.25.10              image-webp, jpeg-decoder, gif
flate2
hyper 1.12 + hyper-rustls  http client
base64 0.22.1 / 0.23.1     two versions
```

## core source tree

from panic paths in wasm

```
core/src/api.rs
core/src/net.rs
core/src/import.rs
core/src/lyr.rs
core/src/lyr/sync.rs
core/src/lyr/measure.rs
core/src/lyr/painting.rs
core/src/lyr/steps.rs
core/src/lyr_glyph.rs
core/src/lyrics.rs
core/src/amll.rs
core/src/search.rs
core/src/text.rs
core/src/icons.rs
core/src/jam/{client,clock,mix,proto,room}.rs
core/src/ui.rs
core/src/ui/{home,browse,artist,credits,dock,events,friends,import_sheet,
             input,lists,lyrics_view,pages,profile,clicks}.rs
core/src/ui/{jam,lastfm,liked,links,notes,onboarding,paint,panels,prefs,
             profile,qr,quick,radio,recs,report,resume,search_log,
             search_page,settings,shelves,sidebar,signin,spotify,
             stations,testing,text_edit,topbar,tracklist,upload,versions}.rs
```

`amll.rs` implements apple music style lyrics: `Player`, `LineEl`, `WordEl`, `ChunkEl`, `Spring`, `Transition`, `Damping`, `Anim`, `is_cjk`, `chunk_and_splits`, `render_styles`, `should_emphasize`
`lyr/measure.rs` handles text shaping: `measure_lines`, `measure_line`, `shape`, `shape_wrapped`, `visual`, `level`, `Span`

## debug hooks in release

env vars honoured in release builds, none gated

```
EVI_BREAK_AT      EVI_DIRTY        EVI_MUTE         EVI_PULSE_DUMP
EVI_MEMLOG        EVI_SHOT (40+)   EVI_MIX_PAIR     EVI_MIX_REPEAT
EVI_MIX_SKIP      EVI_ONE_CORE     EVI_SLOW         EVI_TELL
EVI_TIME          EVI_COLD         EVI_FLICKER      EVI_OFFLINE_DIR
EVI_APP_FEED      EVI_CORE_MANIFEST EVI_URL
```

`EVI_OFFLINE_DIR` redirects offline cache, `EVI_URL` repoints api base, `EVI_SHOT*` writes screenshots from render loop

## protocol

```
user-agent       EviNative/{version}
ws subprotocol   EviNative/{version}
cookie           aural_session
device pin       x-evi-pin           only on /api/play/links
quality          x-evi-quality       fast | 320 | lossless
offline          x-evi-offline
```

`x-evi-pin` is a device pin, auth is `aural_session` cookie

## stream and download

```
stream     GET /api/stream/{id}?quality={fast|320|lossless}&direct=1
jam        GET /api/stream/{id}?quality={q}&direct=1&jamresolve=1
download   same stream url, 320, written into EVI_OFFLINE_DIR
```

errors in binary

```
content-type not audio (...)
offline: N resumes at X of Y
offline: got no ranges
```

update path

```
GET /api/native/update?bytes={n}
server ignored the byte range
```

## jam

```
protocol          evi-jam.2
ticket            tk.<ticket>
resume            rs.<device>.<resume>
resume ttl        840 000 ms
song_limit        100
MAX_CHAT          200
MAX_QUEUE         500
MAX_SONG_S        21600
MIX_LEAD_MS       8000
```

## core verification

core wasm and manifest are signed, client verifies both

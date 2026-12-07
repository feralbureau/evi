# evi.wtf

native rust + webview2 music client, windows + linux + web.
reverse engineering notes, api map, provenance, and the word-level aligner.

## target

```
evi.wtf                                site, next.js app router on cloudflare
img.evi.wtf                            same next.js app, image cdn
polar.evi.wtf                          premium landing, own page
media.evi.wtf                          wildcard only, no distinct app
discord.gg/evi                         community, guild 1563121675942498414
```

clients

```
evi-desktop 0.1.29      30 964 736 B   nsis -> raw pe, rust + webview2, 18 mb .text
evi-lite    v0.2.2      32 901 120 B   nsis -> raw pe, rust + webview2
evi linux   0.2.3       core 0.2.19    elf 35.6 mb
evi core    evi_core.wasm  5 749 436 B signed wasm module
```

origin

```
github org        evi-wtf        id 292860903, created 2026-06-11
  evi-desktop     uploader BleedDev   id 128993737
  evi-lite        uploader cyxzdev    id 228589244
ms store          ProductId 9NW7GHVVWST5
                  publisher "Evi Team" / 94101020
                  PackageFamilyName Cyxz.Evi_xfz25zvq66zaa
support           mailto:cyxdev@proton.me
```

## identity

windows build path inside the 0.1.29 binary:

```
C:\Users\Alica\.cargo\...
C:\Users\Alica\.rustup\...
```

so the dev box account is `Alica`. linux builds come from `/home/runner/.cargo/...`,
that is github actions, not a personal box.

## stack

not electron. rust + webview2, wasm core, own ui toolkit.

```
curve25519-dalek 4.1.3     cranelift 0.137.2      wasmtime
cpal 0.15.3                openh264 0.6.6 + mp4  image 0.25.10
hyper 1.12 + hyper-rustls  base64 0.22.1 / 0.23.1
```

core source tree, from panic paths in the wasm:

```
core/src/{api,net,import,lyr,lyr/sync,lyr/measure,lyr/painting,
          lyr_glyph,lyrics,amll,search,text,icons,ui}.rs
core/src/ui/{home,browse,artist,credits,dock,events,friends,import_sheet,
             input,lists,lyrics_view,pages,profile,clicks}.rs
```

## client contract

```
user-agent        EviNative/0.2.2
ws subprotocol    EviNative/0.2.2
session cookie    aural_session
device pin        x-evi-pin          only on /api/play/links
quality           x-evi-quality      fast | 320 | lossless, server-side "smart"
offline flag      x-evi-offline
stream            /api/stream/{id}?quality={q}&direct=1   (&jamresolve=1 for jam)
```

`direct=1` is a resolve parameter, not a redirect. every stream path without a
session is 403.

## lyrics

```
GET /api/lyrics          public, no rate limit, title is the only required param
POST /api/lyrics/sync    401 without session, the aligner trigger
POST /api/lyrics/colors  401, verb highlight
POST /api/lyrics/translate 401
POST /api/lyrics/report   401, bad word sync report
```

data model is AMLL, `words[{word,startTime,endTime}]` per line.
provenance is binimum (apple music ttml). own aligner exists and is called
`Evi Sync`, server side only. see `docs/aligner.md`.

## findings

| what | severity |
|---|---|
| own aligner runs server-side, fully unauditable | note |
| `GET /api/lyrics` unauthenticated and unlimited | low |
| duration param selects the track, never re-validated against audio | low |
| `/api/lyrics/sync` accepts any body, auth checked before parse | note |
| 40+ debug env hooks shipped in release (`EVI_SHOT*`, `EVI_MEMLOG`, `EVI_PULSE_DUMP`) | note |
| `x-evi-pin` is a device pin, not a session | note |
| debug/local build paths leak dev account `Alica` | low |
| no dmarc, no caa, no hsts, spf `~all` | low |
| `evi-lite` ships two core versions (0.2.2 and 0.2.14) | note |
| aligner silently degrades on CJK and on RU catalogue | note |

## surface that did not fall (auth walls, not their design)

```
/api/stream, /api/download, /api/play/links    403 without session
/api/lyrics/sync, /colors, /translate, /report 401 without session
/api/import                                     401 sign in to import
/api/profile/banner{,-video}                    401
/api/banner/storyboard                          403
/api/embed/{id} /api/tracks /api/media/*        404
/api/native/update                              {"version":null}
/api/spotify/status                             configured true, signedIn false
/api/lastfm/status                              configured true, linked false
/api/flairs, /api/handle/availability           public
/api/artist-art?name=                           apple music, no ssrf
/api/preview/{id}                               public, 30 s mp3 128 kbps
```

each of these is a `401`/`403` wall — an auth middleware, not a security
architecture. the aligner behind it is still fully unauditable, the debug hooks
are still in the release, and the pin is still not a session.

## repo

```
README.md            this
docs/recon.md        assets, dns, hosting, builds, identity
docs/clients.md      the three binaries, crates, source tree, debug hooks
docs/api.md          full endpoint map, public vs session
docs/lyrics.md       lyrics contract, amll model, response classes
docs/aligner.md      Evi Sync, the whole thing
docs/provenance.md   spotify, apple, binimum, tidal
docs/findings.md     findings with proof
docs/verdict.md      bottom line
tools/               scripts that reproduce the recon
```

# verdict

## what evi is

rust music client with custom backend, wasm core, immediate-mode ui, jam protocol, offline cache, stream resolver, and server-side lyric aligner

## who

two github accounts, `BleedDev` and `cyxzdev`, publishing into `evi-wtf` org
`cyxzdev` owns store identity (`Cyxz.` package prefix, `cyxdev@proton.me`)
windows builds carry dev account name `Alica`

## supply chain

- spotify: catalogue, isrc, canvas
- apple music: artist art, editorial bios
- binimum: word-level lyrics (apple music ttml scrape)
- tidal: radio flag only
- own resolver: audio, 320 free, flac premium
- own aligner: `Evi Sync`, server-side

## aligner

`Evi Sync` is server-side, versioned (`version: 32`), revisioned, human reviewed, closed behind auth
client is a queue controller with 1.5 s poll and revision gate, no dsp or model in client
publicly `source:"evi"` never appears, every response is behind session

## posture

no dmarc, no caa, no hsts, spf `~all`, cloudflare in front of everything
debug env hooks left in release, two core versions in one installer, build paths with dev account name, ignored `id` parameter, `x-evi-pin` device pin

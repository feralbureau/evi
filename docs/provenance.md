# provenance

## metadata

spotify, every track carries spotify ids and isrcs

```
isrc       GBDUW0000053   USUYG1804321   FXR792600001
canvas     canvaz.scdn.co
licensor   7JGwF0zhX9oItt9901OvB5
```

canvas video comes from `canvaz.scdn.co`, licensor id is fixed in url

## artist art and bios

apple music, `/api/artist-art?name=` proxies mzstatic

```
GET /api/artist-art?name=Radiohead
  -> art from is1-ssl.mzstatic.com
  -> hero srcSet
  -> editorial bio
  -> appleId 657515
  -> cache-control: max-age=86400
```

strict name match, no ssrf surface, response only points at mzstatic

## lyrics

binimum, `source: "binimum"` maps to `lyrics-api.binimum.org` / `lyrics-storage.binimum.org`, apple music ttml scraper (`binimum/am-lyrics`)

```
GET /api/lyrics?title=Creep&artist=Radiohead
  -> source: "binimum"
  -> words[] per line with word boundaries
```

apple's alignment, ui labels it `Apple Music` with apple icon, evi only owns `source: "evi"`
binimum sits behind cloudflare 307 challenge

## tidal

radio flag only

```
mix.tidal-radio
```

no tidal catalogue, no tidal metadata

## imports

supported services from import sheet

```
spotify   apple music   deezer   youtube   soundcloud   last fm
```

`/api/import` is 401 without session, last.fm is separate oauth link (`/api/lastfm/status`)

## legacy youtube fields

```
video_id
hasvideo
thumbnail_id
```

`song.hasvideo && song.video_url` gates video toggle in client

## pipeline summary

```
catalogue + isrc + canvas   spotify
artist art + editorial bio  apple music (mzstatic)
lyrics (word level)         binimum (apple music ttml scrape)
lyrics (own, word level)    evi sync, server side, see docs/aligner.md
radio mixes                 tidal flag only
audio                       own resolver, /api/stream, 320 / lossless
```

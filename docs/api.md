# api

## public

```
GET /api/search?q=                  fixed 30 results, ignores limit/offset/page/cursor
GET /api/catalog/artists/{id}       full discography
GET /api/catalog/albums/{id}        all songs + isrc
GET /api/preview/{id}               30 s mp3, 128 kbps, 480 653 B, accept-ranges
GET /api/lyrics?id&title&artist&duration
GET /api/artist-art?name=           apple music art + bio, strict name match
GET /api/artist-meta?name=          apple music editorial bio
GET /api/flairs
GET /api/handle/availability
GET /api/native/update?bytes=       {"version":null}
GET /api/spotify/status             {"configured":true,"signedIn":false,"linked":false,"accountId":null}
GET /api/lastfm/status              {"configured":true,"linked":false,"username":null}
```

## session gated

```
GET  /api/profile/me
GET  /api/profile/banner            401
GET  /api/profile/banner-video      401
GET  /api/banner/storyboard         403
POST /api/import                    401 {"error":"Sign in to import playlists."}
POST /api/lyrics/sync               401 {"error":"unauthorized"}
POST /api/lyrics/colors             401
POST /api/lyrics/translate          401
POST /api/lyrics/report             401 {"error":"Sign in to report a bad word sync"}
GET  /api/stream/{id}               403
GET  /api/download/{id}             403
GET  /api/play/links                403, needs x-evi-pin
```

## gone

```
/api/embed/{id}         404
/api/tracks             404
/api/media/*            404
/api/lyrics/status      404
/api/lyrics/jobs        404
/api/lyrics/queue       404
/api/lyrics/quality     404
/api/lyrics/upgrade     404
/api/lyrics/align       404
/api/lyrics/evi         404
/api/lyrics/health      404
/api/lyrics/models      404
/api/lyrics/version     404
/api/lyrics/sources     404
/api/lyrics/stats       404
```

missing routes return next.js html 404, existing rejected routes return json

## catalog crawl

`/api/search` returns 30 results, ignores pagination

```
search(q)
  -> artist_id from each hit
  -> GET /api/catalog/artists/{id}     full discography
  -> GET /api/catalog/albums/{id}      songs + isrc
  -> GET /api/preview/{id}             30 s sample
```

the weeknd artist page is 19 414 B json

## client headers

```
user-agent      EviNative/0.2.2
cookie          aural_session
x-evi-quality   fast | 320 | lossless
x-evi-pin       only on /api/play/links
x-evi-offline   offline cache marker
```

## stream

```
GET /api/stream/{id}?quality={q}&direct=1
```

- `direct=1` resolve parameter, not redirect
- `&jamresolve=1` for jam sessions
- no session -> 403
- quality `smart` exists server-side, client never sends it

## download

no separate download endpoint, `/api/download/` fills `EVI_OFFLINE_DIR` from `/api/stream/{id}?quality=320&direct=1`

## update

```
GET /api/native/update?bytes={n}
-> {"version":null}
```

byte ranges are parsed, server returns full object anyway, client logs `server ignored the byte range`

## spotify and lastfm

```
/api/spotify/status   configured true, signedIn false, linked false, accountId null
/api/lastfm/status    configured true, linked false, username null
```

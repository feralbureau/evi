# recon

## assets

| asset | type | notes |
|---|---|---|
| evi.wtf | next.js app router | main product surface |
| img.evi.wtf | same next.js app | image cdn, identical 8834 b 404 |
| polar.evi.wtf | next.js | premium landing, 320 free / lossless paid |
| media.evi.wtf | wildcard | resolves, no distinct app |
| discord.gg/evi | discord | guild 1563121675942498414 |
| pub-3b61a58406354858b56dde7a628efc68.r2.dev | cloudflare r2 | binaries and manifests only |

## dns and hosting

```
ns        terry.ns.cloudflare.com, samara.ns.cloudflare.com
a         104.21.84.178, 172.67.195.116
mx        eforward1-5.registrar-servers.com
spf       v=spf1 include:spf.efwd.registrar-servers.com ~all
caa       none
dmarc     none
dkim      none
hsts      none
csp       frame-ancestors 'self' only
```

tls certs on ct: `*.evi.wtf`, `evi.wtf`, `img.evi.wtf`, `polar.evi.wtf`
issuers: gts we1 and lets encrypt e8/ye1/ye2/yr1/yr2

## server fingerprint

```
server                 cloudflare
x-running-request-id   present on every api route
vary                   rsc, next-router-state-tree, next-router-prefetch,
                       next-router-segment-prefetch
cf-cache-status        DYNAMIC
```

next.js app router, aligner endpoint lives in same deployment as site

## robots

```
content-signal: search=yes, ai-train=no, use=reference
disallow: /api/
user-agent: GPTBot, ClaudeBot, CCBot, ...
```

## builds

```
evi-desktop 0.1.29   30 964 736 B
  sha256 16501A5A10AFC5A85C15E5B15F44CF8B9021D83FF3ECD8528E4B2F5B12CB216E
  ua     EviNative/0.1.29

evi-lite v0.2.2      32 901 120 B
  sha256 848790A259F3378E531F4796991B966AE3AC03E40689BA17D9F367A9A832181C
  ua     EviNative/0.2.2 and EviNative/0.2.14
  note   two core versions inside one installer

evi linux 0.2.3      elf 35.6 mb, core 0.2.19
```

windows installers are nsis, inside is raw pe, `.text` is 18 mb, unpacks with 7z

## identity

build paths in 0.1.29 binary

```
C:\Users\Alica\.cargo\registry\...
C:\Users\Alica\.rustup\toolchains\...
```

linux builds

```
/home/runner/.cargo/...
/home/runner/.rustup/...
```

## github

```
org        evi-wtf            id 292860903  created 2026-06-11
repos      evi-desktop        uploader BleedDev  id 128993737
           evi-lite           uploader cyxzdev   id 228589244
```

`cyxzdev` matches store package prefix `Cyxz.` and support mail `cyxdev@proton.me`

## ms store

```
product id        9NW7GHVVWST5
publisher         Evi Team / 94101020
family name       Cyxz.Evi_xfz25zvq66zaa
support           mailto:cyxdev@proton.me
```

## discord

```
guild       1563121675942498414
vanity      discord.gg/evi
```

## premium

`polar.evi.wtf` is their own landing page, not polar.sh checkout

```
free        320 kbps
premium     lossless flac
```

matches `x-evi-quality: lossless` and `Lossless needs Evi Premium; you'll hear High` in binary

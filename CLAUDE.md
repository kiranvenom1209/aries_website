@AGENTS.md

# HSM Aries website

Public site + authenticated CMS ("Mission Control") for the HSM Aries student rover team (Hochschule Schmalkalden). Next.js 16 (App Router, Turbopack) with Payload CMS 3.88 embedded in the same app. React 19, TypeScript strict, plain CSS (no Tailwind, despite what `GEMINI.md` says).

**Read `knowledge/site-content-rules.md` before changing any copy, names, results, partners, legal pages or third-party scripts.** It holds team-set rules that are not derivable from code. Facts behind the copy (ERC 2026 results) live in `knowledge/`; check them with `python knowledge/erc-2026/verify.py`.

## Commands

```bash
npm run dev                 # http://localhost:3000 ; /admin = Mission Control
npm run devsafe             # same, after deleting .next (use when Turbopack cache is stale)
npm run lint
npm run test:int            # vitest, tests/int/**/*.int.spec.ts (jsdom; some tests boot Payload against DATABASE_URL)
                            # Windows: run from an uppercase drive path (D:\...). From d:\ vitest loads twice and every file fails with "reading 'config'"
npx vitest run --config ./vitest.config.mts tests/int/sitemap.int.spec.ts   # single file; add -t "name" for one test
npm run test:e2e            # playwright, tests/e2e; starts/reuses `npm run dev`
npm run test:layout         # overlap/cut-off check of every page at 360/768/1440 px + phone menu (~8 min on dev)
                            # LAYOUT_BASE_URL=https://hsmaries.space npm run test:layout checks the live site
npm run build
npm run generate:types      # after changing a collection/global -> src/payload-types.ts
npm run generate:importmap  # after adding/moving an admin component -> src/app/(payload)/admin/importMap.js
npm run seed                # idempotent curated content import (BOOTSTRAP_PUBLIC_CONTENT=true)
npm run media:responsive    # after adding/replacing any photo in public/media
```

Local setup: copy `.env.example` to `.env`, set `PAYLOAD_SECRET` (config throws without it), `npm ci`, `npm run seed`. Local DB is SQLite `hsm-aries.db`. Prettier: single quotes, no semicolons, trailing commas, width 100.

## Architecture

- `src/app/(frontend)/` — public pages. Each page sets metadata via `pageMetadata()` from `src/lib/seo.ts`. Per-page CSS lives in `styles/<page>.css`; don't put polish work in `styles.css`.
- `src/app/(payload)/` — Payload admin (`/admin`) and REST routes (`/api/*`, incl. `/api/forms`, `/api/health`). GraphQL is disabled in config.
- `src/app/*.xml`, `robots.ts`, `sitemap.ts`, `llms*.txt`, `feed.xml` — SEO/feed routes built from `src/lib/sitemap.ts`, `sitePages.ts`, `llms.ts`, `feed.ts`.
- `src/payload.config.ts` — collections (`News, Media, Gallery, Team, Sponsors, Downloads, FormSubmissions, Users`), global `SiteSettings`, custom admin branding from `src/admin/`. DB adapter is chosen at runtime: Postgres if the URL is `postgres(ql)://` (Pi or Netlify DB), else SQLite. Media goes to Netlify Blobs only on serverless hosts.
- `src/lib/hosting.ts` — `DEPLOY_TARGET=node` means self-hosted (Pi). Note `serverlessHost` is also true for any `NODE_ENV=production` that isn't self-hosted.
- `src/access/roles.ts` — two roles, `admin` and `editor`. Editors manage content; admins also manage users. Public reads use `publishedOrEditor` / `publicOrEditor`.

### CMS + code fallback (the key pattern)

Pages never depend on the DB being reachable. `src/lib/team.ts`, `news.ts`, `sponsors.ts`, `gallery.server.ts` query Payload and fall back to static data in `src/lib/fallbackTeam.ts` / `fallbackNews.ts` / `sponsors.ts` / `gallery.ts` on error or empty result. CMS records are normalized and merged over the fallback by slug/name. CI builds with an empty DB, so the built pages come from the fallback data and are refreshed at runtime (`revalidate = 300` on home, LEAP-One, Leap-2; `/team` is `force-dynamic`).

Consequences:
- News facts must be edited in **both** `src/lib/fallbackNews.ts` (what renders) and `src/seed/news.ts` (CMS seed), with the same prose. Slugs are stable; don't rename (they also feed legacy redirects in `next.config.ts`).
- Partner names/logos/links come from `src/lib/sponsors.ts`; the CMS only controls order and on/off.
- Crew rosters are code, not CMS: `src/lib/crews.ts` says who appears in which rover crew (`leapOneCrew`, `leapTwoCrew`), department and role; the CMS only supplies the profiles. `/team` is the hub (advisors, mentors, alumni); `/team/leap-one` and `/team/leap-2` render the crews via `src/components/CrewRoster.tsx`. New Leap-2 members are added to `leapTwoCrew` (the profile must exist in the CMS or `fallbackTeam.ts`). Roster order, leads and ranks are team-owned facts. Don't reorder or re-rank. `leap-one`/`leap-2` are reserved profile slugs.

### Crew pages and crew photos

- `src/lib/crews.ts`: `leapOneCrew` (historical, 8 departments with ERC records) and `leapTwoCrew` (7 departments; Drill & Manipulator folded into Mechanical). `CrewEntry` = `{ slug, role, lead?, primary?, rank?, name?, image? }`. An entry with `name` but no CMS profile renders as an unlinked tile (`PendingRosterPerson`): its `image` if set, else initials. Once a CMS profile with the same slug exists, the full linked card replaces it automatically. `crewMember(name, slug, image?)` builds such entries with role "Crew member". Departments support optional `subsystems` (rendered as blocks inside the department; currently unused, an example is commented in Leap-2 Mechanical).
- Rank insignia: LEAP-One shows each profile's own rank badge (`TeamMember.rankBadge`) at `primary` posts. Leap-2 has its own set (`LEAP_2_INSIGNIA`, `insignia` on the crew): a badge appears only where an entry carries `rank` and `primary`, and the commander's `ranks` are shown side by side. Leap-2 ranks are team facts (2026-12-13: Harsha Commander + Chief of Mission Control, Brahama Teja Mentor, Ayan/Priyam/Vighnesh/Rahul Captain); never infer one. The /team hub shows the Leap-2 Advisor and Mentor badges on the principal advisors and mentors.
- Department counts and "seven/eight departments" copy on the Leap-2 page are computed from the data. The hub (`/team`) counts crews with `crewHeadcount`.
- Crew photos: raw files go in `public/media/leap02crew/` (gitignored, never deployed: may contain GPS EXIF or HEIC). Process each one: view it, pick a 4:5 crop box around the face, run `node scripts/media/crop-crew-photo.mjs "<raw>" <slug> <left> <top> <width> <height>`. That writes `public/media/leap2-crew-<slug>.jpg` with metadata stripped. Then reference the path **literally and lowercase** in `crews.ts` (the responsive script only finds literal `/media/...` strings; the Pi's filesystem is case-sensitive) and run `npm run media:responsive`.
- HEIC: sharp's prebuilt build can't decode it. On Windows, decode through WPF in PowerShell: `Add-Type -AssemblyName PresentationCore`, `[System.Windows.Media.Imaging.BitmapDecoder]::Create(<stream>,'IgnoreColorProfile','OnLoad')`, re-encode with `JpegBitmapEncoder`, then crop the JPEG.
- Page-sitemap: `sectionSitemapResponse` lists exactly the `SITE_PAGES` URLs, so crew pages under `/team/` stay in the page sitemap while profiles go to the team sitemap.

### Gallery

- `/gallery` merges curated photos (`authoritativeGalleryImages` in `src/lib/gallery.ts`) with every CMS gallery photo (`src/lib/gallery.server.ts`). Photos are identified by file name without extension; a CMS re-upload saved as `name-1.jpg` counts as the same photo as `name`.
- The page orders photos chapter by chapter, each chapter's picks (`FEATURED_GALLERY_PHOTOS`, by file name) first. A chapter shows `GALLERY_PREVIEW` (8) photos and a "Show all N photos" button only when at least 3 would be hidden; hidden photos are not rendered until opened, and the lightbox still steps through all of them. The homepage rail uses the original, unordered list (first 6).

### Media

- Static assets are in `public/media`. `next/image` uses the custom loader `src/lib/imageLoader.ts`, which serves pre-built WebP variants from `public/media/r/` listed in `src/lib/responsive-manifest.json`. No image CDN. Anything not in the manifest (CMS uploads under `/api/media/file/`, SVGs) is served unchanged.
- Raw event dumps (`erc-2026/`), WordPress archives and private migration material are gitignored and must never be committed or deployed.
- 3D/turntable: `docs/cad-viewer.md`, `docs/rover-turntable.md`. Team profile import: `docs/team-profiles.md`.

## Rules that tests enforce

- Every new static page must be registered in `src/lib/sitePages.ts` or added to `NOINDEX_ROUTES`. Otherwise `tests/int/seo-coverage.int.spec.ts` fails.
- Nothing may contact a third party before consent: no Google Fonts, no CDN scripts, no un-gated embeds. A new third-party service needs a consent category in `src/components/ConsentManager.tsx`, a privacy-policy entry (`/datenschutz`, facts in `src/lib/legal.ts`), and a `CONSENT_VERSION` bump in `src/lib/consent.ts`. Videos go through `ExternalMediaEmbed`.
- Spelling: the next rover is exactly `Leap-2`; the previous one is `LEAP-One`.
- Layout: `tests/e2e/layout.e2e.spec.ts` scrolls every `SITE_PAGES` page (plus a news story and a profile) at phone, tablet and desktop width and fails on text that overlaps other text, sits under another element, runs off the screen edge, or makes the page scroll sideways; it also checks that every phone-menu link can be reached. Run `npm run test:layout` after any page, copy or CSS change; `.github/workflows/layout-check.yml` runs it on every PR into main. A new page is covered automatically once it is in `SITE_PAGES`. Decorative text belongs in `aria-hidden` elements, which the check skips.

## Deployment

Production runs on the team's Raspberry Pi, **not** Netlify (`netlify.toml`, `NETLIFY_SETUP.md` are legacy). A push to `main` triggers `.github/workflows/pi-build.yml` (arm64 build with `DEPLOY_TARGET=node`), and the Pi pulls and deploys it within minutes. **Every push to `main` goes live.** Never push without explicit approval for that push. Commit only when asked. Pi ops: `deploy/pi/README.md`, `deploy/pi/docs/runbook.md`.

`docker-compose.yml` is an unused Payload scaffold (it references MongoDB, which this project doesn't use).

## Other docs

- `GEMINI.md`: long change log of past overhauls. Useful history, but parts are outdated (Tailwind, SQLite-only).
- `OVERHAUL_SUMMARY.md`, `design/`: design specs and fidelity ledger.

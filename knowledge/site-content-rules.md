# Site content rules

Rules the team has set for the site's copy and for working on it. Each was stated by the
team or learned the hard way; none is derivable from the code. Longer implementation notes
live in `GEMINI.md`; this file is the short list to check before writing copy.

## Naming

- The next rover is written exactly **`Leap-2`** — this casing, with the hyphen — in
  source, prose, eyebrows, alt text and tests. No `LEAP-2`, `Leap 2`, `Leap Two`.
- The previous rover keeps **`LEAP-One`** (the organisers' sheet spells it `LEAPONE`).
- Leap-2 is never called "Project 02" (team decision, 2026-12-06): write `Leap-2`, also in
  uppercase labels and eyebrows (e.g. `NEXT / Leap-2`). LEAP-One may still be called Project 01.
- Team name in prose: `HSM Aries` / `HSM Aries.space`; on the ERC sheet: `HSM ARIES`.

## What is current status and what is history

- **The result line (team decision 2026-12-08, replaces the 12 September "17/124" wording):**
  `1st of 124 teams in ERC 2026 qualification (239.75/250) · 17th of 25 in the finals (1492.25/3000)`.
  Qualification and finals are two separate rankings and are always named separately. Never
  write "17/124" or "17th … from 124 teams": it mixes the finals place with the registration
  field. Compact stats: `1st/124` labelled qualification, `17th/25` (or `17/25`) labelled finals.
  The wording lives in `src/lib/ercResult.ts`; pages import it instead of retyping it.
- **Caveat on "1st of 124":** on ERC's official finals scoresheet ARES Project has the same
  qualification score, 239.75 (139.75 report + 100 video). The team chose "1st" on the basis of
  ERC's June qualification ranking. Never write "highest qualification score" or "sole first";
  inside detailed finals tables keep "joint-highest in the finals field".
- Leap-2 is in development; nothing may read "ERC 2026 QUALIFIED · #1 WORLDWIDE" as the present
  state. Qualification and finals are both past results, stated with their year.
- Result numbers: use only the figures in `erc-2026/hsm-aries-result.md`, in the wording
  given there. Mass is `−22 / 200`, not a "22-point penalty".

## What must not be invented

- No Leap-2 specifications, masses, dimensions, dates, budgets or target competitions.
  "ERC 2027" is unknown as of 2026-09-12. Leap-2 pages state requirements ("what it has
  to do"), never "how" or "by when"; specs are added as they are frozen by the team.
  Exception (2026-12-08): the progress tracker on `/leap-2` (`progress` in the page) may carry
  a date per phase, but only a date the team has fixed or reached. Until then the phase shows
  its status alone. Name the competition phase's event only once the team has entered it.
- Leap-2 page tone (2026-12-08): the page is read by sponsors. Keep the lessons from ERC 2026,
  but do not rank LEAP-One below other teams there ("nine teams took the full 200", "the
  lowest task score on the sheet"). State our own score and what Leap-2 does about it. The
  finals news story keeps the full comparison; it is a report.
- Events (`/events`; code list `fallbackEvents` in `src/lib/events.ts`, CMS collection `events`
  overlaid by slug; team facts as of 2026-12-08): status says what is true. "Registered" only
  once the entry is sent (Alpine Rover Challenge 2027: registered). ERC 2027 is listed as
  "Planned" at the team's request; it becomes "Registered" only when the team has entered.
  ERC 2027 dates are not announced; never fill in a guessed date: `dateNote` stays until the
  organisers publish them. Attendance only as counted ("50+" at the 18 Nov 2026 talk).
  Partner page "Upcoming events" lists upcoming events with `partnerVisibility`.
- Reach figures (`src/lib/reach.ts`, shown on `/partner`): measured numbers only, each with
  the date it was measured and its source; never estimates. An ERC audience figure only if
  the organisers publish it. A figure without value and date is not rendered.
- No ranks for scoreboard lines the site does not already rank without checking
  `erc-2026/scoreboard.json` first.

## Two sources for news, one truth

- `src/lib/fallbackNews.ts` is what the deployed site renders (Netlify only re-seeds the
  CMS when `BOOTSTRAP_PUBLIC_CONTENT=true`). `src/seed/news.ts` is the CMS copy. Any change
  to a story's facts goes into **both**, with identical prose. Only `fallbackNews.ts`
  carries the `scoreboard` array.
- Story slugs are stable and referenced from pages and tests; do not rename.

## Partners strip

- `src/lib/sponsors.ts` is the source of truth for partner names, logos and links; the CMS
  `sponsors` collection owns order and on/off. `getSponsors()` overlays the code list onto
  the database rows (matched by name or logo file), so a link added in code reaches the
  deployed site without re-seeding, and a sponsor switched off in the CMS stays hidden.
- Verified 2026-09-12: Hochschule Schmalkalden → hs-schmalkalden.de · Boehm Group →
  boehm-group.com · SICK → sick.com · **Skyforce Innovations** (Mumbai; the site used to say
  "Skyforce Drone Solutions") → skyforceinnovations.com · **Eviotec** (not "Eviotech";
  Schmalkalden, Carina Schrödel) — owns eviotec.de/.com but both are parking pages, so no
  link · **ODrive Robotics** → odriverobotics.com, logo from the official shop header;
  their branding page asks for a quick review of materials using the logo
  (info@odriverobotics.com) — the team should send that.

## Hosting

- The site runs on the team's Raspberry Pi (`deploy/pi`, kit `aries-host`), not on Netlify. A push to `main` builds on
  GitHub ("Build for the Pi") and the Pi deploys it within minutes – so every push to `main` goes live.
- The curated seed (`BOOTSTRAP_PUBLIC_CONTENT`) runs once on a fresh install only: it overwrites CMS edits of seeded
  items. Content changes after launch go through Mission Control, or into `fallbackNews.ts`/`news.ts` as before.

## Working on the site

- Per-page styling goes in `src/app/(frontend)/styles/<page>.css`; do not edit
  `styles.css` directly for polish work.
- After adding any photo to `public/media/`, run `npm run media:responsive` so
  `public/media/r/` and `src/lib/responsive-manifest.json` are regenerated.
- The pipeline must always emit a variant at the photo's own width (capped at 2560).
  Until 2026-09-12 it only emitted bucket widths *strictly below* the original, so a
  1920-px photo was never served larger than 1280 and 116 of 156 photos were being
  browser-upscaled — the cause of "everything looks low-res". Check with: every entry in
  the manifest must end in `min(originalWidth, 2560)`.
- Full-bleed heroes (`sizes="100vw"`) still fall short on 2× displays because the curated
  sources are capped at 2560; the ERC photos stored at 1920 can be re-exported at 2560
  from the raw files (mapping in `design/erc-2026-finals-manifest.json`, raws in the
  gitignored `erc-2026/` folder of the upload worktree).
- AI-generated imagery comes out at ~1672 px and is soft at native size; upscale it with
  Real-ESRGAN before use in a large slot (`scripts/media/upscale-low-res.mjs`) and label it
  as a treatment on the page. The home hero is one such image, chosen by the team; the
  earlier renders elsewhere were replaced by real photographs.
- Raw ERC material (HEIC/DNG originals, previews, manifests) lives in the gitignored
  `erc-2026/` folder in the upload worktree and is never committed.
- Run a dev server for live review of visible changes before asking for sign-off.
- **Never push to GitHub without explicit, per-push approval.** Approval for one push
  does not carry to the next. Commit only when asked.
- Open items that need the team, not a guess: the Impressum's responsible person (see
  below), the Scientific Payload lead ordering vs. rank on /team, replacement portraits for
  three members, an institutional mailbox.
- The preloader plays on the first full load of a browser session only (team decision,
  2026-09-28); reloads and client-side navigation skip it (`src/lib/intro.ts`).

## Legal pages, consent and analytics (added 2026-09-28)

- `/impressum` (§ 5 DDG, § 18 MStV) and `/datenschutz` (GDPR, § 25 TDDDG) are bilingual
  (EN default, `?lang=de`). Every fact they state comes from `src/lib/legal.ts`. Until
  `LEGAL.responsiblePerson` is filled in, both pages show a "to be confirmed" marker — the
  Impressum is not complete without a named natural person. Optional fields: `register`
  (only if HSM Aries is an e.V.) and `dataProtectionOfficer`.
- Google Analytics 4 (`G-QS9F1ZSDRM`, `src/lib/analytics.ts`) loads only after opt-in in the
  consent panel (`src/components/ConsentManager.tsx`). Nothing may contact Google or any
  other third party before consent: no Google Fonts, no CDN scripts, no un-gated embeds.
- A new third-party service (script, embed, font, pixel) needs three things before it ships:
  a consent category in `ConsentManager.tsx`, a row in the privacy policy's storage table
  and a section in `/datenschutz`, and `CONSENT_VERSION` bumped in `src/lib/consent.ts` so
  every visitor is asked again. Videos go through `ExternalMediaEmbed` (click to load).
- GA property settings the policy relies on: data retention 2 months (update
  `LEGAL.analyticsRetentionMonths` if changed), Google signals off, data processing terms
  accepted.

## Indexing (added 2026-09-28)

- Every static page must be registered in `src/lib/sitePages.ts` (sitemap + `/llms.txt`)
  or listed in `NOINDEX_ROUTES`; `tests/int/seo-coverage.int.spec.ts` fails otherwise.
  Pages use `pageMetadata()` with their own `path`. CMS news and team profiles reach the
  sitemap, `/feed.xml`, `/llms.txt` and `/llms-full.txt` on their own.

## Team messaging update — 12 September 2026 (result wording superseded 2026-12-08)

The 12 September "17th place, from a starting field of 124 registered teams" / "17/124" wording is
replaced by the result line above. Still valid: keep official finals and task-score denominators at
25 in detailed tables; ERC confirms the 124 entry count: https://roverchallenge.eu/teams/ .

The team describes this as its first ERC appearance, achieved without major sponsorship. Celebrate the debut, acknowledge existing partners, and frame Leap-2 as the next step. Avoid “not the finish we wanted”. Do not erase field results or score data.

Image-reference instructions belong in internal design notes, not public copy. Do not add decal-reference explanations, prompt history, generation-limit messages, or pending-render descriptions to the website. A short concept label is sufficient.

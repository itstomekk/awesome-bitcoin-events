# Awesome Bitcoin Events plan

## Goal

Keep the GitHub README as the canonical, contributor-editable event list; use the website as a derived browse/search/map view. Keep unverified discoveries separate from confirmed public listings.

## Current architecture

- [x] `README.md` is the source of truth for upcoming events.
- [x] `PAST.md` archives past events; `TO-VERIFY.md` holds discovery leads that lack an organizer-owned page.
- [x] GitHub issue forms support event submissions and corrections.
- [x] Astro builds the static site from the lists and deploys through GitHub Pages.
- [x] Every event link points at the organizer's own page, and `TO-VERIFY.md` holds the rest.
- [x] Recurring meetups are a tab on the home page. There is no separate `/meetups` page yet (planned, see priorities).

## Priorities

- [ ] Verify and promote qualified entries from `TO-VERIFY.md`; do not publish uncertain dates as confirmed events. Three leads remain: Bitcoin: A Competitive Advantage, Bitcoin MENA 2027, Origin Seoul 2027.
- [x] Technical SEO basics: canonical URLs, `og:url`, sitemap, `robots.txt` with Content-Signal, `og:image`, `llms.txt`, Markdown copy, absolute JSON-LD image URLs.
- [x] Generated pages (`src/lib/pages-model.js`): `/events/<slug>/` for every event, plus `/country/`, `/year/`, `/type/`, `/meetups/` and `/meetups/<region>/`. Each has its own title, description, canonical, JSON-LD and breadcrumbs; indexable pages also get a Markdown copy, a build-time OG card (`/og/...png`) and a sitemap entry. Events get a `.ics` file. Past events and archive hubs are indexable too (2026-12-30). A daily scheduled deploy keeps upcoming and past in step with the calendar.
- [x] Feeds: `/calendar.ics` (all upcoming events, subscribable), `/events.json` (whole list, CC0) and `/feed.xml` (Atom, next 50 events), linked in `<head>`, the Browse block and `llms.txt`.
- [x] Search engines (2026-10-29): Google Search Console URL-prefix property `https://awesomebitcoinevents.com/` (verified by `public/google13edf74c50675ea1.html`, keep it), Bing Webmaster Tools site (verified by the `msvalidate.01` meta tag in `BaseLayout.astro`, keep it), sitemap submitted to both, IndexNow key file in `public/`. Still to do: URL-inspection indexing request for the home page, and resubmit changed URLs to IndexNow after big list updates.
- [ ] Maintain reliable link health without deleting historical records automatically.
  - [x] Issue #26: replace the Belgian Bitcoin Embassy `/en/` URL with its working homepage, as approved by Tomek. Leave the two historical 404s and the slow/reachable meetup URLs unchanged.
- [ ] Keep list contributions simple and run `npm run check`, `npm test`, and `npm run build` before delivery.

## Operating rules

- `origin/main` is canonical for repository code and existing event records.
- Merge only genuinely missing local event leads; do not overwrite or duplicate records already represented on main.
- Keep discovery-only events in `TO-VERIFY.md` until their organizer-owned pages confirm details.
- Keep one table per year in `README.md` and `PAST.md`. Never add `### Month` headings: `npm run check` rejects them. The month belongs in the Date cell.
- Do not submit this Bitcoin-specific list to `sindresorhus/awesome`; its current contribution rules exclude blockchain-related lists.

## Captured

- [x] Renaissance Rodeo 2027 on Awesome Bitcoin Events: Verify and list event, publish graphic, queue post, contact organizer about discount (captured 2026-12-10).   @agent   done 2026-12-10   <!-- cap:cap-20261210-a06c -->

## Captured

- [x] ABE: every event page shows an image + related events as cards: All event pages show a hero image; missing share cards created; related events rendered as cards; deploy only on explicit yes (captured 2026-12-10).   @agent   done 2026-12-10   <!-- cap:cap-20261210-079f -->

## Captured

- [ ] ABE: Renaissance Rodeo action image + new Satlantis events: Rodeo page/card shows real rodeo action (hats, fire); new Satlantis bitcoin events verified and listed with full package; deploy only after yes. Next: scrape renaissance.rodeo images; query Satlantis API for unlisted events (captured 2026-12-10).   @agent   BLOCKED: cause not recorded   <!-- cap:cap-20261210-68f0 -->

## Captured

- [ ] ABE event poster alongside photos: Each event page shows a poster-style event graphic in addition to available photos, including Renaissance Rodeo. Next: Triage existing public history and resolve release gate; finish logo selection and publish only after clean history scan (captured 2026-12-11).   @agent   BLOCKED: Public-repo leak scan exited 1: 458 findings including historical local paths and email addresses; no push permitted.   <!-- cap:cap-20261211-fb41 -->

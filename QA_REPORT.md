# Beyond The Finance — pre-launch validation

## Verified in development

| Check | Result | Evidence |
| --- | --- | --- |
| Reproducible installation | Pass | Fresh archived source tree: `npm ci --offline --no-audit --no-fund` installed dependencies from the locked versions; then tests/build passed. |
| Automated tests | Pass | 17 tests: form validation, mocked form state/retry/timeout, authentic-review publication policy and SEO settings. |
| Production static build | Pass | Astro generated the homepage, campaign landing page and robots.txt; optimized source portraits generated as WebP. |
| Unconfigured build | Pass | Both pages noindex, no placeholder canonical or sitemap; landing form visible with submission disabled when Web3Forms is absent; homepage checklist links go to /start/. |
| Configured preview simulation | Pass | With a reserved .test origin and non-live form identifier, only the landing route rendered the four required form fields; preview remained noindex and had no sitemap despite the indexing flag. |
| Configured production simulation | Pass | Same test-only configuration with production mode: only homepage indexable, campaign page noindex, correct canonical and sitemap, linked schema and share image. |
| Static HTML integrity | Pass | Both pages: one H1, main landmark, skip link, unique IDs, valid anchor/ARIA/label targets, local links/assets and new-tab rel attributes. |
| Asset optimization | Pass | Responsive local WebP, dimensions and loading attributes, local WOFF2, inline SVG icons; no remote font stylesheets. |
| Social preview | Pass (local) | JPEG present, inspected locally at 1200×630; final owner approval and live link previews pending. |

The forms use test doubles for submissions. No actual Web3Forms request or email was sent. The site only acknowledges a provider-confirmed lead; incoming owner notifications are a Web3Forms dashboard setting, and visitor autoresponder must remain off. The production simulation uses a reserved test origin and intentionally invalid/non-live provider identifier, never real credentials. Nothing was deployed. These checks do **not** measure real rendering, interaction, accessibility conformance, delivery or Core Web Vitals.

## Repeatable local checks

```sh
npm ci
npm test
npm run build
npm run verify:build
```

For a deliberately unconfigured build:

```sh
npm run verify:build -- --expect-indexing=off --expect-forms=unavailable
```

After building with the approved Preview environment configuration:

```sh
npm run verify:build -- --expect-indexing=off --expect-forms=available
```

After building with the approved Production domain and indexing enabled:

```sh
npm run verify:build -- --expect-indexing=on --expect-forms=available
```

## Remaining browser and owner checks at final setup

A Chromium executable was not available in the development environment. Run these checks on the local site or a private Vercel preview before launch.

| Scope | Acceptance criteria |
| --- | --- |
| Homepage and /start | View at approx. 360px, 390px, 768px, 1024px and 1440px; no horizontal overflow, clipped or overlapping text, obstructed CTA, or broken portrait crops. |
| Navigation | Desktop side rail hover/focus and active-section highlight; no normal-height scrollbar; mobile menu open/close, Escape, Tab/Shift+Tab, correct focus, scroll lock, target anchor and sticky CTA behavior. |
| Accessibility and motion | Visible keyboard focus, accessible names, seamless marquee loop with pause/resume, hover and scroll reveal effects, native FAQ expansion, readable contrasts, reduced-motion behavior, screen reader landmarks/labels. |
| Forms | Check all homepage checklist links open /start/ while booking remains direct; real approved submission on /start/, required-field focus, invalid email/phone/interest, sending/error/retry and success state; no duplicate submission or forced redirect; confirm the owner's lead notification and submission record; no automatic visitor email; confirm the checklist fulfillment plan before launch. |
| External links | Calendly booking, email, telephone, Instagram, LinkedIn and source-review links open as expected. |
| Production | Correct real canonical URL/domain and Indexing settings, sitemap only homepage, robots and OG/Twitter image reachable, live privacy/claims and service scopes approved; dependency audit reviewed. |
| Launch | Owner explicitly approves production deployment; test HTTPS and preview before release, then verify live submissions, Search Console and post-launch Core Web Vitals. |

See [REFINEMENT_CHECKLIST.md](./REFINEMENT_CHECKLIST.md) for the authoritative launch checklist and PR tracking.

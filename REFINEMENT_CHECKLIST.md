# Beyond The Finance — refinement and launch tracker

Approved: premium editorial, hybrid desktop rail/mobile header, visitor-first order, balanced animation, Cormorant Garamond + Inter, existing landing layout, mandatory name/email/phone/interest, on-page submission confirmation with optional Calendly; owner-only lead notifications, advanced SEO, existing service areas subject to verification, Vercel production later.

## Development milestones (one PR at a time; latest master)

- [x] Audit existing repository.
- [x] Apply approved Royal Blue & Antique Gold palette (#12233F, #315B82, #C39B4A, #E4CF9C, #F7F5EF); accessible darker gold for small text.
- [x] Refine editorial typography, hero, cards, responsive statistics and consistent token usage.
- [x] Reorder homepage around the visitor journey, retaining the existing sections.
- [x] Navigation, accessibility and unified scroll effects.
- [x] Reusable lead form, mandatory field validation, optional Calendly booking, honest email follow-up copy (locally verified; PR #4 merged).
- [x] Remove invented public reviews, support explicitly approved authentic reviews and honest fallback content (PR #5 implementation).
- [x] Optimize photos, fonts, icons and page-specific scripts (locally verified; PR #6).
- [x] Advanced technical SEO: canonical, sitemap, robots, share metadata, structured data and index policy (locally verified in development, preview and production configurations; PR #7).
- [x] Clean install, full local build and automated/static smoke checks on both routes (PR #8; 17 tests; see QA_REPORT.md).
- [x] Restore simpler five-section rail from the earlier design, continuous service-area marquee with pause control, clearer motion, and a single checklist funnel at /start/; direct booking remains separate.
- [ ] Real desktop/mobile browser and assistive technology checks — deferred to final setup; local Chromium executable unavailable.

## Final deployment and configuration — deliberately deferred

The owner confirmed that no Vercel project has been created yet. Development PRs can merge to master; **do not initiate production deployment until the owner authorizes launch**. These tasks must be completed or explicitly accepted by the owner before going live.

### Hosting, environment and domain

- [ ] Confirm a host/plan that permits commercial lead generation; Vercel Hobby is non-commercial only. Connect the approved project to the repository and review Astro build command, output directory and production branch settings.
- [ ] Create/verify Web3Forms form for the approved owner mailbox and leave visitor autoresponder disabled. Configure `PUBLIC_WEB3FORMS_ACCESS_KEY` in approved hosting environments (never committed; separate test form/key recommended). Review spam/abuse controls.
- [ ] Configure local environment for owner-approved integration testing; use `.env.example` without committing real values.
- [ ] Confirm actual production URL/domain. Set `PUBLIC_SITE_URL` to its HTTPS origin; verify canonical, sitemap, robots and share metadata. Keep `PUBLIC_ENABLE_INDEXING=false` in Preview; set it to true in Production only after launch approval.
- [ ] Verify DNS, HTTPS, redirects and preview versus production indexing behavior.

### Form delivery and booking

- [ ] Submit a fictional test lead on /start/. Verify the provider records all four fields, the owner receives the configured lead notification, no automatic email is sent to the visitor, and mandatory validation and failure/retry behavior work.
- [ ] Owner supplies/approves the Money Clarity Checklist and confirms how requests will be fulfilled. No PDF is present in the repo and no auto-delivery is implemented; on-page confirmation only acknowledges receipt of the request.
- [ ] Verify missing-configuration preview (visible fields, disabled submission), successful confirmation, optional Calendly link, and actual booking availability.
- [ ] Confirm final privacy copy, consent/analytics settings and approved contact information. Do not enable tracking until approved.

### Content, compliance and final quality

- [ ] Owner confirms authorized service areas, professional title/affiliation and permissible claims; verify all displayed community and client numbers.
- [ ] Keep the fallback testimonials section unless authentic reviews, owner/firm approval and written client permissions are available. Check any supplied ratings and attribution.
- [ ] Owner approves the branded 1200×630 social preview image. Verify absolute Open Graph/Twitter image URLs in live sharing tools.
- [ ] Review both pages in a real browser on desktop and mobile; keyboard/screen reader navigation, reduced motion, seamless marquee animation and pause/resume, hover and reveal animations, compact desktop rail, form states, links, image sizing, and no horizontal overflow. Earlier local Chromium could not launch; mocked tests do not replace this check.
- [ ] Repeat clean install, all tests, configured production build and final real-browser preview smoke tests. Review dependency audit, SEO metadata, performance, external links and asset loading. Local clean install and static checks already passed.
- [ ] Obtain owner approval for production deployment and verify live site and form delivery.
- [ ] Post-launch: verify Google Search Console ownership, submit sitemap, review indexing and real Core Web Vitals.

## PR history

- PR #1: design system and homepage layout — merged to master.
- PR #2: navigation — merged to the original design feature branch.
- PR #3: corrective navigation milestone — merged to master.
- PR #4: reusable lead forms and honest delivery states — merged to master; live provider and delivery checks deferred to final launch.
- PR #5: verified-review readiness and non-testimonial fallback — merged to master.
- PR #6: local fonts, Astro image optimization and build-time icons — merged to master.
- PR #7: production-domain SEO policy, metadata and social preview — merged to master.
- PR #8: final local build integrity checks and QA report — development closeout.
- PR #9: restore compact navigation and continuous marquee, strengthen motion, and route checklist requests to the standalone landing page.
- PR #10: align lead-capture confirmation with owner-only notification, document Web3Forms setup and launch prerequisites.
- Subsequent PRs target the latest master and are opened one at a time.

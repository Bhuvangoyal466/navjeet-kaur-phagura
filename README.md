# Navjeet Kaur Phagura — Beyond The Finance

A responsive Astro single-page website built from the supplied project brief.

## Run locally
1. Install Node.js (LTS).
2. Run `npm install`.
3. Run `npm run dev` and open the local URL Astro prints.
4. Run `npm run build` to create the production site in `dist/`.

## Edit site details
All contact details, links, labels, stats, optional integrations and the form endpoint live in `src/config/site.js`.

## Replace assets
- Headshot: add the approved image at `public/images/navjeet.jpg` (or update `site.headshot`).
- Checklist: add the approved PDF at `public/files/money-clarity-checklist.pdf` (or update `site.checklist.url`).
- Social preview: add `public/og-image.jpg`.
- Favicon: replace `public/favicon.svg` if desired.

## Connect the lead form
Set `site.formEndpoint` in `src/config/site.js` to a secure endpoint that accepts URL-encoded POST data. Until then, the form uses demo mode and logs submissions to the browser console; it does not persist leads.

## Analytics
Meta Pixel and analytics scripts are intentionally disabled. Add the relevant IDs to `metaPixelId` or `analyticsId` only after owner approval and compliance review.

## Placeholders
Search the project for `PLACEHOLDER`. Confirm all assets, domain, form endpoint, compliance disclaimer, privacy/consent wording and product-topic wording before launch.

## Deploy
Push to Git and import into Netlify or Vercel. Build command: `npm run build`; output directory: `dist`. Configure the custom domain and HTTPS, update `siteUrl` and robots/sitemap domain, then run Lighthouse and the QA checklist.

## Important
This project is a technical implementation, not legal, tax, investment or compliance advice. The owner must obtain Experior compliance approval for the disclaimer, privacy notice, consent language, statistics and topic lists before publishing.

## Build verification note
The source tree and configuration are included in the handoff. Dependency installation/build could not be completed in the creation environment because the npm registry request timed out and the packages were not cached. Run `npm install` locally, then `npm run build`; resolve any package/network issues before deployment.

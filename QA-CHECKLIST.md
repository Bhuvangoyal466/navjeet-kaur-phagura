# Launch QA checklist

## Responsive
- [ ] Test 320, 375, 414, 768, 1024, 1280, 1536 and 1920px widths.
- [ ] No horizontal scrolling; mobile hero copy is not clipped.
- [ ] Sticky CTA does not cover the checklist form; test safe-area inset on iOS.

## Functionality
- [ ] All booking links open Calendly in a new tab with `rel="noopener"`.
- [ ] Email, phone, Instagram and LinkedIn links work.
- [ ] Form validates on blur and submit; first invalid field receives focus.
- [ ] Honeypot silently drops submissions.
- [ ] Demo mode logs to console only; connect a real endpoint before collecting leads.
- [ ] Success state links to the checklist and prefilled Calendly booking.
- [ ] Mobile menu opens/closes by button, link and Escape; keyboard focus remains in menu.

## Content and compliance
- [ ] Confirm all contact details, statistics and profile links.
- [ ] Add owner-approved headshot, checklist PDF and social preview image.
- [ ] Confirm family/business topic lists with Experior compliance.
- [ ] Approve licensing/affiliation disclaimer, privacy and CASL consent wording.
- [ ] Replace domain and form endpoint placeholders.
- [ ] No testimonials, ratings, unsupported claims, or mental-health references.

## Quality
- [ ] Test keyboard-only and screen-reader form flow.
- [ ] Test with JavaScript disabled; page content should remain readable.
- [ ] Test reduced-motion preference.
- [ ] Run `npm run build`; inspect browser console and network requests.
- [ ] Run Lighthouse on production URL; verify performance, accessibility, best practices and SEO.
- [ ] Test Chrome, Safari/iOS, Firefox and Edge.

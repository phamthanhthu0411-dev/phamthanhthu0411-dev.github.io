# QA checklist

## Checked automatically on every push

- [x] Data: same keys in both languages, valid years, unique ids, known tags, agreed career dates
- [x] Unpublished work cannot carry a DOI or a journal name
- [x] Banned phrases (blocks the deploy)
- [x] Email addresses, phone numbers, ID numbers and street addresses (warning, review by hand)
- [x] Alt text, field labels, heading order, one h1, duplicate ids, names of links and buttons
- [x] Contrast of 16 colour pairs, WCAG AA
- [x] Only opacity and transform are animated, and reduced motion is handled
- [x] Meta description, OpenGraph, share image, JSON-LD `Person`
- [x] Internal links, including the repository subpath

A pattern search cannot recognise every private detail. Read each page once before the first release.

## By hand, before the first release

- [ ] Items under “To confirm” in `content/COPY_NOTES.md`
- [ ] Email added in `data/contact.json`; the form opens an email app with the right address
- [ ] Read both languages from start to finish
- [ ] Keyboard only: skip link, menu, filters, interactive modules (see `INTERACTIVE_SPEC.md`), form
- [ ] Screen reader: filter count and “Copied” are announced
- [ ] Zoom to 200% and view on a real phone
- [ ] CV: save as PDF in both languages from Chrome and Safari

## After the first deploy

- [ ] Every page opens, and the language switch stays on the same page
- [ ] A made-up address shows the 404 page
- [ ] The shared link shows its picture and title
- [ ] “Enforce HTTPS” is on in Settings > Pages

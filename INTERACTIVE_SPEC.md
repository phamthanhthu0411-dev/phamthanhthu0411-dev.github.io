# Interactive modules

Plain HTML, CSS and JavaScript. No framework and no network request, so everything runs on GitHub Pages at any path. Markup is in `src/components/interactive/`, behaviour in `src/scripts/` (one ES module each), styles in `src/styles/interactions.css`.

**Rule for every module:** the content is in the HTML first. Without JavaScript, all stages, all three project views, both translations and the APA citation can still be read.

## 1. TrajectoryExplorer

Home page. Props: `lang`. Data: `data/trajectory.json`.

| Key | Action |
|---|---|
| Tab | Enters the chart at one stage, then goes on to the open panel |
| Left, Right | Previous or next stage by year |
| Up, Down | Nearest stage in the strand above or below |
| Home, End | First or last stage |
| Enter, Space | Opens or closes the stage |
| Escape | Closes the panel and returns focus to its stage |

- From 1100px: a chart with one row per strand, and lines for the connections. Narrower: an accordion in order of time, where Up and Down also move by one stage.
- Stages are buttons with `aria-expanded` and `aria-controls`. Opening one announces its text politely. The lines are decorative; the panel states every connection in words.

Data: `strands[{ id, rows, title }]`, `nodes[{ id, strand, row, start, end, title, body }]`, `links[{ from, to, why }]`.

## 2. LensToggle

Research page. Props: `lang`. Views: plain language, methodology and tools, ethics and reflexivity.

- Native radio buttons, so Tab and the arrow keys work as people expect.
- Works together with the theme and year filters. The chosen view is announced.
- Data: `summary` is the plain view; `lenses.method` and `lenses.ethics` in `data/projects.json`. Every project with `research: true` needs all three in both languages. Only those projects are listed on the Research page.
- Write only what was really done. If a detail is confidential, say so.

## 3. CitationPopover

Research page. Props: `output`, `lang`.

- Opens a small dialog that does not block the page. Focus goes to the format choice: APA 7th or BibTeX.
- One button copies the citation shown. The result appears in an `aria-live="polite"` line. If the browser blocks copying, the text is selected instead.
- Escape and Close return focus to the button. A click outside, or moving focus away, also closes it. Only one is open at a time.

## 4. CvControls

CV page. Props: `lang`, `sections`. Checkboxes show or hide sections. Printing gives exactly what is on screen. Printing is off while nothing is selected. The number of sections shown is announced.

## 5. FitCheckDrawer

Contact page. Props: `lang`. A native `<dialog>`: focus stays inside, Escape closes it, and focus returns to the opener. Answers are not stored or sent.

- Research and translation lead to the form with the subject filled in.
- Study participants are sent to the team that holds their data.
- A request for support never leads to the form. It says kindly that no counselling is offered, points to local professionals, and gives emergency numbers. Check those numbers once a year. The same message, without the numbers, is on the page itself for visitors without JavaScript.

## 6. Language choice

`i18n.js` stores one value, the language chosen, in the visitor’s own browser. It is used only to open the home page in that language next time.

## 7. Motion & A11y Guard

- Only `opacity` and `transform` may move, for 180ms (`--move`), and only after an action.
- With `prefers-reduced-motion: reduce`, `--move` in `design/tokens.css` becomes 0 and smooth scrolling is off. Changing the system setting takes effect at once.
- `scripts/audit-build.mjs` stops the deploy if any other property is animated, if keyframes appear, or if the reduced-motion rule is removed.
- Controls are at least 44px high (inline text links excepted), with a 3px focus ring.

## Tested

In Chrome at 375, 720 and 1280px, in both languages: every key above, dragging, focus return, announcements in the page, copying, reduced motion, no JavaScript, and no sideways scrolling.

Not tested yet: Safari, Firefox, and a real screen reader (NVDA or VoiceOver).

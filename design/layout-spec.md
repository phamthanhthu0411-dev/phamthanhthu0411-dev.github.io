# Layout and component specification

Values live in `design/tokens.css`. This file says how to use them.

## Principles

1. Calm before clever: ivory paper, charcoal text, one accent colour per element.
2. Sage means “you can act on this” (links, buttons, selected filters). Slate means “this is information” (dates, methods, focus ring).
3. Serif for headings only. Sans for text, dates, tables and controls.
4. Motion only answers an action, uses opacity and transform, and stops under reduced motion. Nothing waits for scrolling to appear.

## Page grid

| Width | Behaviour |
|---|---|
| over 900px | Content up to 1160px. Hero in two columns, lists in two columns (title left, description right). |
| 641–900px | Hero stacks, picture below text. Lists stay in two columns. |
| up to 640px | One column. The menu wraps to its own row and scrolls sideways if needed. |

Text lines are at most 65 characters. Sections are separated by `--s6`.

## Contrast (WCAG AA, checked in CI)

Text pairs need 4.5:1. Control borders need 3:1. `--line` is decorative and must never be the only sign of a control.

## Components

### PublicationCard
Props: `output`, `lang`.
Order: status, description or title, provisional note, APA citation, citation popover.
Rules: status is always a word, never colour alone. An untitled work shows a description in square brackets, following APA. DOI appears only when `status` is `published`.

### MethodTag
Props: `id`, `lang`. A label, not a control: slate text, no border, no hover state. Unknown ids fail validation.

### TimelineEntry
Props: `item`, `lang`. Columns: years, title and role, organization. Missing years stay empty and are never guessed. Rows do not split across printed pages.

### LanguageSwitch
Props: `lang`, `page`. A real link to the same page in the other language, written in that language, with `lang` and `hreflang`. Minimum height 44px. Works without JavaScript.

### Interactive modules
See `INTERACTIVE_SPEC.md`.

### Filters
Theme: buttons with `aria-pressed`. Year: native select. The result count is a live region. Without JavaScript, the controls are hidden and every project is shown.

## Print (CV)

A4, 16mm margins, white background, black text. Menu, footer, language switch and buttons are removed.

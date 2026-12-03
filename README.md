# Portfolio

Personal portfolio for Josiah Yule, served from `docs/` via GitHub Pages at [www.josiahyule.ca](https://www.josiahyule.ca).

## Structure

- `docs/index.html` holds the whole site: hero, work, services, about, contact
- `docs/portfolio.css` / `docs/portfolio.js` hold the styles and behaviour. The page is fully readable with JavaScript off; the script sets the footer year, runs the hero's resize handle and its live tags, draws the measured gaps and screenshot sizes, and handles form validation and sending.
- `docs/fonts/` holds self-hosted variable fonts: Archivo (Latin, weights 100 to 900, widths 62% to 125%) for everything people read, and Martian Mono for measurements and values.
- `docs/work/<id>/index.html` are redirect stubs for the retired case-study URLs. Each one sends old links to its project on the home page (for example `/work/logodesign/` goes to `/#claros`).

There is no build step. Everything is static and edited by hand.

## Design system

The idea: I design the site and I build it, so nothing is lost between the two. The page shows both states at once.

Two colours, each with a job. Ultramarine (`#2323C8`) is the built thing: headings, links, screenshots' frames, the contact band. Redline pink (`#D30D44`) is the design behind it, drawn the way a design tool draws measurements. Pink appears only on spec marks: the hero's selection box, the hex values on the staffing brand sheet, the measured gaps between projects, and the selection box on a screenshot you point at. Keep it out of everything else, or it stops meaning "spec". The sheet is a cool drafting white (`#EDEFF4`), not paper. Colour tokens live at the top of `portfolio.css`, with their contrast ratios.

One family, two widths. Archivo at 125% width and weight 800 is the display voice (hero, project titles, contact). The Services line uses the same width at weight 300, the opposite end of the family. Everything else is Archivo at normal width. Martian Mono is only for real measurements.

The hero is the headline set twice: "I design websites," as outlined type inside a pink selection box with corner handles (the draft), then "then I build them." in solid ultramarine (the build). The two tags read the draft line's real width setting and pixel size from the page.

The signature move is that hero behaving like a text layer in a design tool. On load (a CSS animation in `portfolio.css`), the box appears around the line at Archivo's narrowest width, 62%, and the line stretches out to 125% while the tags count up with it; then the second line fills in solid from left to right. Afterwards the white handle on the box's right edge can be dragged to stretch the line by hand. It is a real slider (`role="slider"`), so arrow keys, Page Up/Down, Home and End work too. Archivo is a variable font, so every width in between is real type. With reduced motion the page starts finished; without JavaScript the handle is hidden and the headline is simply shown.

The spec marks that stay on the page: the gap between projects is drawn in the left margin with its size in pixels, and pointing at (or tabbing to) a screenshot selects it with a pink box and its measured size. Every number is read from the live page with `getComputedStyle` and `getBoundingClientRect`.

Everything sits on one 12-column grid. One deliberate break, used twice in mirror image: the staffing homepage is pulled up over the bottom-left of its brand panel, and the Claros screenshot over the bottom-right of the seal panel, so each brand and the site built from it read as one piece.

## Editing projects

Projects live in the `#work` section of `docs/index.html`. Each is an `<article class="project">` with a `project__title` (the client's name), a one-line `project__meta` (what it is and what it runs on), its pictures, and a `project__body` paragraph.

- Every screenshot is an `<a class="shot">` linking to the site, with a `shot__tag` in its corner naming it. The staffing shots link to the isl-sandbox previews on GitHub Pages until the new sites launch.
- `.brand-panel` is the staffing brand sheet: each brand's logo (a transparent PNG used as a CSS mask, `logo-isl.png`, `logo-as.png`, `logo-ads.png`), its colours with their hex values, and its build flag. The values come from `src/brands/*.js` and `src/styles/tokens.css` in the isl-sandbox repo; update them here if they change there. `.staffing__lead` is the homepage overlapping the panel and `.staffing__more` the row of three below.
- `.seal-panel` is the Claros seal on the ultramarine panel. The seal (`claros-seal-1400.webp`) is a transparent image used as a CSS mask, so it takes the panel's text colour. `logo-cover.jpg` is the 3000px source it was cut from (it is a PNG despite the extension).
- `.wwhra` is a brief: a smaller screenshot with a smaller title (`project__title--brief`) beside the text.

Screenshots should be WebP, ideally with an 800w and 1600w variant matching the `srcset` used by the staffing lead shot (the smaller staffing shots use 800w and 1200w). The Claros and Westwood Hills screenshots only exist at 800w so far. The headshot files are no longer shown on the page; `headshot-800.webp` is still referenced by the structured data in `<head>`. `og-image.png` is the share image, a 1200 by 630 capture of the hero.

## Local preview

```sh
cd docs && python3 -m http.server 8000
```

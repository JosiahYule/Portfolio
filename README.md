# Portfolio

Personal portfolio for Josiah Yule, served from `docs/` via GitHub Pages at [www.josiahyule.ca](https://www.josiahyule.ca).

## Structure

- `docs/index.html` holds the whole site: hero, work, services, about, contact
- `docs/portfolio.css` / `docs/portfolio.js` hold the styles and behaviour. The page is fully readable with JavaScript off; the script sets the footer year, measures the hero's draft line, runs the Specs switch, and handles form validation and sending.
- `docs/fonts/` holds self-hosted variable fonts: Archivo (Latin, weights 100 to 900, widths 62% to 125%) for everything people read, and Martian Mono for the measurements in the spec layer.
- `docs/work/<id>/index.html` are redirect stubs for the retired case-study URLs. Each one sends old links to its project on the home page (for example `/work/logodesign/` goes to `/#claros`).

There is no build step. Everything is static and edited by hand.

## Design system

The idea: I design the site and I build it, so nothing is lost between the two. The page shows both states at once.

Two colours, each with a job. Ultramarine (`#2323C8`) is the built thing: headings, links, screenshots' frames, the contact band. Redline pink (`#D30D44`) is the design behind it, drawn the way a design tool draws measurements. Pink appears only on the hero's draft line and in the spec layer; keep it out of everything else, or it stops meaning "spec". The sheet is a cool drafting white (`#EDEFF4`), not paper. Colour tokens live at the top of `portfolio.css`, with their contrast ratios.

One family, two widths. Archivo at 125% width and weight 800 is the display voice (hero, project titles, contact). The Services line uses the same width at weight 300, the opposite end of the family. Everything else is Archivo at normal width. Martian Mono is only for real measurements.

The hero is the headline set twice: "I design websites," as outlined type inside a pink selection box with corner handles (the draft), then "then I build them." in solid ultramarine (the build). The tag under the box shows the draft line's real width and height, measured by the script, so it changes with the window.

The signature move is the **Specs** switch (in the header, and repeated in the hero). Turned on, it draws the page's own design specs over the live page: the twelve grid columns, the font, weight, width, size and line height of each tagged heading and paragraph, the pixel size of each screenshot, and the space between blocks. Every value is read from the live page with `getComputedStyle` and `getBoundingClientRect`, so the layer can only show what was built. Tag an element with `data-spec="type"` (type spec), `data-spec="size"` (dimensions), or `data-spec-gap` (draws the space above it, measured from its previous sibling). Without JavaScript the switches and the hint are hidden, because they would do nothing.

Everything sits on one 12-column grid. Two deliberate breaks: the staffing gallery runs off the right edge of the screen because it is three sites, not one; and the Claros screenshot is pulled up over the bottom of the seal panel so the mark and the site it grew into read as one piece.

## Editing projects

Projects live in the `#work` section of `docs/index.html`. Each is an `<article class="project">` with a `project__title` (the client's name), a one-line `project__meta` (what it is and what it runs on), its pictures, and a `project__body` paragraph.

- Every screenshot is an `<a class="shot">` linking to the live site, with a `shot__tag` in its corner naming the address.
- `.gallery` is the three staffing sites: one large, two stacked.
- `.seal-panel` is the Claros seal on the ultramarine panel. The seal (`claros-seal-1400.webp`) is a transparent image used as a CSS mask, so it takes the panel's text colour. `logo-cover.jpg` is the 3000px source it was cut from (it is a PNG despite the extension).
- `.wwhra` is a brief: a smaller screenshot with a smaller title (`project__title--brief`) beside the text.

Screenshots should be WebP, ideally with an 800w and 1600w variant matching the `srcset` used by the staffing entries. The Claros and Westwood Hills screenshots only exist at 800w so far. The headshot files are no longer shown on the page; `headshot-800.webp` is still referenced by the structured data in `<head>`. `og-image.png` is the share image, a 1200 by 630 capture of the hero.

## Local preview

```sh
cd docs && python3 -m http.server 8000
```

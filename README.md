# StaneAI Website

A responsive, premium dark-theme landing page for StaneAI, built with plain HTML, CSS, and vanilla JavaScript.

## Contents

- `index.html` — page structure, metadata, company story, services, product vision, contact and GitHub profile
- `style.css` — responsive layout, advanced CSS motion, animated product illustrations and reduced-motion support
- `script.js` — mobile navigation, scroll reveals, animated metric counters and dynamic copyright year
- `intro.js` — logo animation in the homepage illustration, loaded once per session when it comes into view
- `fx.js` — motion layer: headline reveals, scroll progress, parallax, tilt cards, magnetic buttons
- `blog/` — articles; each post is a self-contained `blog/<slug>/index.html`
- `assets/` — local images, icons and fonts. Font licences are in `assets/fonts/`

## Run locally

No build step, backend, database, authentication, package manager, or paid library is required.

### Option 1: Open directly
Double-click `index.html` to open it in your browser.

### Option 2: Run a local server (recommended)
Open a terminal in this directory and run:

```bash
python -m http.server 5500
```

Then visit <http://localhost:5500>.

## Before publishing

1. Contact emails are set to `contact@staneai.in` and `support@staneai.in`.
2. Company figures and positioning are based on the details supplied for this website. Verify that the "10+ mobile apps in progress" and "5+ US clients in pitching" statements remain accurate before publishing.
3. Add local images or brand assets to `assets/` and reference them using relative paths.

## Motion and accessibility

- Animated hero orbits, floating interface panels, subtle background glow, service illustrations, product mockups, reveal-on-scroll and count-up metrics.
- Mobile navigation supports click, Escape, and closes after selecting a link.
- `prefers-reduced-motion` is respected to reduce motion for visitors who request it.
- Layout adapts for mobile, tablet and desktop screens.

## Inline head script and the CSP hash

Each page includes the same inline script to guard against framing. Its Content-Security-Policy
authorizes the exact script text through a SHA-256 hash in `script-src`. When editing this guard,
update the hash on each affected page. Fonts and scripts load from the site's own assets.

## Notes

- Product mockups are CSS illustrations, not screenshots of launched apps.
- No client names, customer logos, testimonials, revenue figures or unprovided achievements are claimed.
- Hosted on GitHub Pages at https://staneai.in (custom domain set via `CNAME`).

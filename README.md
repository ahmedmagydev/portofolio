# Ahmed Magdy — Portfolio

Personal portfolio of Ahmed Magdy, Senior Odoo & Python Developer.

A static site (HTML, CSS, vanilla JS) — no build step.

- `index.html` — page layout and content
- `css/style.css` — styles
- `js/projects.js` — project catalogue (edit here to add a project)
- `js/projects.ar.js` — Arabic titles and descriptions for each project
- `js/i18n.js` — Arabic translations of the page text (English is the default, in `index.html`)
- `js/main.js` — filters, search, counters, navigation

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

## Deploy

Works as-is on GitHub Pages: Settings → Pages → Deploy from branch `main`, folder `/ (root)`.

## Cache busting

CSS and JS links in `index.html` carry a `?v=` stamp. Bump it on every
release so returning visitors get the new files instead of cached ones:

```bash
V=$(date +%Y%m%d%H%M); sed -i -E "s/\?v=[0-9]+/?v=$V/g" index.html
```

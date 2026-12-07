# Eliza's academic website

Static site for GitHub Pages. No build step.

## Preview

From this folder run `python3 -m http.server 8080`, then open <http://localhost:8080>.

## Updating content

Everything is plain text in `index.html`.

- **News:** add an `<li>` at the top of the News panel; the panel scrolls.
- **Publications:** copy an `<li class="pub">` block. `data-sets` controls the topic plot and filters; the allowed values are `vis llm scale access study health`. The plot and its description rebuild themselves.
- **Figures:** each `.pub-fig` link has a `data-figs` list (`src`, `label`, `cap`, `w`, `h`) shown in the enlarged viewer. The buttons under a figure switch between them.
- **Research:** each `<article class="card">` has a mockup drawn in HTML and SVG. Their content is illustrative, not research data.
- **BibTeX and abstracts:** written inside each publication block.
- **CV:** replace `files/eliza.pdf`.
- **Icons:** the profile buttons and timeline use the Font Awesome files in `vendor/font-awesome/`; keep that folder.
- **Photo:** replace `eli.png` (and `assets/favicon.png`, a small crop of it).

`css/site.css` controls the design and `js/site.js` the topic plot, figure viewer, mockups and photo filter.

## Visit notifications

`js/visit-notify.js` reports each visit to `tools/visit-notify.gs`, a Google Apps Script that emails you and adds a row to a Google Sheet. One-time setup:

1. Signed in to the Gmail account that should receive the emails, create a Google Sheet.
2. In the sheet, open **Extensions > Apps Script**, replace the code with `tools/visit-notify.gs` and save.
3. Select `sendTestEmail`, click **Run** and approve the permissions. A sample email should arrive.
4. **Deploy > New deployment > Web app**, with **Execute as: Me** and **Who has access: Anyone**. Copy the URL ending in `/exec`.
5. Paste it into `ENDPOINT` in `js/visit-notify.js`, then commit and push.

Notes:

- Open `https://elizaan.github.io/?notrack=1` once on each of your own browsers to leave your visits out.
- Add `?ref=name` to links you share (for example `?ref=cv`) to see which one was used. Many sources send no referrer.
- Reloads within 30 minutes count as one visit. Automated browsers and obvious bots are skipped; ad blockers may hide some visitors.
- A free Google account can send about 100 of these emails a day. Later visits are still logged in the sheet.
- Location is approximate and comes from [GeoJS](https://www.geojs.io/), which receives the visitor's IP address. The IP is not emailed or logged.
- After editing the script, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.

## Publish

```sh
git add index.html css/site.css js/site.js js/visit-notify.js tools assets .nojekyll files/eliza.pdf eli.png files/papers SITE-GUIDE.md README.md
git commit -m "Update academic website"
git push origin main
```

## Image sources

- `assets/research/nl-*`: figures from [arXiv 2612.04801](https://arxiv.org/abs/2612.04801).
- `assets/research/animation-*`: figures from [arXiv 2603.07053](https://arxiv.org/abs/2603.07053).
- `assets/research/chart-workflow.jpg`: figure from [arXiv 2607.25021](https://arxiv.org/abs/2607.25021).
- `assets/research/upset-*`, `outbreak-*`, `coronosis-*`: cropped from the PDFs in `files/papers/`.
- `assets/research/sentiment-*`: figures from the [Scientific Reports article](https://doi.org/10.1038/s41598-025-98700-x). Check its license terms for reuse.
- `assets/research/edakterbari-*`: figures from the [Heliyon article](https://doi.org/10.1016/j.heliyon.2023.e23100) (CC BY-NC-ND 4.0).
- `assets/photos/`: resized copies of photos in `img/`.

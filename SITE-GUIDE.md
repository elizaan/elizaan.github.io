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

## Publish

```sh
git add index.html css/site.css js/site.js assets .nojekyll files/eliza.pdf eli.png files/papers SITE-GUIDE.md README.md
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

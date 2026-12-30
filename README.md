# Daniel Amado, portfolio

One lens, dragged across the page, shows how each piece was made. Plain HTML, CSS and JavaScript with no build step.

## Run

```bash
python3 -m http.server 4173
```

Open http://localhost:4173. Any static host (GitHub Pages, Vercel, Netlify) can serve this folder as it is.

## Files

- `index.html`: all content. Each `.stage` holds a `.surface` and an `.under` layer.
- `lens.js`: the lens. Tune it in `options`: `radius`, `touchRadius`, `follow` (0 to 1, lower is slower), `step` (keyboard). `data-lens` on a stage scales it there.
- `site.js`: the extra jobs hidden in the hero, component measurements, night mode, snow and the wet street.
- `worlds.js`: runs the miniatures and the "Go inside" view.
- `worlds/`: one file per miniature (`tennis`, `trip`, `desk`) with its model, actions and inside steps, plus a shared modelling kit. `journey` is the career road: one landmark per row of the career list, in the same order. To add a job, add a row in `index.html` and a landmark in `landmarks`.
- `styles.css`: page tokens in `:root`, Soy Rappi colors in `.soy` and `.soy[data-theme=dark]`.
- `vendor/`: Three.js 0.170 (MIT license).

The miniatures use JavaScript modules, so open the page through a server, not as a file.

Hanken Grotesk is licensed under the SIL Open Font License.

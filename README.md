# rajeshkanaka.github.io

Personal site of **Rajesh Pandhare**. A 3D walk through the veranda of a Pune wada (courtyard house).
You scroll to walk. The light moves from morning to dusk as you go, and each plate on the wall is one piece of work.

**Live:** https://rajeshkanaka.github.io

## How it is made

- **Three.js** (r180, kept in `js/vendor/`) with plain JavaScript modules. No framework and no build step.
- The whole building is made in code from boxes, planes and lathe shapes. There are no 3D model files.
- Light is the main idea: the sun moves from morning to dusk as you walk, with sunbeams between the columns,
  dust that glints inside them, soft contact shadows, and lamps that light up at dusk.
- Wall, floor, wood and every plate are drawn with the 2D canvas and used as textures (`js/paint.js`).
- Fonts are self-hosted: Anek Latin and Newsreader (both SIL Open Font License).
- The same content is in `index.html` as plain text for search engines, screen readers,
  people who prefer reduced motion, and the "Read as text" button.

## Files

| File | What it does |
| --- | --- |
| `js/data.js` | **All the words.** Edit this to change content. |
| `js/layout.js` | Where each plate and chapter stands along the walk. |
| `js/paint.js` | Canvas drawings: plaster, stone, teak, and the artwork of each plate. |
| `js/world.js` | The 3D scene, the sun, the sky and the lamps. |
| `js/main.js` | Scroll to camera, captions, drawer, keyboard, text mode. |
| `css/style.css` | All styles. |
| `tools/build.mjs` | Copies the content of `data.js` into the text version in `index.html`. |

## Change the content

1. Edit `js/data.js`.
2. Run `node tools/build.mjs` (updates the text version inside `index.html`).
3. Commit and push to `main`. GitHub Actions publishes it.

## Run it on your machine

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Any static file server works. Opening `index.html` directly from disk does not, because browsers block JavaScript modules on `file://`.

## Keys

- Scroll, or drag on a phone: walk
- Left and right arrows: previous and next plate
- Click a plate, or "Read more": open the details
- Esc: close the details

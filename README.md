# Capy Christmas

One-thumb snowball fight with a capybara. Live at https://capychristmas.pages.dev

| Folder | What is in it |
|---|---|
| `src/` | The game. `template.html` holds the page, texts, sound and screens; `sim.js` the rules; `world.js` and `view.js` the pictures; `input.js` the controls. `assets.js` is made by `art.py` |
| `art-src/` | Source pictures and music |
| `web/` | Link preview, icons, loading picture, 404 page |
| `vendor/` | three.js and the cut-down fonts, with their licences |
| `tests/` | Browser tests, run on a pretend phone |

## Commands

- `npm install && npx playwright install chromium` once, for the tests
- `npm run build` makes `index.html` (the whole game in one offline file) and `site/` (the public version)
- `npm test` tests the offline file, `npm run test:site` the public version, `node tests/seo.mjs https://capychristmas.pages.dev/` the live one
- `npm run serve` opens the public version at http://localhost:8080
- `python art.py [name]` cuts the pictures again (needs numpy, Pillow, scipy)
- `python font.py ChironGoRoundTC.ttf Jua-Regular.ttf` after any text change, so new letters are in the fonts
- `python web/og.py 1` makes the link preview from one of the pictures in `art-src/og`

## Putting it online

Run this from an **empty** folder. Wrangler may upload whatever else it finds.

```
npx wrangler pages deploy /path/to/capychristmas/site --project-name capychristmas --branch main
```

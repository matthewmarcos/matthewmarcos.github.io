# Matthew's Arcade

Small browser games and puzzle solvers, deployed to GitHub Pages at
[matthewmarcos.github.io](https://matthewmarcos.github.io).

## What's in here

**React + TypeScript pages** (routed by `HashRouter` in [src/App.tsx](src/App.tsx)):

| Route             | What it is                                           |
| ----------------- | ---------------------------------------------------- |
| `/lights-out`     | Lights Out, with a GF(2) solver for hints/auto-solve |
| `/sliding`        | 8/15-puzzle, with an A\* auto-solver                 |
| `/sliding-solver` | Standalone solver: paste a board, get the moves      |
| `/tic-tac-toe`    | Unbeatable minimax opponent                          |

**Standalone vanilla-JS games** served straight out of [public/](public/):

- `/poop-patrol/index.html` — splat-em-up, inspired by Damn Birds
- `/bro-squad/index.html` — twin-stick roguelite, inspired by Gun Bros
- `/kapuluan/index.html` — 3D map for learning about the Philippines: food, mountains, peoples,
  engineering. Three.js is in `engine/vendor/` (made by
  `tools/kapuluan/build_three.mjs`). Only the photos come from another site, Wikimedia.
  `engine/data/photos.js` holds the credit for each photo; a photo without an entry does not show.
  A quiz on the same data is at `/kapuluan/quiz/index.html`; after editing its questions or a topic's
  data, run `node public/kapuluan/quiz/check.cjs`.

Kapuluan has two parts. `engine/` draws the map. `ui/` is everything around it: the picker, the search,
the panel, the timeline and the controls. The design and the reasons for it are in
[docs/kapuluan/DESIGN.md](docs/kapuluan/DESIGN.md). To see it with no install:

```sh
node dev/kapuluan/serve.mjs            # http://127.0.0.1:37630/kapuluan/index.html
node dev/kapuluan/serve.mjs --samples  # with invented overlays: a timeline and a long picker
```

Game logic lives in [src/games/](src/games/) as plain TypeScript modules with no React
imports, so it's unit-testable on its own — that's where the tests are.

### Kapuluan maps

A map is a **base map** ([bases/](public/kapuluan/bases/): the Philippines, Metro Manila, Rizal) with an
**overlay** on it (a folder with a `topic.js`, such as `likha/`). `#metro-manila/likha` opens both.
To add a place or to change the hikes, see [tools/kapuluan](tools/kapuluan/README.md). `credits.html` lists every source and
tool.

## Development

```sh
npm install      # also points git at .githooks (pre-commit lint + typecheck)
npm run dev      # vite dev server
npm test         # vitest
npm run lint     # eslint + prettier --check
npm run format   # prettier --write
npm run build    # tsc -b && vite build
```

Note: in dev, link to the vanilla games by full file path (`/bro-squad/index.html`),
not the bare directory — Vite's SPA fallback otherwise serves the app shell.

## CI/CD

- [ci.yml](.github/workflows/ci.yml) — lint, typecheck, test on every PR.
- [deploy.yml](.github/workflows/deploy.yml) — builds and publishes to GitHub Pages on
  push to `main`.

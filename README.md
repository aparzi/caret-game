# Caret

A small 2D platformer built with Angular and canvas.

## Run

```bash
npm install
npm start      # http://localhost:4200
npm test
npm run build
```

## Code

- `src/app/caret-game/caret-game.engine.ts`: levels, simulation, drawing and input. No Angular dependency.
- `src/app/caret-game/caret-game.component.ts`: the `<caret-game />` component.

## Hero sprite

The repository ships without a sprite sheet, so the hero is Caret, a text cursor drawn in code.
To use your own, add `public/hero-sprite.webp`: a 4 x 3 grid of square frames, transparent background, facing right, feet at the bottom.

1. Idle (4 frames)
2. Run (4 frames)
3. Land, jump, fall, dash

Only publish artwork you have the right to distribute.

Unofficial project, not affiliated with or endorsed by the Angular team or Google.

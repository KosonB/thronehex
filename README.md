# Thronehex

[![Thronehex: choose a banner and ride](img/share.jpg)](https://thronehex.com/)

**[https://thronehex.com/](https://thronehex.com/)** is a world you ride through: scroll, and twenty-eight days go by. Raise a castle, lead a battle, break a wall, hold a torch into the dark, and sit down on the throne.

Thronehex is a kingdom strategy game on hexagons for Windows, Android and the Solana Seeker, by [KOSON ASSETS](https://kosonm.itch.io). **Out now:** [free demo and full game for Windows and Android](https://kosonm.itch.io/thronehex). Beta 1.0 is live in the Solana dApp Store since 23 December 2026. News: [@thronehex](https://x.com/thronehex).

## How this page is made

The land is drawn in the browser with WebGL2, without any library: about four thousand hexagons in one call, real shadows, water, weather, day and night, and about a hundred houses, trees, riders and monsters that are built out of numbers, stand in it and take its light. The whole program is in [source/world](source/world):

| File | What it does |
|---|---|
| `src/land.js` | Every hexagon and every tree, made anew in each browser out of the same number |
| `src/shaders.js` | Light, water, stone, cloth in the wind, sky |
| `src/scene.js` | Draws it: shadows, picture, glow, miniature |
| `src/battle.js` | A battle with the rules of the game |
| `src/siege.js` | Walls out of hexagons, a stone thrower and gravity |
| `src/war.js` | The War of the Banners, live from our server |

Pictures, music, texts and code: all rights reserved. You may read and learn from them, but not use them elsewhere. Press: [press kit](https://thronehex.com/press.html).

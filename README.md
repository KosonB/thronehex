<p align="center">
  <a href="https://thronehex.com"><img src="img/readme/banner.webp" width="1280" alt="Thronehex — five riders gallop past the castle beneath the crowned logo"></a>
</p>

<p align="center"><strong>You have one hero, 12 steps a day and 28 days before the Ogre King arrives.</strong></p>

<p align="center">
  <a href="https://kosonm.itch.io/thronehex"><img src="img/readme/play.svg" alt="Play it free"></a>
  <a href="https://thronehex.com/seeker/"><img src="img/readme/seeker.svg" alt="Solana dApp Store"></a>
  <a href="https://thronehex.com"><img src="img/readme/website.svg" alt="Website"></a>
  <a href="https://x.com/thronehex"><img src="img/readme/x.svg" alt="Thronehex on X"></a>
</p>

<p align="center">
  <img src="img/readme/offline.svg" alt="Offline play">
  <img src="img/readme/ads.svg" alt="No ads">
  <img src="img/readme/trackers.svg" alt="No trackers">
</p>

## What is it

Thronehex is a turn-based strategy game set in the world of old Romanian fairy tales.<br>
Choose one of 25 heroes. Build a kingdom on hexagons and lead your army into battle.<br>
Discover 67 creatures and 21 spells. Play offline without an account.

<p align="center">
  <img src="img/readme/map.webp" width="440" alt="Map — plan a route in 12 steps. A rider follows the road from the castle into the woods.">
  <img src="img/readme/battle.webp" width="440" alt="Battle — face the red dragon as it closes in on your troops.">
  <img src="img/readme/siege.webp" width="440" alt="Siege — break through the gate with a stone thrower.">
  <img src="img/readme/town.webp" width="440" alt="Town — hire guards at the barracks inside the blue walls.">
</p>

## Five classes, five armies

<p align="center">
  <img src="img/readme/commander.webp" width="165" alt="Commander — a paw crest, blue towers and a rider with a raised sword">
  <img src="img/readme/ranger.webp" width="165" alt="Ranger — an oak and arrow crest, a woodland castle and an archer on a white horse">
  <img src="img/readme/mage.webp" width="165" alt="Mage — a lightning crest, storm towers and a rider with a glowing staff">
  <img src="img/readme/priest.webp" width="165" alt="Priest — a sunrise crest, gold domes and a rider in white and gold">
  <img src="img/readme/merchant.webp" width="165" alt="Merchant — a scales crest, a clock tower and a rider in red with saddlebags">
</p>

## Ways to play

| Mode | What awaits you |
| --- | --- |
| Kingdom | Build your army before the Ogre King arrives. Win, and rule on for up to four more ages. |
| The Five Banners | Follow a tale in 16 chapters. |
| Night of the Wolves | Fight 12 battles before dawn. A new night starts each day. |
| Daily challenges | A new trial and a new map each day, the same for everyone. |
| Local play | Two to four kings share a device or play on the same Wi-Fi. |
| Online tables | Two to four kings meet over the internet with a code. |
| War of the Banners | Five colours fight over 127 castles. A new war starts each week. |

## Where to play

| Platform | Price | State |
| --- | --- | --- |
| Browser | Free, the whole game, nothing to download | [Play now](https://kosonm.itch.io/thronehex-browser) |
| Windows | Free, the whole game | Live on [itch.io](https://kosonm.itch.io/thronehex) |
| Android | Free, the whole game | Live on [itch.io](https://kosonm.itch.io/thronehex) |
| [Solana Seeker](https://thronehex.com/seeker/) | See store | Live, update to 1.4 soon |

Beta 1.4 has been live since 2 January 2027. Beta 1.0 came out on 23 December 2026. [Ten new things in 80 seconds](https://thronehex.com/1.4/).

In-game purchases can help only in your own kingdoms. They never apply where players are compared.

## How the website is made

This repository holds [thronehex.com](https://thronehex.com) and [its 3D world](source/world/). The game itself is separate.

Scroll through 28 days on the site. WebGL2 draws about 4,000 hexagons in one draw call, without a library. About 100 procedural models of houses, trees, riders and monsters share the same light. The world has real shadows, water, weather, day and night.

<p align="center"><img src="img/readme/world.svg" width="650" alt="The same seed generates the hex terrain in each browser. WebGL2 renders the scene."></p>

<details>
<summary><strong>Inside source/world</strong></summary>

| File | Role |
| --- | --- |
| [land.js](source/world/src/land.js) | Builds the same hexagons and trees from a shared seed in each browser. |
| [shaders.js](source/world/src/shaders.js) | Handles light, water, stone, cloth in the wind and sky. |
| [scene.js](source/world/src/scene.js) | Renders shadows, the scene, glow and the miniature. |
| [battle.js](source/world/src/battle.js) | Runs a battle using the game rules. |
| [siege.js](source/world/src/siege.js) | Models hex walls, a stone thrower and gravity. |
| [war.js](source/world/src/war.js) | Shows War of the Banners on the site with live data from the server. |

</details>

## Roadmap

**Beta 1.4 is live.** Everything new is in the [changelog](CHANGELOG.md). Players gave us the ideas for the hunt, the new castles, the trade of heroes and the taller hexagons. [Tell us yours](CONTRIBUTING.md).

When the real count begins, every king starts from zero.

## News and help

[Announcement](https://thronehex.com/introducing.html) · [Changelog](CHANGELOG.md) · [Discord](https://discord.gg/HMWMymPXTn) · [Telegram](https://t.me/thronehex) · [X](https://x.com/thronehex) · [Press kit](https://thronehex.com/press.html)  
[Report a bug or share an idea](CONTRIBUTING.md) · [Security](SECURITY.md) · [Email](mailto:thronehexgame@gmail.com)

Made by [KOSON ASSETS](https://kosonm.itch.io), a one-person studio in Romania.

© KOSON ASSETS. All rights reserved. You may read and learn from the code, pictures, music and text. You may not reuse them elsewhere.

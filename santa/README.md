---
title: Santa's Big Night
created: 2026-12-20
updated: 2026-12-20
tags: [santa-game, kids-games, pwa]
aliases: [Santa game, app-santa]
---

# Santa's Big Night

Five original, ad-free Christmas Eve games in one offline web app for the kids' iPads. No ads, no purchases, no accounts, no network calls and no data collection. Built the same way as [[Audrey's Playroom]]: same drag engine, grown-up corner, music and install steps.

## Contents
- [[#The games]]
- [[#Built for kids]]
- [[#Pictures from ChatGPT]]
- [[#Install on the iPad]]
- [[#Grown-up controls]]
- [[#Files]]
- [[#Changing it later]]
- [[#Next steps]]

## The games

The menu shows them in story order. A gold star appears on a card once that game has been finished.

### Elf Workshop
- Pick a toy: train, teddy bear, robot or sailboat.
- Drag its three parts onto the bench to build it, tap the three glowing bolts to hammer them, pick a paint color (change it as often as you like), tap the green check, then drag wrapping paper onto it.
- Two elves cheer when the present is wrapped.

### Reindeer Stable
- Four original reindeer sit in the stable: Maple, Frost, Juniper and Pepper. None has a red nose.
- Tap one. Each visit has two random problems: muddy fur (brush it), shivering in the cold (drag on a blanket), sniffles (tissue, then medicine), a stone in a hoof (hoof pick, then bandage) or dusty antlers (polish them).
- Then feed a snack: carrot, apple, oats or hay. Each cured reindeer earns a heart under its spot.

### Dress Santa
- Santa starts in his long johns. One piece at a time shows in the tray: pants, coat, belt, boots, gloves, hat.
- Drag each onto Santa. When he's dressed he waves, and tapping him makes him jingle.

### Sleigh Ride
- Drag six presents into the sack, then tap the star to take off.
- Touch the sky and slide up or down to steer and collect twinkling stars. Tap the present button to drop a present. Presents drift toward the nearest glowing chimney, so it is easy for little ones.
- Deliver six presents and the sleigh flies off.

### Shh! Presents (sneak in without waking the kids)
- Slide a finger slowly and Santa tiptoes after it. Moving fast, stepping on a toy or hurrying over the creaky boards fills the noise meter at the top.
- Tap the toys on the floor to tidy them away first.
- If the meter fills, a kid sits up, Santa freezes, and then everyone settles down again. Nothing is lost and nobody has to start over.
- At the tree: drag four presents onto the glowing spots, give Santa the cookies and milk, then tiptoe back to the fireplace and up the chimney.

## Built for kids
- No reading needed, no timers that end the game, no wrong answers, no text boxes, no links out.
- Big buttons, drag and tap only. If a child waits, a hand shows where to drag.
- Original music composed in code that adds layers as they finish steps, with sleigh bells at the end. The sneaking game plays a hushed version.
- Works in portrait and landscape. Colors are fixed and the page forces a light theme, so iPad dark mode can't change it.

## Pictures from ChatGPT

Everything is drawn in code right now, so the game is fully playable today. [[ChatGPT art brief]] lists all 115 pictures with file names and ready-to-paste prompts. Drop any finished PNG into `art/santa/` with its exact name and the game uses it in place of the drawing. Any picture you skip keeps its drawing.

## Install on the iPad

> [!note] Hosting
> The game lives in the `santa/` folder of the private kevinrstyles/playroom repository, with a Santa's Big Night card on the Playroom menu. Once that repository is public with GitHub Pages turned on (see [[Audrey's Playroom]]), the addresses are https://kevinrstyles.github.io/playroom/santa/ for the Santa games on their own, and https://kevinrstyles.github.io/playroom/ for the Playroom menu with the Santa card. In the Santa menu, the grown-up panel has a button back to the Playroom.

Once it is hosted:
1. Open the address in Safari on each iPad.
2. Tap Share, then **Add to Home Screen**, then **Add**.
3. Open it once from the home-screen icon on Wi-Fi so it saves itself. After that it works with no internet.

> [!tip] Keep them inside the game
> Guided Access (Settings, Accessibility, Guided Access), then triple-click the top button while the game is open.

> [!warning] No sound?
> iPad web apps follow the silent switch and volume.

## Grown-up controls
- Each screen has a faint gear in the top-right corner. Hold it for 2 seconds to open the grown-up panel.
- It turns sound effects and music on or off, goes back to the menu, and resets the reindeer hearts (stable) or the menu's gold stars (menu).

## Files

| File | What it is |
|---|---|
| `index.html` | Menu with five picture buttons |
| `workshop.html`, `js/workshop.js` | Elf Workshop |
| `reindeer.html`, `js/reindeer.js` | Reindeer Stable |
| `dress.html`, `js/dress.js` | Dress Santa |
| `sleigh.html`, `js/sleigh.js` | Sleigh Ride |
| `sneak.html`, `js/sneak.js` | Shh! Presents |
| `js/art.js` | All drawn art, and the PNG swap-in from `art/santa/` |
| `js/scene.js`, `js/common.js`, `css/common.css` | Shared stage, drag, sound, music and layout |
| `manifest.webmanifest`, `sw.js`, `icons/` | Home-screen install and offline cache |
| `ChatGPT art brief.md` | The 115 picture prompts |

All characters are original: a traditional Santa, generic elves and reindeer, nothing from films, songs or other games.

## Changing it later
- After editing any file or adding PNGs, raise `VERSION` in `sw.js` (for example `santa-v2`) so the iPad picks up the change next time it is online.
- Hearts and gold stars live in Safari's storage on each iPad only.

## Next steps
- [x] Build the five games with drawn art ✅ 2026-12-20
- [x] Write the ChatGPT art brief ✅ 2026-12-20
- [x] Pick hosting: playroom repo `santa/` folder on GitHub Pages ✅ 2026-12-20
- [ ] Make the playroom repository public and turn on Pages, if not done yet 🔼
- [ ] Make the pictures in ChatGPT, starting with the brief's first-night list 🔽
- [ ] Add to Home Screen on both iPads and open once on Wi-Fi 🔽

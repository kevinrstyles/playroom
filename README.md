---
title: Audrey's Playroom
created: 2026-12-20
updated: 2026-12-20
tags: [audrey, kids-games, pwa]
aliases: [Audrey games, Playroom]
---

# Audrey's Playroom

Three original, ad-free games for little kids in one offline web app for Audrey's iPad. No ads, no purchases, no accounts, no network calls and no data collection. Everything stays on the iPad.

## Contents
- [[#The games]]
- [[#Install on the iPad]]
- [[#Grown-up controls]]
- [[#Files]]
- [[#Changing it later]]
- [[#Next steps]]

## The games

### Paws and Patches Clinic (pet vet)

- Tap a patient on the waiting-room couch: a fox, a puppy, a lavender kitty, a black kitten or a bear cub.
- Each visit has two random problems plus a snack. One big tool shows at a time; she drags it onto the dashed circles.
- Care steps: scrub germs with a sponge, pull thorns with tweezers, put on bandages, check a fever then give medicine, scan a sore foot then wrap it in a cast, then feed the patient (berries, bone, fish or honey).
- Gold stars fill in at the top as she goes. The patient cheers, gets a medal, and earns a heart under its spot on the bench.
- If she waits, a hand shows her where to drag.

### Sparkle Studio (beauty salon)

- Pick one of four friends, then use the big icons along the top in any order.
- Wash: shampoo, rinse and blow-dry the hair by dragging each tool over the spots.
- Hair: six styles and eight colors.
- Makeup: eyeshadow, lipstick, blush, and drag-on stickers. The pink sponge wipes it all off.
- Nails: tap a polish to paint every nail, or drag a polish over single nails. Drag the gem onto nails.
- Dress: outfits, crowns, bows, flowers, headbands and necklaces.
- Camera: takes a photo with confetti and saves the look to the photo string on the friend screen. Tapping a saved photo brings that look back.

### Pup Spa (puppy grooming salon)

- Pick one of four puppies: cream, apricot, chocolate or spotted.
- Wash: shampoo, rinse and blow-dry by dragging each tool over the spots.
- Fur: seven fur styles (neat, top knot, fluffy ears, teddy, lion, curly, braids) and eight fur colors.
- Paw polish: tap a polish to paint every claw, or drag it over single claws. Drag the gem onto claws.
- Dress: bandanas, sweaters, a ruffle collar and a vest, crowns, bows, flowers, headbands, collars and drag-on stickers.
- Camera: saves the look to the photo string on the puppy screen.

### Built for little hands

- No reading needed, no timers, no wrong answers, no text boxes, no links out.
- Big buttons, drag and tap only, simple chime sounds with no voices.
- Original background music composed in code. It adds layers as she finishes each step and plays a fanfare at the end.
- Works in portrait and landscape. Colors are fixed and the page forces a light theme, so iPad dark mode can't change it.

## Install on the iPad

> [!note] Hosting
> The code is in the private GitHub repository kevinrstyles/playroom. GitHub Pages needs two settings changed there (below). After that the address is https://kevinrstyles.github.io/playroom/

### Turn on GitHub Pages

1. On GitHub, open the playroom repository, then **Settings**, **General**, **Change visibility**, and make it public. Pages on a private repository needs a paid GitHub plan.
2. In **Settings**, **Pages**, set the source to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. Wait a minute or two for the address to work.

### Add it to the iPad

1. Open https://kevinrstyles.github.io/playroom/ in Safari on her iPad.
2. Tap the Share button, then **Add to Home Screen**, then **Add**.
3. Open it once from the new home-screen icon while on Wi-Fi so it saves itself.
4. After that it works with no internet.

> [!tip] Keep her inside the game
> Turn on Guided Access (Settings, Accessibility, Guided Access). Triple-click the top button while a game is open to lock the iPad to it.

> [!warning] No sound?
> iPad web apps follow the silent switch and volume. Check the volume and that silent mode is off.

## Grown-up controls

- Each screen has a faint gear in the top-right corner. Hold it for 2 seconds to open the grown-up panel.
- The panel turns sound effects and music on or off separately, goes back to the game menu, and resets the vet hearts or clears saved salon photos.

## Files

| File | What it is |
|---|---|
| `index.html` | Game menu with two big picture buttons |
| `vet.html`, `js/vet.js`, `js/art-animals.js` | Pet vet game and its animal art |
| `salon.html`, `js/salon.js`, `js/art-girl.js` | Salon game and its character art |
| `groom.html`, `js/groom.js`, `js/art-groom.js` | Pup Spa and its puppy art |
| `js/common.js`, `css/common.css` | Shared drag, sound, effects and layout |
| `manifest.webmanifest`, `sw.js`, `icons/` | Home-screen install and offline cache |

All art is drawn in code. Nothing is copied from any App Store game.

## Changing it later

- After editing any file, raise `VERSION` in `sw.js` (for example `playroom-v5`) and push to the repository, so the iPad picks up the change the next time it is online.
- Saved hearts and photos live in Safari's storage on the iPad only.

## Next steps

- [x] Pick hosting: GitHub Pages ✅ 2026-12-19
- [ ] Make the playroom repository public and turn on Pages 🔼
- [ ] Add to Home Screen on Audrey's iPad and open once on Wi-Fi 🔼
- [ ] Turn on Guided Access 🔽

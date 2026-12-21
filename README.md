---
title: Audrey's Playroom
created: 2026-12-20
updated: 2026-12-20
tags: [audrey, kids-games, pwa]
aliases: [Audrey games, Playroom]
---

# Audrey's Playroom

Eight original, ad-free games for little kids in one offline web app for Audrey's iPad. No ads, no purchases, no accounts, no network calls and no data collection. Everything stays on the iPad.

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

### Sprinkle Bakery (baking)

- Pick a treat in the bakery shop: cupcakes, cookies, donuts or a layer cake.
- Mix: drag each ingredient on the recipe card into the bowl, pick a flavor (vanilla, chocolate, strawberry or blueberry), then stir with the whisk until the batter is smooth.
- Pan: drag the bowl over each cup, mold or spot to fill it. Cookies let her pick a cutter shape first: circle, heart, star or flower.
- Bake: drag the pan into the oven. The window glows while a timer runs down, the oven dings, and a tap takes the treats out.
- Decorate: seven frosting colors, five sprinkle shakers (drag over the treat or tap), and six toppings to drag on: cherry, strawberry, heart, star, candle and sugar flower. The sponge wipes sprinkles and toppings off.
- Camera: saves the treat to the photo string in the shop. Tapping a saved photo brings that treat back to decorate.

### Wander Wagon (family trips)

- The family van sits on a map with five round signs. Tapping one drives the van down the road to that trip.
- Each trip has three activities, each worth a gold star:
  - Beach: build a sandcastle with the bucket, collect sparkly shells, bounce a beach ball along the family.
  - Water park: ride the twisty slide into the pool, fill the tipping bucket until it dumps on the family, turn on colored water jets.
  - Playground: push little sister on the swing, bounce the seesaw, pop bubbles.
  - Outer space: a 3, 2, 1 launch button, fly to planets to meet friendly aliens, catch shooting stars in a jar.
  - Theme park: two coaster rides through a loop, turn the Ferris wheel, hand snacks from the cart to each family member.
- After the third star the family poses for a postcard and the trip gets a gold stamp on the map. Tapping anyone in the family makes them jump and cheer.
- All 80 pictures and their ChatGPT prompts are in [[Wander Wagon art brief]]. The game uses `art/trip/<name>.png` in place of its drawn picture whenever that file exists.

### Cookie Cottage (cookie and gingerbread house decorating)

- Eight season packs on a cookie shop shelf: Gingerbread Village, Sweetheart, Lucky Rainbow, Spring Garden, Summer Fun, Spooky Cute, Harvest and Birthday Party. The pack for the current month glows.
- Pick a cookie on the baking sheet (the gingerbread house is in Gingerbread Village) and a dough flavor.
- Decorate in any order: change the dough, spread frosting (tap a color to cover it all, or drag to spread part), pipe icing lines and dots with a finger, shake sprinkles, and drag or tap candies onto the cookie. Undo and a sponge are always in the tray.
- The shelf button puts the cookie on the bake sale shelf. Tapping a cookie on the shelf opens it again.
- Every pack and picture list is in [[Cookie Cottage art brief]]. The game uses `art/cookies/<name>.png` in place of a drawn picture whenever that file exists. Cookie shapes always stay drawn in code.

### Movie Night Maker (make a movie, make snacks, watch it with friends)

- Make a Movie: pick a place and up to three stars, then build up to five scenes with moves, music and magic. Act it out records the stars as kids drag them.
- Snack Stand: popcorn, candy, drinks and hot snacks go on a tray.
- Watch It: friends walk into the theater with snacks, the movie plays on the big screen, and a new star or place opens after each show.
- It lives in `movie/` with its own [[movie/README|README]] and [[movie/ChatGPT art brief|art brief]]. Its ChatGPT pictures go in `movie/art/`.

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
- The panel turns sound effects and music on or off separately, goes back to the game menu, and resets the vet hearts or clears saved salon, puppy or treat photos. In Cookie Cottage it clears the bake sale shelf. In Wander Wagon it also clears the trip stamps on the map.

## Files

| File | What it is |
|---|---|
| `index.html` | Game menu with eight big picture buttons |
| `vet.html`, `js/vet.js`, `js/art-animals.js` | Pet vet game and its animal art |
| `salon.html`, `js/salon.js`, `js/art-girl.js` | Salon game and its character art |
| `groom.html`, `js/groom.js`, `js/art-groom.js` | Pup Spa and its puppy art |
| `bake.html`, `js/bake.js`, `js/art-bake.js` | Sprinkle Bakery and its art |
| `art/bake/` | ChatGPT pictures for Sprinkle Bakery, once made (see the art brief, Part 4) |
| `trip.html`, `js/trip.js`, `js/art-trip.js`, `css/trip.css` | Wander Wagon, its placeholder art and its animations |
| `cookies.html`, `js/cookies.js`, `js/art-cookies.js` | Cookie Cottage and its art, packs and shapes |
| `art/cookies/` | ChatGPT pictures for Cookie Cottage, once made (see [[Cookie Cottage art brief]]) |
| `art/trip/` | ChatGPT pictures for Wander Wagon, once made (see [[Wander Wagon art brief]]) |
| `movie/` | Movie Night Maker: its own page, code, drawn art, art brief and `movie/art/` for its ChatGPT pictures |
| `js/common.js`, `css/common.css` | Shared drag, sound, effects and layout |
| `art/vet`, `art/salon`, `art/groom` | The ChatGPT pictures, shrunk to WebP (about 11 MB) |
| `art/ui` | Shared home, back and done buttons |
| `docs/art-v1-screens/` | Screenshots and combination sheets from the art integration (not part of the app) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Home-screen install and offline cache |

Paws & Patches, Sparkle Studio and Pup Spa use the ChatGPT pictures in `art/vet`, `art/salon` and `art/groom`; the full-size originals are in the `playroom-art-v1` release, and sparkles, makeup strokes and confetti are still drawn in code. The first launch on Wi-Fi downloads every picture, so those games then work offline. The other games are drawn in code. Sprinkle Bakery also uses a PNG from `art/bake/` in place of a drawn picture whenever that file exists, so the ChatGPT pictures can be added a few at a time. Nothing is copied from any App Store game.

## Changing it later

- After editing any file, raise `VERSION` in `sw.js` (for example `playroom-v12`) and push to the repository, so the iPad picks up the change the next time it is online.
- Saved hearts and photos live in Safari's storage on the iPad only.

## Next steps

- [x] Pick hosting: GitHub Pages ✅ 2026-12-19
- [ ] Make the playroom repository public and turn on Pages 🔼
- [ ] Add to Home Screen on Audrey's iPad and open once on Wi-Fi 🔼
- [ ] Turn on Guided Access 🔽

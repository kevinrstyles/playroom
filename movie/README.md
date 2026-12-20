---
title: Movie Night Maker
created: 2026-12-20
updated: 2026-12-20
tags: [kids-games, movie-game, pwa]
aliases: [Movie game]
---

# Movie Night Maker

An ad-free iPad game: kids make their own movie, make snacks at the snack stand, then watch the movie in a theater while friends walk in, sit down, eat snacks and react. It works offline, needs no reading (it talks), and saves everything on the iPad only.

## Contents
- [[#How it plays]]
- [[#Files]]
- [[#Adding the ChatGPT pictures]]
- [[#Putting it online]]
- [[#Testing]]

## How it plays

- **Make a Movie:** pick a place, pick up to three stars, then build up to five scenes. In each scene kids drag stars and things around, pick a move for each star (bounce, dance, spin, zoom, flip, float, wiggle), pick music (happy, adventure, silly, spooky, dreamy, action) and magic (sparkles, snow, rain, confetti, bubbles, hearts, fireworks). **Act it out** counts down 3, 2, 1, plays the music for 6 seconds and records the stars as kids drag them; tapping a star makes it jump. Then they name the movie (or tap the dice for a new name), pick a poster color and save it.
- **Snack Stand:** popcorn (tap POP, fill the bucket, pick a topping), candy (tap jars to fill a box), drinks (hold a color to pour, mix colors in layers, add ice, a straw, fruit, whipped cream, fizz) and hot snacks (pretzel, nachos, hot dog, pizza in the oven, then a sauce). Up to 8 snacks go on the tray.
- **Watch It:** pick a movie. Friends walk in and sit with snacks from the tray. Press start: lights go down, the curtain opens, the movie plays, and more friends sneak in late. Friends laugh, cheer, say eek or aww to match the music. Kids tap their own snacks to eat them and tap friends to make them react. At the end everyone claps, tickets are earned, and one new star or place opens (Boo, Dino Valley, Inky, City at Night, Fuzz, Cloud Kingdom, Pip). Each show brings two more friends, up to 14.
- With no movie made yet, the theater shows a ready-made sample movie. With an empty tray, kids get free popcorn.
- Grown-up bits: the trash can on a movie asks first, the speaker button mutes sound, and the talking button turns the spoken prompts off.

## Files

| Path | What it is |
|---|---|
| `index.html` | The page |
| `css/style.css` | All the looks, locked to light colors so iPad dark mode can't change them |
| `js/sound.js` | Music, sound effects and spoken prompts (all made in code, no sound files) |
| `js/art.js` | The picture list and the drawn stand-in art |
| `js/store.js` | Saved movies, tray, tickets and unlocks (on the iPad only) |
| `js/stage.js` | Draws and plays scenes and whole movies |
| `js/maker.js` | The movie studio |
| `js/snacks.js` | The snack stand |
| `js/theater.js` | The theater |
| `js/app.js` | Home screen and shared buttons |
| `art/` | Where the ChatGPT PNGs go, in the folders the brief names |
| `icons/` | App icons (drawn placeholders for now) |
| (Playroom's `sw.js` and `manifest.webmanifest`) | Offline cache and home screen settings are shared with Playroom |
| `ChatGPT art brief.md` | Every picture prompt, with file names and sizes |
| `tests/smoke-test.js` | A headless play-through of the whole game |

## Adding the ChatGPT pictures

- [ ] Make the pictures with [[ChatGPT art brief]] ⏫
- [ ] Drop each PNG at the path in its FILE line, for example `art/stars/robo.png`
- [ ] Bump the `playroom-v` number in Playroom's `sw.js` so the iPad picks up the new pictures

The game checks for each PNG when it opens. Any picture that's there replaces its drawn stand-in; any picture that's missing keeps the stand-in.

## Putting it online

It lives in the Playroom repo as `movie/` and opens from the Movie Night card on the Playroom menu. Once Playroom is on GitHub Pages, its address is https://kevinrstyles.github.io/playroom/movie/ and the Playroom home screen icon covers it.

## Testing

`tests/smoke-test.js` plays the whole game in a headless browser engine (jsdom): it makes a movie with acting, saves it, makes all four kinds of snacks, runs a full theater show and checks every drawing is valid. Run it from a folder that has `jsdom` installed:

```bash
NODE_PATH=./node_modules node tests/smoke-test.js .
```

It checks the game logic only. Look and feel still need a look on the iPad itself.

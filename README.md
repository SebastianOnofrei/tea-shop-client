# Asakura Chai

Frontend only: React, React Router, GSAP, Lenis and OGL on Vite. No backend, payment or checkout.

```
npm install
npm run dev       # http://localhost:5180
npm run build     # production files in dist/
npm run preview   # serve dist/ at http://localhost:5181
```

When you deploy, have the host serve `index.html` for unknown paths so links such as `/teas/green-tea` open directly.

## Where to change things
| What | File |
|---|---|
| Brand name, seal characters, checkout switch, film source | `src/config/brand.js` |
| Teas, prices, brewing numbers, photos | `src/data/teas.js` |
| All wording | `src/i18n/en.js` |
| Romanian (falls back to English line by line) | `src/i18n/ro.js`, then `defaultLocale` in `brand.js` |
| Loader (ten to choose from) | open `/studio` while running `npm run dev`, then `loader` in `src/config/brand.js` |
| Interactions (ink buttons, moon window, tilt, gold light, tea rings) | `src/lib/fx.js`; add the attribute listed there to any element |
| Painted pictures or plain photographs | `pictures` in `src/data/teas.js` |
| Colours and type | top of `src/styles/base.css` |
| Image credits | `src/data/credits.js`, `docs/CREDITS.md` |

**Real film:** put a file in `public/media/film/` and set `film.videoSrc`. The captions in `en.js` (`film.captions`) are timed in seconds.
**New Chinese or Japanese characters:** the fonts hold only the characters in use. Run `scripts/subset-fonts.py` after adding any.

## To confirm before launch
- Prices, and that the name Asakura Chai is free to use as a trademark. 朝倉 is the usual spelling of Asakura.
- Tea photographs: same type of tea, not your stock
- Brewing numbers, tasting and serving notes: typical for each type, taste yours and correct them
- "Where it comes from": facts about each style of tea, not your batches. Replace `origin` in `en.js` with your supplier's region, cultivar, harvest date and grade, then change `originNote`.

## The idea
The whole site is one painting on silk. Its colours are measured from two works by Emperor Huizong, *Finches and Bamboo* and *Five-Colored Parakeet*: honey and olive silk, malachite, ink, cinnabar and shell white. Tea steeps while it loads, a lacquered scroll opens, and the history of tea is read from right to left, as a handscroll is, from 141 BC to today. Adding a tea presses its seal.

`/studio` exists only in development and is left out of the production build.

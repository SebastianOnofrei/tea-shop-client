// Change the brand here and it changes everywhere.
// 朝倉 is the usual way to write Asakura in Japanese. After changing it, rebuild the fonts (see README).
export const brand = {
  name: 'Asakura Chai',
  hanzi: '朝倉',       // printed in the seal, read top to bottom
  hanziLang: 'ja',
  // gate, steep, seal, moon, scroll, incense, pour, bamboo, mountains or lattice.
  // Run `npm run dev` and open /studio to see all ten.
  loader: 'steep',
}

export const shop = {
  currencyLabel: 'lei',
  maxQuantity: 20,
  checkoutEnabled: false, // no checkout is connected yet; the cart says so
  storageKey: 'tea-shop.cart.v1',
}

// The film is drawn in code (see src/film). To use real footage instead, put a
// file in public/media/film and set e.g. videoSrc: '/media/film/film.mp4'.
export const film = {
  videoSrc: null,
  poster: '/media/art/finches-silk.webp',
}

export const defaultLocale = 'en'

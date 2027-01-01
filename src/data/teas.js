// Teas, prices, photographs and brewing numbers. All wording lives in src/i18n.
//
// Prices are in lei.
// PICTURES are photographs repainted in the manner of a Song album leaf. They show the
// type of tea, not your stock. Set `pictures` to 'tea' for the plain photographs.
// The origin facts in src/i18n/en.js describe each STYLE of tea, not a batch. Replace
// them with your supplier's region, cultivar, harvest date and grade.

const sizes = (g50, g100, g200) => [
  { grams: 50, price: g50 },
  { grams: 100, price: g100 },
  { grams: 200, price: g200 },
]
const pictures = 'painted'
const photo = (file, altKey) => ({ src: `/media/${pictures}/${file}.webp`, small: `/media/${pictures}/${file}-s.webp`, altKey })

export const teas = [
  {
    id: 'white', slug: 'white-tea', hanzi: '白茶', pinyin: 'báichá',
    variants: sizes(145, 270, 510),
    liquor: '#dcc07a',
    brew: { tempC: 85, grams: 4, ml: 200, seconds: 180, infusions: 4 },
    photos: [photo('white-1', 'white1'), photo('white-2', 'white2'), photo('white-3', 'white3')],
  },
  {
    id: 'green', slug: 'green-tea', hanzi: '綠茶', pinyin: 'lǜchá',
    variants: sizes(145, 270, 510),
    liquor: '#c3c25e',
    brew: { tempC: 80, grams: 3, ml: 200, seconds: 120, infusions: 3 },
    photos: [photo('green-1', 'green1'), photo('green-2', 'green2'), photo('green-3', 'green3')],
  },
  {
    id: 'oolong', slug: 'oolong-tea', hanzi: '烏龍茶', pinyin: 'wūlóngchá',
    variants: sizes(145, 270, 510),
    liquor: '#c98a34',
    brew: { tempC: 95, grams: 5, ml: 200, seconds: 120, infusions: 5 },
    photos: [photo('oolong-1', 'oolong1'), photo('oolong-3', 'oolong3'), photo('oolong-2', 'oolong2')],
  },
  {
    id: 'jasmine', slug: 'jasmine-tea', hanzi: '茉莉花茶', pinyin: 'mòlìhuāchá',
    variants: sizes(145, 270, 510),
    liquor: '#d6b65c',
    brew: { tempC: 80, grams: 3, ml: 200, seconds: 150, infusions: 3 },
    photos: [photo('jasmine-2', 'jasmine2'), photo('jasmine-1', 'jasmine1'), photo('jasmine-3', 'jasmine3')],
  },
  {
    // Chinese gunpowder green tea with spearmint, the way it is drunk in Morocco.
    id: 'mint', slug: 'moroccan-mint-tea', hanzi: '薄荷茶', pinyin: 'bòhechá',
    variants: sizes(145, 270, 510),
    liquor: '#c79a34',
    brew: { tempC: 95, grams: 4, ml: 200, seconds: 180, infusions: 3 },
    photos: [photo('mint-1', 'mint1'), photo('mint-2', 'mint2'), photo('mint-3', 'mint3')],
  },
]

export const teaBySlug = (slug) => teas.find((tea) => tea.slug === slug)
export const teaById = (id) => teas.find((tea) => tea.id === id)

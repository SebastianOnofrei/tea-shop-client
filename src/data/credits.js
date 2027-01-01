// Shown on /credits. CC BY photographs legally require this attribution.
const CC0 = { label: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }
const PD = { label: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/' }
const BY = { label: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' }
const BY3 = { label: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' }
const met = (id) => `https://www.metmuseum.org/art/collection/search/${id}`

export const artCredits = [
  { title: 'Finches and Bamboo', by: 'Emperor Huizong, early 12th century', source: 'The Metropolitan Museum of Art', url: met(39936), licence: CC0 },
  { title: 'Five-Colored Parakeet on a Blossoming Apricot Tree', by: 'Emperor Huizong, early 12th century', source: 'Museum of Fine Arts, Boston, via Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Emperor_Huizong_-_Five-colored_parakeet_on_a_blossoming_apricot_tree_-_Google_Art_Project.jpg', licence: PD },
  { title: 'Cloudy Mountains', by: 'Mi Youren, before 1200', source: 'The Metropolitan Museum of Art', url: met(40007), licence: CC0 },
  { title: 'Old Trees, Level Distance', by: 'Guo Xi, ca. 1080', source: 'The Metropolitan Museum of Art', url: met(39668), licence: CC0 },
  { title: 'Tea bowl, Jian ware', by: 'China, Song dynasty', source: 'The Metropolitan Museum of Art', url: met(48117), licence: CC0 },
]

export const photoCredits = [
  { file: 'white-1', title: 'Silver Needle White Tea', by: 'jijokini', url: 'https://www.flickr.com/photos/194978137@N04/51869290778', licence: BY },
  { file: 'white-2', title: 'Silver Needle White Tea Close Up Shot', by: 'jijokini', url: 'https://www.flickr.com/photos/194978137@N04/51869236231', licence: BY },
  { file: 'white-3', title: 'Zheng He Silver Needle', by: 'mkniebes', url: 'https://www.flickr.com/photos/76696276@N00/37137547075', licence: CC0 },
  { file: 'green-1', title: 'brewing Mao Feng', by: 'mkniebes', url: 'https://www.flickr.com/photos/76696276@N00/42223952500', licence: CC0 },
  { file: 'green-2', title: 'Longjing tea leaves', by: 'Gary Stevens', url: 'https://commons.wikimedia.org/wiki/File:Longjing_tea_leaves.jpg', licence: BY },
  { file: 'green-3', title: 'Meijawu Longjing Tea Closeup', by: 'Gary Soup', url: 'https://www.flickr.com/photos/87117631@N00/5637098620', licence: BY },
  { file: 'oolong-1', title: 'Аньси Тегуаньинь', by: 'BeGreen_Studio', url: 'https://www.flickr.com/photos/87920984@N03/8188468122', licence: BY },
  { file: 'oolong-2', title: 'Oolong Tea, Dark', by: 'Aramek', url: 'https://www.flickr.com/photos/59218572@N04/6207059135', licence: BY },
  { file: 'oolong-3', title: 'Tieguanyin', by: 'Yuya Tamai', url: 'https://www.flickr.com/photos/76758469@N00/49376557063', licence: BY },
  { file: 'jasmine-1', title: 'Jasmine tea pearls', by: 'Fumikas Sagisavas', url: 'https://commons.wikimedia.org/w/index.php?curid=151789906', licence: CC0 },
  { file: 'jasmine-2', title: 'Jasmine', by: 'LindaH', url: 'https://www.flickr.com/photos/25747180@N00/718989404', licence: BY },
  { file: 'jasmine-3', title: 'Jasmine tea pearls, detail', by: 'Fumikas Sagisavas', url: 'https://commons.wikimedia.org/w/index.php?curid=151789906', licence: CC0 },
  { file: 'mint-1', title: 'Mint tea prepared with whisky', by: 'Sara Suñé', url: 'https://commons.wikimedia.org/wiki/File:Mint_tea_prepared_with_whisky.jpg', licence: BY },
  { file: 'mint-2', title: 'Moroccian Tea Kit', by: 'Pedroserafin', url: 'https://commons.wikimedia.org/wiki/File:Moroccian_Tea_Kit.jpg', licence: BY3 },
  { file: 'mint-3', title: 'Mint tea', by: 'katiebordner', url: 'https://commons.wikimedia.org/wiki/File:Mint_tea_(14823416550).jpg', licence: BY },
]

export const fontCredits = [
  { title: 'Imbue', url: 'https://fonts.google.com/specimen/Imbue' },
  { title: 'Ysabeau', url: 'https://fonts.google.com/specimen/Ysabeau' },
  { title: 'Noto Serif TC', url: 'https://fonts.google.com/noto/specimen/Noto+Serif+TC' },
  { title: 'Shippori Mincho', url: 'https://fonts.google.com/specimen/Shippori+Mincho' },
]

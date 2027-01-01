"""Rebuild the web fonts after adding new Chinese or Japanese characters to the site.

  pip install fonttools brotli
  python scripts/subset-fonts.py <folder with the original .ttf files>

Originals (all SIL OFL): github.com/google/fonts, folders imbue, ysabeau,
notoseriftc and shipporimincho.
"""
import pathlib, sys
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = pathlib.Path(__file__).parent.parent
source, out = pathlib.Path(sys.argv[1]), root / 'public' / 'fonts'
text = ''.join(p.read_text(encoding='utf8') for p in (root / 'src').rglob('*.js*'))
cjk = {ord(c) for c in text if 0x3000 <= ord(c) <= 0x9FFF}
latin = set(range(0x20, 0x180)) | {0x218, 0x219, 0x21A, 0x21B, 0x1CE, 0x1D0, 0x1D2, 0x1D4, 0x1DC, 0x2212, 0x20AC} | set(range(0x2010, 0x2027))

def build(pattern, name, chars, axes=None):
    font = TTFont(next(source.glob(pattern)))
    options = Options(); options.flavor = 'woff2'; options.layout_features = ['*']; options.name_IDs = ['*']
    sub = Subsetter(options); sub.populate(unicodes=chars); sub.subset(font)
    if axes: font = instantiateVariableFont(font, axes) # after subsetting: far fewer glyphs
    missing = chars - set(font.getBestCmap()) if chars is not latin else set()
    font.flavor = 'woff2'; font.save(out / f'{name}.woff2')
    print(name, (out / f'{name}.woff2').stat().st_size, 'missing:', ''.join(map(chr, missing)))

build('Imbue*.ttf', 'Imbue', latin, {'wght': 400})
build('Ysabeau*.ttf', 'Ysabeau', latin, {'wght': (300, 700)})
build('NotoSerifTC*.ttf', 'NotoSerifTC', cjk, {'wght': 700})
build('ShipporiMincho*.ttf', 'ShipporiMincho', cjk & {ord(c) for c in '和敬清寂茶朝倉印'})

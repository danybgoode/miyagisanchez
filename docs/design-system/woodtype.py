"""DB Fayre, the headline face: Archivo Condensed Black with every outline resampled and pushed in or out by slow plus fine
noise, so the stems get the uneven, inked edges of letterpress wood type. Archivo is SIL OFL; the output is renamed, as the OFL requires.
Source: https://github.com/google/fonts/tree/main/ofl/archivo (gtm/agentic-pm/brand/tools/bastard.py downloads it to tools/fontsrc)
Usage: python woodtype.py "Archivo[wdth,wght].ttf" ../../public/fonts/DBFayre.woff2 "DB Fayre" 62 900
(needs: pip install fonttools brotli)"""
import sys, math, random
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset

src, out, family = sys.argv[1], sys.argv[2], sys.argv[3]
f = TTFont(src)
if 'fvar' in f:
    loc = {}
    axes = [a.axisTag for a in f['fvar'].axes]
    if 'wdth' in axes: loc['wdth'] = float(sys.argv[4])
    if 'wght' in axes: loc['wght'] = float(sys.argv[5])
    f = instancer.instantiateVariableFont(f, loc)
upm = f['head'].unitsPerEm
STEP = upm * 0.011
AMP_LO = upm * 0.0065   # slow wobble of the edge
AMP_HI = upm * 0.0028   # ink bite

class Flat(BasePen):
    def __init__(self, gs):
        super().__init__(gs); self.contours = []; self.cur = None
    def _moveTo(self, p): self.cur = [p]
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for i in range(1, 9):
            t = i / 8; mt = 1 - t
            self.cur.append((mt**3*p0[0]+3*mt*mt*t*p1[0]+3*mt*t*t*p2[0]+t**3*p3[0], mt**3*p0[1]+3*mt*mt*t*p1[1]+3*mt*t*t*p2[1]+t**3*p3[1]))
    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for i in range(1, 7):
            t = i / 6; mt = 1 - t
            self.cur.append((mt*mt*p0[0]+2*mt*t*p1[0]+t*t*p2[0], mt*mt*p0[1]+2*mt*t*p1[1]+t*t*p2[1]))
    def _closePath(self):
        if self.cur and len(self.cur) > 2: self.contours.append(self.cur)
        self.cur = None
    _endPath = _closePath

def resample(c):
    pts = c + [c[0]]; outp = []
    for a, b in zip(pts, pts[1:]):
        d = math.dist(a, b); n = max(1, int(d / STEP))
        for i in range(n): outp.append((a[0] + (b[0]-a[0])*i/n, a[1] + (b[1]-a[1])*i/n))
    return outp

def smooth(v, k):
    n = len(v); return [sum(v[(i+j) % n] for j in range(-k, k+1)) / (2*k+1) for i in range(n)]

gs = f.getGlyphSet(); glyf = f['glyf']
outlines = {}
for name in f.getGlyphOrder():
    pen = Flat(gs); gs[name].draw(pen); outlines[name] = pen.contours
for name in f.getGlyphOrder():
    g = glyf[name]
    if g.numberOfContours == 0: continue
    if not outlines[name]: continue
    rnd = random.Random(name)
    tp = TTGlyphPen(None)
    for c in outlines[name]:
        pts = resample(c); n = len(pts)
        if n < 4: continue
        lo = smooth([rnd.uniform(-1, 1) for _ in range(n)], 4)
        hi = smooth([rnd.uniform(-1, 1) for _ in range(n)], 1)
        # rare deeper bites, like worn wood
        bite = [(-1.8 if rnd.random() < 0.025 else 0) for _ in range(n)]
        bite = smooth(bite, 1)
        new = []
        for i, (x, y) in enumerate(pts):
            ax, ay = pts[i-1]; bx, by = pts[(i+1) % n]
            dx, dy = bx-ax, by-ay; L = math.hypot(dx, dy) or 1
            nx, ny = dy/L, -dx/L
            o = lo[i]*AMP_LO*0.9 + hi[i]*AMP_HI*0.9 + bite[i]*AMP_LO*0.8
            new.append((round(x + nx*o), round(y + ny*o)))
        tp.moveTo(new[0])
        for p in new[1:]: tp.lineTo(p)
        tp.closePath()
    ng = tp.glyph(); ng.recalcBounds(glyf); glyf[name] = ng

for rec in f['name'].names:
    if rec.nameID in (1, 4, 16): rec.string = family
    elif rec.nameID == 6: rec.string = family.replace(' ', '')
opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['kern', 'liga']; opts.notdef_outline = True
sub = subset.Subsetter(opts); sub.populate(unicodes=list(range(0x20, 0x7F)) + [ord(c) for c in 'ÁÉÍÓÚÜÑáéíóúüñ¿¡·×’‘“”—–…→↗'])
sub.subset(f); f.flavor = 'woff2'; f.save(out); print('ok', out)

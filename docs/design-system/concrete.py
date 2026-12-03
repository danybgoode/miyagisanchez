"""The wall: turns a photo of board-formed concrete into public/textures/concrete.webp, a tile that repeats with no seam.
Usage: python concrete.py <photo.jpg> <out.webp>     (needs: pip install opencv-python-headless numpy)

1. Straighten the pillar's left face, so the joints between slabs run level and meet at the wrap.
2. Take out the light falling across it (a wide blur), keep pores, stains, joints and tie holes.
3. Cross-fade each edge into the opposite one.
4. Bake in the colour (TONE) and how strong the texture shows (STRENGTH, picked by the owner on 2026-12-03)."""
import sys
import cv2
import numpy as np

TONE, STRENGTH = (0xC4, 0xC1, 0xBA), 0.40
W, H, OV = 840, 1580, 110                       # working size and overlap, in px
K = 2001 / 1568                                  # the corners below were read on a 1568 px wide copy
quad = np.float32([[232, 957], [580, 890], [580, 1797], [232, 1757]]) * K

img = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2GRAY)
M = cv2.getPerspectiveTransform(quad, np.float32([[0, 0], [W, 0], [W, H], [0, H]]))
f = cv2.warpPerspective(img, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32)
f = f - cv2.GaussianBlur(f, (0, 0), 70, borderType=cv2.BORDER_REFLECT)

def wrap(a, ov):                                 # cross-fade the last `ov` columns into the first ones
    t = np.linspace(0, 1, ov, dtype=np.float32)[None, :]
    t = t * t * (3 - 2 * t)
    out = a[:, :-ov].copy()
    out[:, :ov] = a[:, :ov] * t + a[:, -ov:] * (1 - t)
    return out
f = wrap(f, OV)
f = wrap(f.T, OV).T

rng = np.random.default_rng(3)                   # fine grain the photo is too small to have at this size
g = rng.normal(0, 1, f.shape).astype(np.float32)
f += (g + np.roll(g, 1, 0) + np.roll(g, 1, 1)) / 1.7 * 5
tile = np.clip(.75 + f / f.std() * .085, .12, 1)
rgb = np.array(TONE, np.float32)[None, None] * (1 - STRENGTH + STRENGTH * tile[..., None])
cv2.imwrite(sys.argv[2], rgb[..., ::-1].round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])

seam = np.abs(f[:, 0] - f[:, -1]).mean() / np.abs(np.diff(f, axis=1)).mean()
seamv = np.abs(f[0] - f[-1]).mean() / np.abs(np.diff(f, axis=0)).mean()
print('size', f.shape[::-1], 'seam vs ordinary neighbours (1 = invisible): x %.2f y %.2f' % (seam, seamv), 'darkest', rgb.min(axis=(0, 1)))

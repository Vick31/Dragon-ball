// Vista grande de un rango de frames usando el json de bboxes ya detectado.
const J = require('jimp');
const fs = require('fs');

const TEAL = { r: 0, g: 128, b: 128 };
const GREEN = { r: 0, g: 255, b: 80 };
const isTeal = (r, g, b) => Math.abs(r - TEAL.r) + Math.abs(g - TEAL.g) + Math.abs(b - TEAL.b) < 60;
const isGreen = (r, g, b) => Math.abs(r - GREEN.r) + Math.abs(g - GREEN.g) + Math.abs(b - GREEN.b) < 90;

function cropClean(img, f) {
  const c = img.clone().crop(f.x, f.y, f.w, f.h);
  c.scan(0, 0, c.bitmap.width, c.bitmap.height, function (x, y, i) {
    const r = this.bitmap.data[i], g = this.bitmap.data[i + 1], b = this.bitmap.data[i + 2];
    if (isTeal(r, g, b) || isGreen(r, g, b)) this.bitmap.data[i + 3] = 0;
  });
  return c;
}

(async () => {
  const sheet = process.argv[2];
  const json = process.argv[3];
  const out = process.argv[4];
  const start = parseInt(process.argv[5] || '0', 10);
  const count = parseInt(process.argv[6] || '64', 10);
  const img = await J.read(sheet);
  const frames = JSON.parse(fs.readFileSync(json, 'utf8'));
  const slice = frames.slice(start, start + count);

  const CELL = 200, COLS = 8, PAD = 6, HEAD = 22;
  const rows = Math.ceil(slice.length / COLS);
  const mont = new J(COLS * CELL, rows * CELL, 0xdfe7eeff);
  const font = await J.loadFont(J.FONT_SANS_32_BLACK);

  for (let k = 0; k < slice.length; k++) {
    const f = slice[k];
    const sprite = cropClean(img, f);
    const maxSide = CELL - 2 * PAD - HEAD;
    const scale = Math.min(maxSide / f.w, maxSide / f.h, 1);
    sprite.scale(scale);
    const col = k % COLS, row = (k / COLS) | 0;
    const cx = col * CELL, cy = row * CELL;
    mont.scan(cx, cy, CELL, CELL, function (x, y, i) {
      if ((col + row) % 2 === 0) { this.bitmap.data[i] = 0xcb; this.bitmap.data[i + 1] = 0xd5; this.bitmap.data[i + 2] = 0xdf; }
    });
    const px = cx + ((CELL - sprite.bitmap.width) >> 1);
    const py = cy + HEAD + ((CELL - HEAD - sprite.bitmap.height) >> 1);
    mont.composite(sprite, px, py);
    mont.print(font, cx + 4, cy - 2, String(start + k));
  }
  await mont.writeAsync(out);
  console.log('range', start, '..', start + slice.length - 1, '->', out);
})();

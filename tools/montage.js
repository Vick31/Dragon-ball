// Crea un mosaico con indices de todos los frames para poder elegir poses.
const J = require('jimp');

const TEAL = { r: 0, g: 128, b: 128 };
const GREEN = { r: 0, g: 255, b: 80 };
function isTeal(r, g, b) { return Math.abs(r - TEAL.r) + Math.abs(g - TEAL.g) + Math.abs(b - TEAL.b) < 60; }
function isGreen(r, g, b) { return Math.abs(r - GREEN.r) + Math.abs(g - GREEN.g) + Math.abs(b - GREEN.b) < 90; }

async function detect(img) {
  const { width: W, height: H, data } = img.bitmap;
  const visited = new Uint8Array(W * H);
  const comps = [];
  const stack = new Int32Array(W * H);
  for (let p = 0; p < W * H; p++) {
    if (visited[p]) continue;
    const idx = p * 4;
    if (isTeal(data[idx], data[idx + 1], data[idx + 2])) { visited[p] = 1; continue; }
    let sp = 0; stack[sp++] = p; visited[p] = 1;
    let minX = W, minY = H, maxX = 0, maxY = 0, area = 0;
    while (sp > 0) {
      const cur = stack[--sp];
      const cx = cur % W, cy = (cur / W) | 0;
      if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
      area++;
      const nb = [];
      if (cx > 0) nb.push(cur - 1);
      if (cx < W - 1) nb.push(cur + 1);
      if (cy > 0) nb.push(cur - W);
      if (cy < H - 1) nb.push(cur + W);
      for (const n of nb) {
        if (visited[n]) continue;
        const ni = n * 4;
        if (isTeal(data[ni], data[ni + 1], data[ni + 2])) { visited[n] = 1; continue; }
        visited[n] = 1; stack[sp++] = n;
      }
    }
    comps.push({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, area });
  }
  return comps.filter(c => c.area > 120 && c.w > 14 && c.h > 14);
}

// crop con verde+teal -> transparente
function cropClean(img, f) {
  const c = img.clone().crop(f.x, f.y, f.w, f.h);
  c.scan(0, 0, c.bitmap.width, c.bitmap.height, function (x, y, i) {
    const r = this.bitmap.data[i], g = this.bitmap.data[i + 1], b = this.bitmap.data[i + 2];
    if (isTeal(r, g, b) || isGreen(r, g, b)) this.bitmap.data[i + 3] = 0;
  });
  return c;
}

(async () => {
  const file = process.argv[2];
  const out = process.argv[3];
  const img = await J.read(file);
  let frames = await detect(img);
  // orden de lectura: por banda vertical, luego x
  frames.sort((a, b) => (a.y - b.y) || (a.x - b.x));
  // re-agrupa por filas reales para orden estable
  frames.sort((a, b) => {
    const band = Math.round(a.y / 20) - Math.round(b.y / 20);
    return band || (a.x - b.x);
  });

  const CELL = 120, COLS = 16, PAD = 4;
  const rows = Math.ceil(frames.length / COLS);
  const Wm = COLS * CELL, Hm = rows * CELL;
  const mont = new J(Wm, Hm, 0xdfe7eeff); // gris claro
  const font = await J.loadFont(J.FONT_SANS_16_BLACK);

  for (let k = 0; k < frames.length; k++) {
    const f = frames[k];
    const sprite = cropClean(img, f);
    const maxSide = CELL - 2 * PAD - 14;
    const scale = Math.min(maxSide / f.w, maxSide / f.h, 1);
    sprite.scale(scale);
    const col = k % COLS, row = (k / COLS) | 0;
    const cx = col * CELL, cy = row * CELL;
    // celda alterna para separar
    mont.scan(cx, cy, CELL, CELL, function (x, y, i) {
      if ((col + row) % 2 === 0) { this.bitmap.data[i] = 0xcf; this.bitmap.data[i + 1] = 0xd8; this.bitmap.data[i + 2] = 0xe0; }
    });
    const px = cx + ((CELL - sprite.bitmap.width) >> 1);
    const py = cy + 14 + ((CELL - 14 - sprite.bitmap.height) >> 1);
    mont.composite(sprite, px, py);
    mont.print(font, cx + 3, cy, String(k));
  }
  await mont.writeAsync(out);
  console.log('frames:', frames.length, '-> montage', out, Wm + 'x' + Hm);
  // guarda indice de bboxes para exportar luego
  require('fs').writeFileSync(out + '.json', JSON.stringify(frames));
})();

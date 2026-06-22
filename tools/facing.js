// Render grande para ver claramente hacia donde miran los sprites.
const J = require('jimp');
(async () => {
  const items = ['goku_idle', 'goku_atk', 'vegeta_idle', 'vegeta_atk'];
  const CELL_W = 360, CELL_H = 360;
  const mont = new J(CELL_W * 2, CELL_H * 2, 0x303a44ff);
  const font = await J.loadFont(J.FONT_SANS_32_WHITE);
  for (let k = 0; k < items.length; k++) {
    const s = await J.read(`img/${items[k]}.png`);
    s.scale(Math.min((CELL_W - 40) / s.bitmap.width, (CELL_H - 70) / s.bitmap.height, 3));
    const col = k % 2, row = (k / 2) | 0;
    const cx = col * CELL_W, cy = row * CELL_H;
    // linea vertical central de la celda
    mont.scan(cx + (CELL_W >> 1), cy, 1, CELL_H, function (x, y, i) {
      this.bitmap.data[i] = 255; this.bitmap.data[i + 1] = 80; this.bitmap.data[i + 2] = 80;
    });
    mont.composite(s, cx + ((CELL_W - s.bitmap.width) >> 1), cy + 50 + ((CELL_H - 50 - s.bitmap.height) >> 1));
    mont.print(font, cx + 6, cy + 6, items[k]);
  }
  await mont.writeAsync('tools/facing.png');
  console.log('ok');
})();

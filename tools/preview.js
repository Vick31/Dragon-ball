const J = require('jimp');
(async () => {
  const names = ['goku_idle','goku_atk','goku_ki','goku_hit','vegeta_idle','vegeta_atk','vegeta_ki','vegeta_hit'];
  const CELL = 200, COLS = 4;
  const rows = Math.ceil(names.length / COLS);
  const mont = new J(COLS * CELL, rows * CELL, 0x202830ff);
  const font = await J.loadFont(J.FONT_SANS_16_WHITE);
  for (let k = 0; k < names.length; k++) {
    const s = await J.read(`img/${names[k]}.png`);
    const scale = Math.min((CELL - 40) / s.bitmap.width, (CELL - 40) / s.bitmap.height, 2);
    s.scale(scale);
    const col = k % COLS, row = (k / COLS) | 0;
    const cx = col * CELL, cy = row * CELL;
    mont.composite(s, cx + ((CELL - s.bitmap.width) >> 1), cy + 20 + ((CELL - 20 - s.bitmap.height) >> 1));
    mont.print(font, cx + 4, cy + 2, names[k]);
  }
  await mont.writeAsync('tools/preview.png');
  console.log('ok');
})();

// Exporta frames elegidos: recorta del sheet, vuelve transparente verde+teal, recorta bordes.
const J = require('jimp');
const fs = require('fs');

const TEAL = { r: 0, g: 128, b: 128 };
const GREEN = { r: 0, g: 255, b: 80 };
const isTeal = (r, g, b) => Math.abs(r - TEAL.r) + Math.abs(g - TEAL.g) + Math.abs(b - TEAL.b) < 60;
const isGreen = (r, g, b) => Math.abs(r - GREEN.r) + Math.abs(g - GREEN.g) + Math.abs(b - GREEN.b) < 90;
// borde verde anti-aliasing: verde dominante sobre rojo y azul
const isGreenish = (r, g, b) => g > 120 && g - r > 45 && g - b > 45;

(async () => {
  const sheet = process.argv[2];
  const json = process.argv[3];
  const pairs = process.argv.slice(4); // name:index ...
  const img = await J.read(sheet);
  const frames = JSON.parse(fs.readFileSync(json, 'utf8'));
  for (const pair of pairs) {
    const [name, idxStr] = pair.split(':');
    const f = frames[parseInt(idxStr, 10)];
    const c = img.clone().crop(f.x, f.y, f.w, f.h);
    c.scan(0, 0, c.bitmap.width, c.bitmap.height, function (x, y, i) {
      const r = this.bitmap.data[i], g = this.bitmap.data[i + 1], b = this.bitmap.data[i + 2];
      if (isTeal(r, g, b) || isGreen(r, g, b) || isGreenish(r, g, b)) this.bitmap.data[i + 3] = 0;
    });
    c.autocrop({ tolerance: 0.002, cropOnlyFrames: false });
    const out = `img/${name}.png`;
    await c.writeAsync(out);
    console.log(out, c.bitmap.width + 'x' + c.bitmap.height);
  }
})();

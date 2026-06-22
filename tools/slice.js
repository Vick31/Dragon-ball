const J = require('jimp');
(async () => {
  const src = process.argv[2];
  const prefix = process.argv[3];
  const bands = parseInt(process.argv[4] || '4', 10);
  const img = await J.read(src);
  const { width: W, height: H } = img.bitmap;
  const bh = Math.ceil(H / bands);
  for (let i = 0; i < bands; i++) {
    const y = i * bh;
    const h = Math.min(bh, H - y);
    const part = img.clone().crop(0, y, W, h);
    const out = `${prefix}_${i}.png`;
    await part.writeAsync(out);
    console.log(out);
  }
})();

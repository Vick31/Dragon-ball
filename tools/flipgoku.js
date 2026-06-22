// Voltea horizontalmente las poses de Goku para que miren a la DERECHA.
const J = require('jimp');
(async () => {
  const names = ['goku_idle', 'goku_atk', 'goku_ki', 'goku_hit'];
  for (const n of names) {
    const img = await J.read(`img/${n}.png`);
    img.flip(true, false);
    await img.writeAsync(`img/${n}.png`);
    console.log('flip', n);
  }
})();

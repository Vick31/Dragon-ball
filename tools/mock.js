// Mock de la escena para verificar posicion/orientacion/tamano.
const J = require('jimp');
(async () => {
  const W = 1200, H = 700;
  const bg = (await J.read('img/fondo.png')).cover(W, H);
  const goku = await J.read('img/goku_idle.png');
  const vegeta = await J.read('img/vegeta_idle.png');
  const remPx = 16;
  const targetH = 17 * remPx; // 272

  function place(sprite, flip) {
    const s = sprite.clone();
    s.scale(targetH / s.bitmap.height);
    if (flip) s.flip(true, false);
    return s;
  }
  const g = place(goku, false);   // goku ya mira a la derecha (imagen volteada en disco)
  const v = place(vegeta, false); // vegeta mira a la izquierda (nativo)

  // gallo1: col1 [0..600], left:38% -> 228; bottom:20% -> 140 desde abajo
  const g_x = Math.round(0.38 * 600);
  const g_y = H - Math.round(0.20 * H) - g.bitmap.height;
  // gallo2: col2 [600..1200], right:38% -> right edge en 1200 - 228 = 972
  const v_right = 1200 - Math.round(0.38 * 600);
  const v_x = v_right - v.bitmap.width;
  const v_y = H - Math.round(0.20 * H) - v.bitmap.height;

  bg.composite(g, g_x, g_y);
  bg.composite(v, v_x, v_y);
  await bg.writeAsync('tools/scene_mock.png');
  console.log('goku', g.bitmap.width + 'x' + g.bitmap.height, '@', g_x, g_y, '| vegeta', v.bitmap.width + 'x' + v.bitmap.height, '@', v_x, v_y);
})();

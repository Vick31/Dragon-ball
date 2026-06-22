// Detecta cuadros (frames) en un spritesheet de Extreme Butoden.
// Fondo lienzo = teal (0,128,128). Fondo de cada cuadro = verde (0,255,80).
// Cada cuadro = componente conexo de pixeles "no-teal".
const J = require('jimp');

const TEAL = { r: 0, g: 128, b: 128 };
function isTeal(r, g, b) {
  return Math.abs(r - TEAL.r) + Math.abs(g - TEAL.g) + Math.abs(b - TEAL.b) < 60;
}

async function detect(file) {
  const img = await J.read(file);
  const { width: W, height: H, data } = img.bitmap;
  const visited = new Uint8Array(W * H);
  const comps = [];
  const stack = new Int32Array(W * H); // reusable

  for (let p = 0; p < W * H; p++) {
    if (visited[p]) continue;
    const idx = p * 4;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];
    if (isTeal(r, g, b)) { visited[p] = 1; continue; }
    // flood fill non-teal
    let sp = 0;
    stack[sp++] = p;
    visited[p] = 1;
    let minX = W, minY = H, maxX = 0, maxY = 0, area = 0;
    while (sp > 0) {
      const cur = stack[--sp];
      const cx = cur % W, cy = (cur / W) | 0;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      area++;
      // 4-neighbors
      const nb = [];
      if (cx > 0) nb.push(cur - 1);
      if (cx < W - 1) nb.push(cur + 1);
      if (cy > 0) nb.push(cur - W);
      if (cy < H - 1) nb.push(cur + W);
      for (const n of nb) {
        if (visited[n]) continue;
        const ni = n * 4;
        if (isTeal(data[ni], data[ni + 1], data[ni + 2])) { visited[n] = 1; continue; }
        visited[n] = 1;
        stack[sp++] = n;
      }
    }
    const w = maxX - minX + 1, h = maxY - minY + 1;
    comps.push({ x: minX, y: minY, w, h, area });
  }
  return { W, H, comps };
}

(async () => {
  const file = process.argv[2];
  const { W, H, comps } = await detect(file);
  // filtra ruido
  const frames = comps.filter(c => c.area > 120 && c.w > 14 && c.h > 14);
  console.log('canvas', W + 'x' + H, '| componentes', comps.length, '| frames utiles', frames.length);
  // distribucion de tamanos
  const ws = frames.map(f => f.w).sort((a, b) => a - b);
  const hs = frames.map(f => f.h).sort((a, b) => a - b);
  const q = (arr, p) => arr[Math.floor(arr.length * p)];
  console.log('ancho  min/med/max', ws[0], q(ws, .5), ws[ws.length - 1]);
  console.log('alto   min/med/max', hs[0], q(hs, .5), hs[hs.length - 1]);
  // muestra los 12 mas grandes (probables poses completas)
  const big = [...frames].sort((a, b) => b.area - a.area).slice(0, 12);
  console.log('mas grandes:', big.map(c => `${c.w}x${c.h}@(${c.x},${c.y})`).join('  '));
})();

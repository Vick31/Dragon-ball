const { Jimp } = require('jimp') ? { Jimp: require('jimp') } : {};
const J = require('jimp');

async function main() {
  const files = [
    'img/3DS - Dragon Ball Z_ Extreme Butoden - Fighters - Goku.png',
    'img/3DS - Dragon Ball Z_ Extreme Butoden - Fighters - Vegeta.png',
  ];
  for (const f of files) {
    const img = await J.read(f);
    const w = img.bitmap.width, h = img.bitmap.height;
    console.log('\n=== ' + f + ' ===');
    console.log('size:', w + 'x' + h);
    // sample corners and a few interior points
    const pts = [[0,0],[w-1,0],[0,h-1],[w-1,h-1],[Math.floor(w/2),Math.floor(h/2)],[2,2],[5,40],[40,80]];
    for (const [x,y] of pts) {
      const c = J.intToRGBA(img.getPixelColor(x,y));
      console.log(`(${x},${y}) -> rgba(${c.r},${c.g},${c.b},${c.a})`);
    }
    // count color histogram (top colors)
    const hist = new Map();
    for (let y=0;y<h;y+=3){
      for (let x=0;x<w;x+=3){
        const c = J.intToRGBA(img.getPixelColor(x,y));
        const key = `${c.r},${c.g},${c.b}`;
        hist.set(key,(hist.get(key)||0)+1);
      }
    }
    const top = [...hist.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6);
    console.log('top colors:', top);
  }
}
main().catch(e=>{console.error(e);process.exit(1);});

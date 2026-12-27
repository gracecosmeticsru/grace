// Compare local production builds using the same Node version, data and routes.
// Print the HTML and the JS mentioned by each document, each file gzipped separately.
// This is a byte budget, not a browser waterfall or a mobile load-time measurement.
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';

const port=Number(process.argv[2]||5203);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Expected local port');
const chunks='dist/client/_next/static/chunks';
async function sizes(bytes) {
  const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return {raw:Buffer.byteLength(bytes),gzip:(await new Response(stream).arrayBuffer()).byteLength};
}
const files=new Map();
for(const name of readdirSync(chunks).filter(name=>name.endsWith('.js'))){
  const stats=await sizes(readFileSync(join(chunks,name)));
  files.set(name,stats);
  if(name.startsWith('variant-product-card-'))console.log('Card JS',name,stats);
}

for(const path of ['/','/catalog','/catalog/fragrance','/brands/anua','/product/parent-0215?variant=gc005056',
  '/search?q=Anua','/collections/clean-start','/blog/autumn-skincare','/api/catalog']){
  const r=await fetch('http://127.0.0.1:'+port+path,{redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error(path+' returned '+r.status);
  const html=await r.text();
  const document=await sizes(html);
  const names=new Set(html.match(/[\w-]+\.js/g));
  const assets=[...names].filter(name=>files.has(name));
  if(!path.startsWith('/api/')&&!assets.length)throw Error('No corresponding local JS for '+path);
  const js=assets.reduce((s,name)=>s+files.get(name).gzip,0);
  console.log(path,JSON.stringify({document,jsFiles:assets.length,jsGzip:js,combinedGzip:document.gzip+js}));
}

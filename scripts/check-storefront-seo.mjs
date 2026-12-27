// Read-only smoke test for the local build. The Host header never changes the
// connection target. Do not follow redirects or perform any form submissions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import {productCardTitle,productCardAccessibleName} from '../lib/brand-card-title.ts';
import {variantProductName} from '../lib/variant-product.ts';
import {loadShopState,readSavedProducts,resolveSavedVariant,shopKeys} from '../lib/shop-state.ts';

const port=Number(process.argv.find(arg=>arg.startsWith('--port='))?.slice(7)||5203);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Expected local port');
const fixture='shop.example.org';
const origin='https://'+fixture;
const data=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'));
const hidden=new Set(data('hidden-products'));
const visible=data('products').filter(p=>!hidden.has(p.id));
const copy=data('product-card-copy');
const get=(path,host='127.0.0.1:'+port)=>new Promise((resolve,reject)=>{
  const req=request({hostname:'127.0.0.1',port,path,headers:{Host:host}},res=>{
    let text='';
    res.setEncoding('utf8');
    res.on('data',chunk=>{text+=chunk});
    res.on('end',()=>resolve({text,status:res.statusCode,headers:res.headers}));
    res.on('error',reject);
  });
  req.setTimeout(30000,()=>req.destroy(new Error('Local response timeout')));
  req.on('error',reject);
  req.end();
});

const pages=['/','/catalog','/catalog/fragrance','/brands','/brands/anua','/blog','/blog/autumn-skincare',
  '/blog/daily-body-care','/info','/legal/offer','/collections','/collections/clean-start','/product/parent-0215'];
const privatePages=['/bag','/favorites','/checkout','/search?q=Anua'];
const checkPage=async (path,host,robots,canonical)=>{
  const {status,text}=await get(path,host);
  assert.equal(status,200,path);
  assert.deepEqual([...text.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(m=>m[1]),[robots],path);
  assert.deepEqual([...text.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),canonical?[canonical]:[],path);
  assert.match(text,/<title>[^<]+<\/title>/,path);
  return text;
};

assert.equal((await get('/robots.txt')).text,'User-agent: *\nDisallow: /\n');
assert.equal((await get('/sitemap.xml')).status,404);
for(const path of [...pages,...privatePages])await checkPage(path,undefined,'noindex, nofollow');
console.log('Closed environment verified on '+(pages.length+privatePages.length)+' pages');

if(process.argv.includes('--fixture')){
  const robots=await get('/robots.txt',fixture);
  assert.equal(robots.status,200);
  assert.ok(robots.text.includes('Sitemap: '+origin+'/sitemap.xml'));
  const sitemap=await get('/sitemap.xml',fixture);
  assert.equal(sitemap.status,200);
  assert.match(sitemap.headers['content-type'],/^application\/xml/);
  const links=[...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(new Set(links).size,links.length);
  assert.ok(links.every(link=>link.startsWith(origin+'/') && !/[?#]|\/(api|favorites|bag|checkout|search)\b/.test(link)));
  assert.deepEqual(new Set(links.filter(l=>l.startsWith(origin+'/product/'))),new Set(visible.map(p=>origin+'/product/'+p.id)));
  for(const path of pages){
    assert.ok(links.includes(origin+path),path);
    await checkPage(path,fixture,'index, follow',origin+path);
  }
  for(const path of privatePages)await checkPage(path,fixture,'noindex, nofollow');
  for(const path of ['/catalog?brand=Anua','/catalog?type=decant','/catalog?sort=brand','/brands/anua?q=mist','/catalog/fragrance?page=99999'])
    await checkPage(path,fixture,'noindex, follow',origin+path.split('?')[0]);
  await checkPage('/catalog?page=2',fixture,'index, follow',origin+'/catalog?page=2');
  const product=origin+'/product/parent-0215';
  const page=await checkPage('/product/parent-0215?variant=gc005056',fixture,'index, follow',product);
  const ld=JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.equal(ld.name,visible.find(p=>p.id==='parent-0215').name);
  assert.equal(ld.url,product);
  assert.equal(ld.offers,undefined);
  await checkPage('/product/parent-0215?variant=bogus',fixture,'noindex, follow',product);
  for(const path of ['/product/'+[...hidden][0],'/catalog/unlisted-category','/blog/unknown-article'])
    {
      const missing=await get(path,fixture);
      assert.equal(missing.status,404);
      assert.match(missing.text,/<meta name="robots" content="noindex/);
      assert.doesNotMatch(missing.text,/<link rel="canonical"|<script type="application\/ld\+json"/);
    }
  console.log(links.length+' unique sitemap URLs, expected public and private pages verified');
}

// The same family endpoint serves favorites and recently viewed products.
const products=new Map();
for(let page=1; ; page++){
  const result=await get('/api/catalog?page='+page);
  assert.equal(result.status,200);
  const body=JSON.parse(result.text);
  assert.equal(body.total,visible.length);
  assert.equal(body.page,page);
  for(const p of body.products)products.set(p.id,p);
  if(page===body.pages)break;
}
assert.equal(products.size,visible.length);
let variantCount=0;
for(const old of visible){
  const current=products.get(old.id);
  assert.deepEqual(current.cardCopy,copy[old.id],old.id);
  assert.deepEqual(current.variants,old.variants,old.id);
  for(const v of old.variants){
    const label=old.decant && v.format!=='Флакон'?'Отливант '+v.label:v.label;
    assert.deepEqual(productCardTitle(current.name,current.brand,label,current.cardCopy),
      productCardTitle(old.name,old.brand,label,copy[old.id]),v.id);
    assert.equal(productCardAccessibleName(variantProductName(current,v),current.cardCopy),
      productCardAccessibleName(variantProductName(old,v),copy[old.id]),v.id);
    variantCount++;
  }
}
const savedId=visible.find(p=>copy[p.id] && p.variants.length>1).id;
const savedProduct=products.get(savedId);
const original=visible.find(p=>p.id===savedId);
const selection={productId:savedId,variantId:original.variants[1].id};
const saved=[savedId,selection];
const storage=()=>({getItem:key=>JSON.stringify(key===shopKeys.bag?[{product:original,variant:original.variants[1],quantity:2}]:saved)});
const shop=loadShopState(storage);
assert.deepEqual(shop.favorites,saved);
assert.deepEqual(shop.bag,[{product:original,variant:original.variants[1],quantity:2}]);
assert.deepEqual(readSavedProducts(shopKeys.viewed,12,storage),saved);
const actual=JSON.parse((await get('/api/catalog?ids='+savedId)).text).products[0];
assert.deepEqual(actual,savedProduct);
assert.equal(resolveSavedVariant(savedId,actual),undefined);
assert.equal(resolveSavedVariant(selection,actual)?.id,selection.variantId);
console.log(products.size+' visible products, '+variantCount+' variant captions, accessible names and legacy state verified');

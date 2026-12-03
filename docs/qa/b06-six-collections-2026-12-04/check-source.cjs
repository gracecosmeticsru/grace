const fs=require('node:fs');
const cp=require('node:child_process');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const crypto=require('node:crypto');
const out='.unlazy/b06-six-collections-2026-12-04';
const normalized=text=>text.replace(/\r\n/g,'\n');
const base=file=>cp.execFileSync('git',['show','HEAD:'+file],{encoding:'utf8',maxBuffer:32*1024*1024});
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const readCollections=source=>JSON.parse(vm.runInNewContext(source.replace('export const graceCollections =','globalThis.value =').replace(/ as const;\s*$/,';')+'\nJSON.stringify(value)'));
const current=readCollections(fs.readFileSync('lib/grace-collections.ts','utf8'));
const original=readCollections(base('lib/grace-collections.ts'));
assert.equal(current.length,6);
assert.deepEqual(current.map(item=>item.slug),['clean-start','lip-focus','body-ritual','hair-routine','winter-comfort','little-joys']);
for(let i=0;i<4;i++)for(const key of ['slug','title','line','tone','description','items'])assert.deepEqual(current[i][key],original[i][key]);
const products=JSON.parse(fs.readFileSync('data/products.json','utf8'));
const sources=JSON.parse(fs.readFileSync('docs/step05a-photo-sources.json','utf8'));
const hidden=new Set(JSON.parse(fs.readFileSync('data/hidden-products.json','utf8')));
const media=JSON.parse(fs.readFileSync('data/variant-product-images.json','utf8'));
const legacy=JSON.parse(fs.readFileSync('data/product-images.json','utf8'));
for(const collection of current){
  assert.equal(collection.intro.length,2);
  assert.equal(collection.items.length,6);
  assert.equal(new Set(collection.items.map(pair=>pair.join('/'))).size,6);
  for(const [productId,variantId]of collection.items){
    const product=products.find(product=>product.id===productId);
    assert(product?.variants.some(variant=>variant.id===variantId));
    assert(!hidden.has(productId));
    if(['winter-comfort','little-joys'].includes(collection.slug)){
      const source=sources.find(source=>source.productId===productId&&source.variantId===variantId);
      assert(source);
      assert.equal(hash(source.publicPath),source.publicSha256);
      const photo=media[variantId]?.productId===productId?media[variantId].src:productId==='gc003374'&&variantId==='gc003374'?legacy[productId]:undefined;
      assert(photo,variantId+' has verified product-card photo');
      assert(fs.existsSync('public'+photo));
    }
  }
}
const protectedPaths=['data/products.json','data/hidden-products.json','data/product-card-copy.json','data/product-images.json','data/variant-product-images.json','lib/collections.ts','lib/collection-meta.ts','docs/step05a-photo-sources.json','components/store-shell.tsx','components/variant-product-card.tsx','components/variant-product-card.module.css','components/product-detail.tsx','components/product-detail.module.css','components/hero.tsx','components/hero.module.css','components/homepage-owner.module.css','components/journal.tsx','components/journal.module.css','components/site-footer.tsx','components/site-footer.module.css','app/globals.css'];
for(const file of protectedPaths)assert.equal(normalized(fs.readFileSync(file,'utf8')),normalized(base(file)),file);
const originalStorefront=normalized(base('components/storefront.tsx'));
const expectedStorefront=originalStorefront.replace("import type {CollectionPhoto} from './brand-focus';\n",'').replace('collectionPhotos:Record<string,CollectionPhoto[]>;','').replace('selections,collectionPhotos,highlights','selections,highlights').replace('<GraceCollections photos={collectionPhotos}/>','<GraceCollections/>');
assert.equal(normalized(fs.readFileSync('components/storefront.tsx','utf8')),expectedStorefront);
const anua=source=>[...source.matchAll(/\.anua[^{}]*\{[^{}]*\}/g)].map(match=>match[0]);
assert.deepEqual(anua(fs.readFileSync('components/brand-focus.module.css','utf8')),anua(base('components/brand-focus.module.css')));
const frozenFiles=['app/collections/[slug]/page.tsx','components/collection-products.tsx','components/grace-collection-page.module.css','lib/grace-collections.ts','components/brand-focus.module.css'];
const result={status:'PASS',base:'f5ff9b87636281432ec0f1b6575294b52bec8527',collections:current,preservedOriginalPairs:24,newVerifiedPairs:12,protectedHashes:Object.fromEntries(protectedPaths.map(file=>[file,hash(file)])),storefrontChange:'Only B06 photo prop removal',anuaRulesUnchanged:true,detailFrozenHashes:Object.fromEntries(frozenFiles.map(file=>[file,hash(file)]))};
fs.writeFileSync(out+'/source-result.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({status:'PASS',collections:6,preservedOriginalPairs:24,newVerifiedPairs:12,protectedFiles:protectedPaths.length,detailFrozenHashes:result.detailFrozenHashes}));

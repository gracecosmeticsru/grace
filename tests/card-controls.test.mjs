import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),require=createRequire(import.meta.url),cache=new Map();
const shop={favorites:[],bag:[],ready:true,toggleFavorite(){},addToBag(){},changeQuantity(){}};
// Render the real TSX without importing browser-only shell dependencies.
function load(file){
 if(cache.has(file))return cache.get(file).exports;
 const loadedModule={exports:{}};cache.set(file,loadedModule);
 const source=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 new Function('module','exports','require',source)(loadedModule,loadedModule.exports,id=>{
  if(id==='./store-shell')return{useShop:()=>shop,brandUrl:brand=>'/brands?name='+encodeURIComponent(brand)};
  if(id==='next/navigation')return{useSearchParams:()=>new URLSearchParams(),useRouter:()=>({push(){}})};
  if(id==='@/components/site-link')return{__esModule:true,default:({children,href})=>React.createElement('a',{href},children)};
  if(id==='./product-card')return{ProductImage:()=>null};
  if(id==='@/components/ui/radio-group')return{RadioGroup:({children})=>React.createElement('div',null,children),RadioGroupItem:()=>null};
  if(id.endsWith('.module.css'))return{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})};
  if(!id.startsWith('.')&&!id.startsWith('@/'))return require(id);
  const resolved=id.startsWith('@/')?path.join(root,id.slice(2)):path.resolve(path.dirname(file),id);
  if(resolved.endsWith('.json'))return JSON.parse(readFileSync(resolved,'utf8'));
  return load([resolved,resolved+'.ts',resolved+'.tsx'].find(f=>existsSync(f)));
 });
 return loadedModule.exports;
}
const Card=load(path.join(root,'components/variant-product-card.tsx')).default;
const Detail=load(path.join(root,'components/product-detail.tsx')).default;
const products=JSON.parse(readFileSync(path.join(root,'data/products.json'),'utf8'));
const product=products.find(p=>p.id==='gc000221');
const render=(price,stock='unknown')=>renderToStaticMarkup(React.createElement(Card,{product,variant:{...product.variants[0],price},stock}));

test('all missing or invalid prices leave an empty card slot and disabled waitlist without WhatsApp note',()=>{
 for(const price of [null,undefined,0,-1,NaN,Infinity,'200']){
  const html=render(price);
  assert.match(html,/<span class="price"><\/span>/);
  assert.doesNotMatch(html,/— ₽|Цена пока не указана|Подписка в WhatsApp/);
  assert.match(html,/<button type="button" class="waiting" disabled="">Добавить в лист ожидания<\/button>/);
 }
});

test('verified stock absence preserves an existing price and keeps waiting disabled',()=>{
 const html=render(200,'unavailable');
 assert.match(html,/<span class="price">200 ₽<\/span>/);
 assert.match(html,/class="waiting" disabled=""/);
 assert.doesNotMatch(html,/Подписка в WhatsApp/);
});

test('priced cards expose enabled In bag removal for any positive saved quantity without quantity controls',()=>{
 assert.match(render(200),/>Купить<\/button>/);
 try{
  for(const quantity of [1,3]){
   shop.bag=[{product,variant:product.variants[0],quantity}];
   const html=render(200);
   assert.doesNotMatch(html,/class="buy" disabled=""/);
   assert.match(html,/aria-label="В корзине\. Удалить из корзины:/);
   assert.match(html,/>В корзине<\/button>/);
   assert.doesNotMatch(html,/<input|spinbutton|Увеличить количество/);
  }
 }finally{shop.bag=[];}
});

test('saved unpriced or unavailable cards can be removed; after removal they cannot be bought',()=>{
 try{
  for(const [price,stock] of [[null,'unknown'],[200,'unavailable']]){
   shop.bag=[{product,variant:product.variants[0],quantity:3}];
   const html=render(price,stock);
   assert.match(html,/>В корзине<\/button>/);
   assert.doesNotMatch(html,/class="buy" disabled=""/);
   shop.bag=[];
   assert.match(render(price,stock),/class="waiting" disabled=""/);
  }
 }finally{shop.bag=[];}
});

test('card removal stays disabled before persisted state is ready',()=>{
 shop.bag=[{product,variant:product.variants[0],quantity:1}];shop.ready=false;
 try{assert.match(render(200),/class="buy" disabled=""/)}finally{shop.bag=[];shop.ready=true;}
});

test('detail CTA follows the same ready, saved and missing-price states',()=>{
 const detail=price=>renderToStaticMarkup(React.createElement(Detail,{product:{...product,variants:[{...product.variants[0],price}]},related:[],trail:[],contentByVariant:{}}));
 try{
  for(const price of [null,200]){
   shop.bag=[{product,variant:product.variants[0],quantity:3}];
   let html=detail(price);
   assert.match(html,/class="button primary buy" aria-label="В корзине\. Удалить из корзины"/);
   assert.match(html,/>В корзине<\/button>/);
   shop.ready=false;html=detail(price);assert.match(html,/class="button primary buy" disabled=""/);
   shop.ready=true;shop.bag=[];html=detail(price);
   assert.match(html,price===null?/>Добавить в лист ожидания<\/button>/:/>Купить<\/button>/);
   assert.equal(/class="button primary buy" disabled=""/.test(html),price===null);
  }
 }finally{shop.bag=[];shop.ready=true;}
});

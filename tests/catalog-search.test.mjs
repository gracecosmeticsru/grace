import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog,page,terms,titles} from './catalog-fixture.mjs';

const {queryVariantCatalog:find,queryCatalog,products}=catalog;
const {catalogUrl,parseFilters}=page;
const copy=JSON.parse(readFileSync(new URL('../data/product-card-copy.json',import.meta.url),'utf8'));
const aliases=JSON.parse(readFileSync(new URL('../data/catalog-brand-aliases.json',import.meta.url),'utf8'));
function all(f,query=find){
  const first=query(f),rows=first.items??first.products;
  for(let page=2;page<=first.pages;page++){
    const result=query({...f,page});
    rows.push(...(result.items??result.products));
  }
  return rows;
}
const ids=f=>all(f).map(row=>row.variant.id);

test('both rendered lines find their own variant across all visible listings',()=>{
  let firstTitles=0,firstDescriptions=0,titlesChecked=0,descriptionsChecked=0;
  for(const p of products){
    for(const v of p.variants){
      const label=p.decant&&v.format!=='Флакон'?'Отливант '+v.label:v.label;
      const text=titles.productCardTitle(p.name,p.brand,label,copy[p.id]);
      if(text.title){titlesChecked++;if(v===p.variants[0])firstTitles++;}
      if(text.description){descriptionsChecked++;if(v===p.variants[0])firstDescriptions++;}
      for(const q of [text.title,text.description].filter(Boolean)){
        assert.ok(ids({q,ids:[p.id]}).includes(v.id),v.id+' missing for '+q);
      }
    }
  }
  assert.deepEqual([firstTitles,firstDescriptions,titlesChecked,descriptionsChecked],[4444,4503,6007,5977]);
  for(const q of ['Anua Heartleaf 77 Soothing Toner','Тоник с хауттюйнией']){
    assert.equal(find({q}).items[0].variant.id,'gc002344');
  }
});

test('full IDs are exact, including hyphens, and hidden products stay hidden',()=>{
  for(const p of products){
    for(const v of p.variants){
      assert.deepEqual(ids({q:v.id.toUpperCase()}),[v.id]);
    }
  }
  assert.equal(find({q:'gc00505'}).total,0);
  assert.equal(find({q:'perf-0039-48d46f9'}).total,0);
  const hidden=JSON.parse(readFileSync(new URL('../data/hidden-products.json',import.meta.url),'utf8'));
  for(const id of hidden)assert.equal(find({q:id}).total,0);
});

test('normalized measurements and exact shade boundaries prevent false matches',()=>{
  for(const amount of ['30мл','30 мл','30ml','30 ML','0,03 л']){
    assert.deepEqual(ids({q:'Anua Hyaluronic Mist '+amount}),['gc005056']);
  }
  assert.equal(find({q:'Anua Hyaluronic Mist 50 мл'}).total,0);
  assert.deepEqual(ids({q:'Dior Sauvage 5 мл'}),['perf-0039-48d46f94']);
  assert.deepEqual(new Set(ids({q:'50 мл'})),new Set(ids({volume:50})));
  assert.equal(find({q:'50 мл',ids:['gc000087','gc003617']}).total,0);
  assert.deepEqual(ids({q:'0.5N'}),ids({q:'0,5N'}));
  const shades=all({shade:'0N'});
  assert.ok(shades.length>0&&shades.every(r=>r.variant.label==='0N'));
  assert.ok(all({shade:'00N'}).every(r=>r.variant.label==='00N'));
  assert.equal(find({shade:'1',format:'decant'}).total,0);
});

test('real brands support Cyrillic aliases, accented names, spacing and safe typos',()=>{
  for(const brand of Object.keys(aliases)){
    assert.ok(catalog.brands.some(b=>b.name===brand),brand);
    assert.ok(aliases[brand].every(alias=>terms.matchesBrandName(brand,alias)));
  }
  for(const [a,b] of [['Ануа','Anua'],['диор','Dior'],['Селимакс','Celimax'],
    ['Том Форд','Tom Ford'],['RoundLab','Round Lab'],['Chloe','Chloé'],
    ['Anuaa','Anua'],['Celimxa','Celimax']]){
    assert.deepEqual(new Set(ids({q:a})),new Set(ids({q:b})),a);
  }
  assert.equal(find({q:'ануа'}).total,29);
  assert.equal(find({q:'диор'}).total,139);
  assert.equal(find({q:'ануа 99999 мл'}).total,0);
  assert.equal(find({q:'xxxyyyyyzzzzz'}).total,0);
  assert.equal(find({q:'!!!'}).total,0);
  assert.equal(find({q:'  '}).total,6083);
  assert.equal(find({q:'Essence'}).items[0].product.brand,'Essence','Exact brand precedes generic matches');
});

test('category search and brand facets agree with the selected variant criteria',()=>{
  assert.deepEqual(new Set(ids({q:'парфюмерия'})),new Set(ids({path:'fragrance'})));
  for(const filters of [{q:'ануа'},{q:'Mist',path:'skincare'},{type:'decant'},
    {brand:'Anua|Dior',minPrice:800,maxPrice:6000,volume:30}]){
    const result=find(filters);
    for(const [path,count] of Object.entries(result.childCounts)){
      assert.equal(count,find({...filters,path}).total,path);
    }
    const available=all({...filters,brand:undefined});
    for(const brand of result.brands){
      assert.equal(brand.count,available.filter(r=>r.product.brand===brand.name).length);
    }
    assert.equal(result.brands.reduce((n,b)=>n+b.count,0),available.length);
  }
});

test('decants exclude bottles, factory miniatures and unclassified names',()=>{
  const decants=all({type:'decant'}),minis=all({format:'miniature'}),bottles=all({format:'bottle'});
  assert.deepEqual([decants.length,minis.length,bottles.length],[762,5,295]);
  assert.ok(decants.every(r=>r.variant.format==='Отливант'&&!r.variant.label.includes('миниатюра')));
  assert.ok(minis.every(r=>r.variant.label.startsWith('Заводская миниатюра')));
  assert.ok(bottles.every(r=>r.variant.format==='Флакон'));
  assert.equal(find({format:'decant',type:'decant'}).total,762);
  assert.equal(find({format:'bottle',type:'decant'}).total,0);
  assert.equal(find({q:'отливант Dior Sauvage'}).total,4);
  assert.equal(find({q:'отливант Dior Sauvage',format:'bottle'}).total,0);
  assert.equal(find({volume:3.5,format:'miniature'}).total,1);
});

test('price boundaries are inclusive in rubles, unknown prices remain distinct',()=>{
  assert.equal(find({minPrice:0}).total,5025);
  assert.equal(find({maxPrice:0}).total,0);
  assert.equal(find({minPrice:1500,maxPrice:500}).total,0);
  assert.deepEqual(ids({ids:['parent-0215'],minPrice:1200,maxPrice:1200}),['gc005056']);
  assert.equal(find({format:'decant',minPrice:0}).total,0);
  for(const sort of ['price-asc','price-desc']){
    const prices=all({sort,brand:'Dior'}).map(r=>r.variant.price);
    const known=prices.filter(x=>x!=null);
    assert.deepEqual(prices.slice(0,known.length),known.sort((a,b)=>sort==='price-asc'?a-b:b-a));
    assert.ok(prices.slice(known.length).every(x=>x===null));
  }
});

test('URL price sort labels hand control back to Radix for the ordinary menu',()=>{
  for(const [sort,label] of [['price-asc','Сначала дешевле'],['price-desc','Сначала дороже']]){
    const f=parseFilters({brand:'Dior',sort,maxPrice:'5000'});
    assert.equal(page.priceSortLabel(f.sort),label);
    for(const choice of ['selection','name','brand']){
      const url=catalogUrl('/catalog',f,'sort',choice==='selection'?'':choice);
      const next=parseFilters(Object.fromEntries(new URL(url,'https://local.invalid').searchParams));
      assert.equal(page.priceSortLabel(next.sort),undefined);
      assert.equal(next.brand,'Dior');
      assert.equal(next.maxPrice,5000);
    }
  }
});

test('category navigation, sorting and pagination retain the query and criteria',()=>{
  const request={q:'Dior & Anua',brand:'Dior|Anua',type:'volume',shade:'00N',format:'bottle',
    volume:'30 ML',minPrice:'0',maxPrice:'3000,50',sort:'name',page:'13'};
  const f=parseFilters(request);
  const read=url=>Object.fromEntries(new URL(url,'https://local.invalid').searchParams);
  const params=read(catalogUrl('/catalog/fragrance',f));
  const {page:originalPage,...expected}=request;
  assert.equal(originalPage,'13');
  assert.deepEqual(params,{...expected,volume:'30',maxPrice:'3000.5'});
  assert.deepEqual(read(catalogUrl('/search',f,'sort','brand')),{...params,sort:'brand'});
  assert.deepEqual(read(catalogUrl('/search',f,'page','2')),{...params,page:'2'});
  assert.equal(read(catalogUrl('/search',f,'brand','')).brand,undefined);
  assert.equal(parseFilters({volume:'3,5мл'}).volume,3.5);
  const malformed=parseFilters({minPrice:'NaN',maxPrice:'-1',volume:'30oz',q:['a','b'],format:'other'});
  assert.equal(catalogUrl('/search',malformed),'/search');
});

test('family API and variant listing search the same rows, without splitting saved products',()=>{
  for(const q of ['Anua','Mist 30ml','отливант Dior Sauvage','Тоник с хауттюйнией','парфюмерия','gc005056']){
    const families=all({q},queryCatalog);
    assert.deepEqual(families.map(p=>p.id),[...new Set(all({q}).map(r=>r.product.id))],q);
    assert.equal(queryCatalog({q}).brands.reduce((a,b)=>a+b.count,0),families.length);
  }
  const ids=products.slice(0,501).map(p=>p.id);
  assert.deepEqual(new Set(all({ids},queryCatalog).map(p=>p.id)),new Set(ids));
});

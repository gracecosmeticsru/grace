import test from 'node:test';
import assert from 'node:assert/strict';
import {brandCardTitle,productCardTitle,productCardAccessibleName,stripCardMeasurements} from '../lib/brand-card-title.ts';
import {readFileSync} from 'node:fs';

test('editorial labels are accessible without losing the source identity or duplicating existing words',()=>{
  const russian='Гидрофильное масло для глубокого очищения пор Anua · 200 мл';
  assert.equal(productCardAccessibleName(russian,{en:'Anua Heartleaf Pore Control Cleansing Oil'}),russian+' · Anua Heartleaf Pore Control Cleansing Oil');
  const english='Tom Ford Tobacco Vanille · Флакон 50 мл';
  assert.equal(productCardAccessibleName(english,{ru:'Пряная парфюмерная вода',en:'Tom Ford Tobacco Vanille'}),english+' · Пряная парфюмерная вода');
  assert.equal(productCardAccessibleName(english),english);
  assert.equal(productCardAccessibleName(english,{en:'Tom  Ford Tobacco Vanille'}),english);
});

test('brand focus separates only existing Latin text and preserves every source character',()=>{
  for(const name of [
    'Гидрофильное масло для глубокого очищения пор Anua 200 мл',
    'Гель-пенка для умывания с янтарной кислотой Anua Heartleaf Succinic Moisture Cleansing Foam 150 мл',
    'Увлажняющий капсульный мист с ПДРН Anua PDRN Hyaluronic Acid Mist · 100 мл',
    'Тонер  Anua Heartleaf 77% Clear Pad 70 шт',
  ]){
    const parts=brandCardTitle(name);
    assert.ok(parts);
    assert.equal(parts.prefix+parts.suffix,name);
    assert.ok(parts.suffix.startsWith('Anua'));
  }
  assert.deepEqual(brandCardTitle('Масло Anua 200 мл'),{prefix:'Масло ',suffix:'Anua 200 мл'});
});

test('names without a Russian prefix and a Latin tail are left intact',()=>{
  for(const name of ['', 'Увлажняющий крем 50 мл', 'Anua Heartleaf Oil', 'Anua Масло 200 мл'])assert.equal(brandCardTitle(name),null);
});

test('global cards separate existing Russian copy and English name, omitting displayed measurements',()=>{
  assert.deepEqual(productCardTitle('Матирующая Пенка-праймер для умывания Косточки киви Vitex FRUIT Therapy 200 мл','Vitex','200мл'),{
    description:'Матирующая Пенка-праймер для умывания Косточки киви',title:'Vitex FRUIT Therapy',
  });
  assert.deepEqual(productCardTitle('Bielenda Camellia Oil Эксклюзивное гидрофильное масло для умывания, 140 мл','Bielenda','140 мл'),{
    description:'Эксклюзивное гидрофильное масло для умывания',title:'Bielenda Camellia Oil',
  });
});

test('brand boundary retains Latin abbreviations within the Russian description',()=>{
  const parts=productCardTitle('Осветляющий BB-крем с витамином C Secret Key Finish Up SPF50+ PA++++ 50 мл','Secret Key');
  assert.equal(parts.description,'Осветляющий BB-крем с витамином C');
  assert.equal(parts.title,'Secret Key Finish Up SPF50+ PA++++');
  assert.equal(productCardTitle('Тональная основа SHIK Velvet Cover 101 Cotton','SHIK').title,'SHIK Velvet Cover 101 Cotton');
  assert.equal(productCardTitle('Тонер Anua Heartleaf 77% Clear Pad 70 шт','Anua').title,'Anua Heartleaf 77% Clear Pad');
  assert.equal(productCardTitle('Тонер Anua Heartleaf 77% Clear Pad 70 шт','Anua').description,'Тонер');
  assert.deepEqual(productCardTitle('Brand Крем с витамином C 50 мл','Brand'),{description:'Крем с витамином C',title:'Brand'});
});

test('fallbacks do not invent English or Russian names and preserve variant identifiers',()=>{
  assert.deepEqual(productCardTitle('Увлажняющий крем 50 мл','Бренд не подтверждён','50 мл'),{description:'Увлажняющий крем',title:''});
  assert.deepEqual(productCardTitle('Tom Ford Tobacco Vanille','Tom Ford','Отливант 10 мл'),{description:'',title:'Tom Ford Tobacco Vanille'});
  assert.deepEqual(productCardTitle('Тональная основа SHIK Velvet Cover','SHIK','101 Cotton'),{description:'Тональная основа · 101 Cotton',title:'SHIK Velvet Cover'});
  assert.deepEqual(productCardTitle('',''),{description:'',title:''});
  assert.deepEqual(productCardTitle('La Sultane de Saba Баттер карите (300ml)','La Sultane de Saba','300мл'),{description:'Баттер карите',title:'La Sultane de Saba'});
  assert.deepEqual(productCardTitle('1872 Clive Christian','Clive Christian'),{description:'',title:'1872 Clive Christian'});
});

test('only explicit measurement units disappear; series numbers, percentages and SPF stay',()=>{
  const parts=productCardTitle('Сыворотка Brand No. 5 10% SPF50 1.5 fl oz','Brand','Стандарт');
  assert.equal(parts.title,'Brand No. 5 10% SPF50');
  assert.equal(parts.description,'Сыворотка');
  assert.equal(productCardTitle('Набор Brand Duo 2×50ml','Brand').description,'Набор');
  assert.deepEqual(productCardTitle("Chanel N°5 L'Eau 50 мл",'Chanel'),{description:'',title:"Chanel N°5 L'Eau"});
  assert.deepEqual(productCardTitle('Chanel No.5 L’Eau','Chanel'),{description:'',title:'Chanel No.5 L’Eau'});
  assert.deepEqual(productCardTitle('Medicube PDRN Pink Hyaluronic Moisturizing Cream50ml','Medicube','50мл'),{description:'',title:'Medicube PDRN Pink Hyaluronic Moisturizing Cream'});
  assert.deepEqual(productCardTitle("HFC Devil's Intrigue75ml",'HFC','75 мл'),{description:'',title:"HFC Devil's Intrigue"});
  assert.deepEqual(productCardTitle('Шампунь Shiseido Fino 500 мл','Shiseido','500 мл'),{description:'Шампунь',title:'Shiseido Fino'});
  assert.deepEqual(productCardTitle('Крем Ecolab Argana SPA 350 мл','Ecolab','350 мл'),{description:'Крем',title:'Ecolab Argana SPA'});
});

test('verified optional copy overrides only its own field without splitting authored language',()=>{
  const original='Увлажняющий крем Anua 50 мл';
  assert.deepEqual(productCardTitle(original,'Anua','50мл',{ru:'Крем с витамином C',en:'Anua Moisture Cream'}),{description:'Крем с витамином C',title:'Anua Moisture Cream'});
  assert.deepEqual(productCardTitle(original,'Anua','50мл',{en:'Anua Moisture Cream'}),{description:'Увлажняющий крем',title:'Anua Moisture Cream'});
  assert.deepEqual(productCardTitle(original,'Anua','50мл',{ru:'Крем для лица'}),{description:'Крем для лица',title:'Anua'});
  assert.deepEqual(productCardTitle(original,'Anua','50мл',{ru:'',en:''}),productCardTitle(original,'Anua','50мл'));
  assert.deepEqual(productCardTitle('Тональная основа SHIK Velvet Cover 101 Cotton','SHIK','101 Cotton',{ru:'Тональная основа лица',en:'SHIK Velvet Cover'}),{description:'Тональная основа лица · 101 Cotton',title:'SHIK Velvet Cover'});
  assert.deepEqual(productCardTitle('Крем Brand SPF15','Brand','1',{ru:'Тональный крем лица',en:'Brand SPF15'}),{description:'Тональный крем лица · 1',title:'Brand SPF15'});
});

test('current catalogue keeps non-measurement words and shade identities while full accessible names stay intact',()=>{
  const products=JSON.parse(readFileSync(new URL('../data/products.json',import.meta.url),'utf8'));
  const words=value=>value.match(/\p{L}+|\p{N}+/gu)||[];
  const compact=value=>value.toLocaleLowerCase('ru').replace(/(?<=\d)\s*ml\b/g,'мл').replace(/(?<=\d)\s*g\b/g,'г').replace(/\s+/g,'');
  for(const product of products)for(const variant of product.variants){
    const parts=productCardTitle(product.name,product.brand,variant.label);
    const displayed=parts.description+' '+parts.title;
    const output=words(displayed);
    for(const word of words(stripCardMeasurements(product.name)))assert.ok(output.includes(word),`${product.id}: lost source word ${word}`);
    const visibleVariant=stripCardMeasurements(variant.label).replace(/[:：]/g,' ').trim();
    if(visibleVariant&&!['стандарт','стандартный','один вариант','флакон','отливант','объём','объем','вес','набор'].includes(visibleVariant.toLocaleLowerCase('ru'))){
      assert.ok(compact(displayed).includes(compact(visibleVariant)),`${product.id}/${variant.id}: lost visible variant ${visibleVariant}`);
    }
    const fullName=product.name+' · '+variant.label;
    assert.equal(productCardAccessibleName(fullName),fullName);
  }
});


test('measurement removal handles joined units, multipacks, counts and authored fields without touching shade/series codes',()=>{
  for(const [input,output] of [
    ['Brand Cream50ml','Brand Cream'],['HFC Intrigue75ml','HFC Intrigue'],
    ['Набор Brand 2×50ml + 3*5 г','Набор Brand'],['Набор Brand 50 мл x2','Набор Brand'],
    ['Патчи Brand 60 шт. (30 пар)','Патчи Brand'],['Набор Brand 2x3x7ml/5g','Набор Brand'],
    ['Капсулы Brand 30 капсул','Капсулы Brand'],['Сыворотка Brand 1,5 fl. oz','Сыворотка Brand'],
    ["Chanel N°5 L'Eau 50ml","Chanel N°5 L'Eau"],
    ['Brand SPF50+ PA++++ 50 Series 101 Cotton 77% 200ml','Brand SPF50+ PA++++ 50 Series 101 Cotton 77%'],
    ['Enough Ultra X10 SPF50+ PA+++ №21','Enough Ultra X10 SPF50+ PA+++ №21']
  ])assert.equal(stripCardMeasurements(input),output,input);
  assert.deepEqual(productCardTitle('Крем ma:nyo 50мл','ma:nyo','101 Cotton 50ml',{ru:'Крем: для лица 50 мл',en:'ma:nyo Moisture Cream 2×50ml'}),{description:'Крем для лица · 101 Cotton',title:'ma:nyo Moisture Cream'});
  assert.deepEqual(productCardTitle('Парфюм Brand 50 мл','Brand','Отливант 5 мл',{ru:'Пряная парфюмерная вода',en:'Brand Eau de Parfum 50ml'}),{description:'Пряная парфюмерная вода',title:'Brand Eau de Parfum'});
  assert.equal(productCardAccessibleName('Крем ma:nyo 50мл · 101 Cotton'), 'Крем ma:nyo 50мл · 101 Cotton');
  assert.equal(productCardAccessibleName('Исходное имя 50 мл',{ru:'Крем: для лица 50 мл',en:'Brand Cream50ml'}),'Исходное имя 50 мл · Крем для лица · Brand Cream');
});

test('only the exact contradictory factory-miniature format is shortened for display',()=>{
  for(const label of ['Отливант Заводская миниатюра 5 мл','отливант  заводская миниатюра 3,5 мл']){
    assert.deepEqual(productCardTitle("Dior J'adore L'Or",'Dior',label),{description:'Миниатюра',title:"Dior J'adore L'Or"});
  }
  const copy={ru:'Духи с жасмином'};
  assert.equal(productCardTitle("Dior J'adore L'Or",'Dior','Отливант Заводская миниатюра 3,5 мл',copy).description,'Духи с жасмином · Миниатюра');
  for(const [label,description] of [
    ['Отливант 5 мл',''],['Флакон 50 мл',''],['Отливант','Отливант'],
    ['Заводская миниатюра 5 мл','Заводская миниатюра'],
    ['Отливант Заводская миниатюра Edition 2','Отливант Заводская миниатюра Edition 2'],
    ['101 Cotton','101 Cotton'],['SPF50+ PA++++','SPF50+ PA++++'],['Series 10','Series 10'],
  ])assert.equal(productCardTitle('Brand Product','Brand',label).description,description,label);
  const fullName="Dior J'adore L'Or · Отливант Заводская миниатюра 3,5 мл";
  assert.equal(productCardAccessibleName(fullName),fullName);
  assert.equal(productCardAccessibleName(fullName,copy),fullName+' · Духи с жасмином');
});

test('all five catalogue factory miniatures retain their format without changing the source variants',()=>{
  const products=JSON.parse(readFileSync(new URL('../data/products.json',import.meta.url),'utf8'));
  const found=[];
  for(const product of products)for(const variant of product.variants){
    const label=product.decant&&variant.format!=='Флакон'?`Отливант ${variant.label}`:variant.label;
    if(!/^Отливант Заводская миниатюра$/i.test(stripCardMeasurements(label)))continue;
    found.push(variant.id);
    const original=JSON.stringify(variant);
    assert.equal(productCardTitle(product.name,product.brand,label).description,'Миниатюра');
    assert.equal(JSON.stringify(variant),original);
    const fullName=product.name+' · '+label;
    assert.equal(productCardAccessibleName(fullName),fullName);
  }
  assert.deepEqual(found.sort(),[
    'perf-0179-01314e65','perf-0180-a31664df','perf-0181-01314e65','perf-0182-e7ab2aa7','perf-0183-863ca9c8',
  ]);
});

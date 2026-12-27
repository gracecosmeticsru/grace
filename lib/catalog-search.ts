import cardCopy from '@/data/product-card-copy.json';
import type {ProductCardCopy} from './brand-card-title';
import {brandTerms,normalize,tokens} from './catalog-terms';
import type {CatalogFilters,NavNode,Variant,VariantCatalogItem as Item} from './catalog-types';

const copy:Record<string,ProductCardCopy>=cardCopy;
const formats={miniature:'заводская миниатюра',bottle:'флакон',decant:'отливант распив'};

export function variantFormat(variant:Variant){
  // Five factory minis are tagged as decants in the source.
  if(/^заводская миниатюра(?=\s|$)/iu.test(variant.label))return 'miniature';
  if(variant.format==='Флакон')return 'bottle';
  if(variant.format==='Отливант')return 'decant';
}

export function matchesVariant({product,variant}:Item,f:CatalogFilters){
  if(f.type==='shade'&&variant.type!=='Оттенок')return false;
  if(f.type==='volume'&&(variant.type!=='Объём'||product.variants.length<2))return false;
  if(f.type==='decant'&&variantFormat(variant)!=='decant')return false;
  if(f.format&&f.format!==variantFormat(variant))return false;
  if(f.shade){
    if(variant.type!=='Оттенок')return false;
    const shade=normalize(f.shade).replace(/(\d),(\d)/g,'$1.$2');
    const label=normalize(variant.label).replace(/(\d),(\d)/g,'$1.$2');
    if(label!==shade&&!label.split(/\s+/).includes(shade))return false;
  }
  if(f.volume!==undefined&&!volumeTerms(product.name,variant).includes(f.volume+'ml'))return false;
  if(f.minPrice!==undefined||f.maxPrice!==undefined){
    if(variant.price===null||variant.price<=0)return false;
    if(f.minPrice!==undefined&&variant.price<f.minPrice)return false;
    if(f.maxPrice!==undefined&&variant.price>f.maxPrice)return false;
  }
  return true;
}

const isVolume=(term:string)=>/^\d+(?:\.\d+)?ml$/.test(term);
const cachedVolumes=new WeakMap<Variant,string[]>();
function volumeTerms(name:string,variant:Variant){
  let volumes=cachedVolumes.get(variant);
  if(!volumes){
    volumes=tokens(variant.label).filter(isVolume);
    if(!volumes.length)volumes=tokens(name).filter(isVolume);
    cachedVolumes.set(variant,volumes);
  }
  return volumes;
}

// Correct only one unambiguous edit in a long word. Never fix numbers or IDs.
function oneEdit(a:string,b:string){
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}

type Hits=Map<Item,number>;

export function buildCatalogSearch(rows:Item[],navigation:NavNode[]){
  const terms=new Map<string,Hits>();
  const exact=new Map<string,Set<Item>>();
  const categories=new Map(navigation.map(n=>[n.path,tokens(n.label)]));
  const brands=new Map([...new Set(rows.map(r=>r.product.brand))].map(brand=>[brand,brandTerms(brand).map(tokens)]));

  function add(row:Item,key:string,weight:number){
    let hits=terms.get(key);
    if(!hits){hits=new Map();terms.set(key,hits);}
    hits.set(row,Math.max(weight,hits.get(row)??0));
  }
  function index(row:Item,keys:string[],weight:number,boostPhrase=false){
    for(const key of keys)add(row,key,weight);
    if(boostPhrase&&keys.length){
      const phrase=keys.join(' ');
      if(!exact.has(phrase))exact.set(phrase,new Set());
      exact.get(phrase)!.add(row);
    }
  }

  for(const row of rows){
    const {product:p,variant:v}=row;
    const format=variantFormat(v);
    const visible=copy[p.id];
    // Never tokenize internal codes: gc005055 must not match "50 мл".
    for(const code of [p.id,v.id,v.sku])if(code)add(row,'#'+normalize(code),20);
    // Index both editorial lines plus their raw fallback. A concrete variant
    // volume overrides conflicting text in the source product name.
    const volumes=volumeTerms(p.name,v);
    index(row,tokens(p.name).filter(t=>!isVolume(t)||volumes.includes(t)),4,true);
    if(visible?.ru)index(row,tokens(visible.ru),5,true);
    if(visible?.en)index(row,tokens(visible.en),5,true);
    index(row,tokens(v.label),6);
    for(const keys of brands.get(p.brand)!)index(row,keys,5,true);
    for(const path of p.paths)index(row,categories.get(path)??[],1);
    if(format)index(row,tokens(formats[format]),6);
  }

  const words=[...terms.keys()].filter(k=>/^\p{L}{4,}$/u.test(k));
  function lookup(term:string){
    const direct=terms.get(term);
    if(direct||!/^\p{L}{3,32}$/u.test(term))return direct;
    const prefix=new Map<Item,number>();
    let correction:string|undefined,ambiguous=false;
    for(const word of words){
      if(word.startsWith(term)){
        for(const row of terms.get(word)!.keys())prefix.set(row,1);
      }else if(!ambiguous&&term.length>=5&&oneEdit(term,word)){
        if(correction)ambiguous=true;
        correction=word;
      }
    }
    if(prefix.size)return prefix;
    if(correction&&!ambiguous)return terms.get(correction);
  }

  return function search(query:string):Hits{
    const code=terms.get('#'+normalize(query));
    if(code)return code;
    const keys=tokens(query);
    const matches:Hits[]=[];
    for(const key of new Set(keys)){
      const hits=lookup(key);
      if(!hits)return new Map();
      matches.push(hits);
    }
    if(!matches.length)return new Map();
    matches.sort((a,b)=>a.size-b.size);
    const boost=exact.get(keys.join(' '));
    const result:Hits=new Map();
    for(const row of matches[0].keys()){
      let score=boost?.has(row)?50:0;
      for(const hits of matches){
        const weight=hits.get(row);
        if(!weight){score=0;break;}
        score+=weight;
      }
      if(score)result.set(row,score);
    }
    return result;
  };
}

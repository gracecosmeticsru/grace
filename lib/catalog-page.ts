import type {CatalogFilters} from './catalog-types';
export type PageQuery=Record<string,string|string[]|undefined>;

function decimal(text?:string){
  if(text&&/^\d+(?:[.,]\d+)?$/.test(text)){
    const value=Number(text.replace(',','.'));
    if(Number.isFinite(value))return value;
  }
}

export function parseFilters(q:PageQuery,path?:string):CatalogFilters{
  const one=(key:string)=>typeof q[key]==='string'?q[key].trim()||undefined:undefined;
  const format=one('format'),type=one('type'),sort=one('sort');
  const volume=decimal(one('volume')?.replace(/\s*(мл|ml)$/iu,''));
  return {
    path,q:one('q'),brand:one('brand'),page:Number(one('page'))||1,
    sort:sort&&['selection','name','brand','price-asc','price-desc'].includes(sort)?sort:undefined,
    type:type&&['shade','volume','decant'].includes(type)?type:undefined,
    format:format==='decant'||format==='bottle'||format==='miniature'?format:undefined,
    volume,shade:one('shade'),minPrice:decimal(one('minPrice')),maxPrice:decimal(one('maxPrice')),
  };
}

// The two URL-only price modes have no SelectItem. Radix supplies its own
// title for the three menu options only when SelectValue children are undefined.
export function priceSortLabel(sort?:string){
  if(sort==='price-asc')return 'Сначала дешевле';
  if(sort==='price-desc')return 'Сначала дороже';
  return undefined;
}

export function hasVariantFilters(f:CatalogFilters){
  return !!(f.type||f.shade||f.format||f.volume!==undefined||f.minPrice!==undefined||f.maxPrice!==undefined);
}

// Criteria survive drilling into a category or changing sort. Page is explicit.
export function catalogUrl(pathname:string,f:CatalogFilters,key?:string,value?:string){
  const params=new URLSearchParams();
  for(const name of ['q','brand','sort','type','volume','shade','format','minPrice','maxPrice'] as const){
    const current=f[name];
    if(current!==undefined&&current!=='')params.set(name,String(current));
  }
  if(key){
    if(value)params.set(key,value);
    else params.delete(key);
  }
  const query=params.toString();
  return pathname+(query?'?'+query:'');
}

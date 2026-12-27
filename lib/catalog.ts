import {buildCatalogSearch,matchesVariant} from './catalog-search';
import rawProducts from '@/data/products.json';
import rawNavigation from '@/data/navigation.json';
import rawBrands from '@/data/brands.json';
import summary from '@/data/summary.json';
import productImages from '@/data/product-images.json';
import cardCopy from '@/data/product-card-copy.json';
import {isProductVisible} from './product-visibility';
import type { Product, NavNode, Brand, CatalogFilters, CatalogResult, VariantCatalogItem, VariantCatalogResult } from './catalog-types';
// Only send the two public captions for each rendered item, never the entire dictionary.
const captions:Record<string,Product['cardCopy']>=cardCopy;
export const products:Product[]=(rawProducts as Product[]).filter(p=>isProductVisible(p.id)).map(p=>{
  const copy=captions[p.id];
  return {...p,image:(productImages as Record<string,string>)[p.id]||p.image,
    ...(copy ? {cardCopy:{...(copy.ru ? {ru:copy.ru} : {}),...(copy.en ? {en:copy.en} : {})}} : {})};
});
export const navigation=(rawNavigation as NavNode[]).map(node=>({...node,count:products.filter(p=>p.paths.some(path=>path===node.path||path.startsWith(node.path+'/'))).length}));
export const brands=(rawBrands as Brand[]).map(brand=>({...brand,count:products.filter(p=>p.brand===brand.name).length}));
export {summary};
export const roots=navigation.filter(n=>!n.parent);
const productMap=new Map(products.map(p=>[p.id,p]));
const variantItems:VariantCatalogItem[]=products.flatMap(product=>product.variants.map(variant=>({product,variant})));
export const variantNavigation=navigation.map(node=>({...node,count:products.reduce((count,p)=>count+(p.paths.some(path=>path===node.path||path.startsWith(node.path+'/'))?p.variants.length:0),0)}));
export const variantBrands=brands.map(brand=>({...brand,count:products.reduce((count,p)=>count+(p.brand===brand.name?p.variants.length:0),0)}));
const featuredBrands=['Anua','Celimax','Dr. Althea','Round Lab','Rare Beauty','Dior','Tom Ford','La Sultane de Saba','Sol de Janeiro','Hempz'];
const compareProducts=(sort?:string)=>(a:Product,b:Product)=>{
  if(sort==='name')return a.name.localeCompare(b.name,'ru');
  if(sort==='brand')return a.brand.localeCompare(b.brand,'ru')||a.name.localeCompare(b.name,'ru');
  const ai=featuredBrands.indexOf(a.brand),bi=featuredBrands.indexOf(b.brand);
  return (ai<0?999:ai)-(bi<0?999:bi)||b.variants.length-a.variants.length;
};
let search:ReturnType<typeof buildCatalogSearch>|undefined;
function selectVariants(f:CatalogFilters,families=false){
  const q=f.q?.trim();
  const ranking=q?(search??=buildCatalogSearch(variantItems,navigation))(q):undefined;
  const ids=f.ids?new Set(f.ids):undefined;
  const selected=new Set(f.brand?.split('|').filter(Boolean));
  const counts=new Map<string,number>();
  const counted=families?new Set<Product>():null;
  const found:VariantCatalogItem[]=[];
  for(const item of ranking?.keys()??variantItems){
    const p=item.product;
    if(ids&&!ids.has(p.id))continue;
    if(f.path&&!p.paths.some(x=>x===f.path||x.startsWith(f.path+'/')))continue;
    if(!matchesVariant(item,f))continue;
    if(!counted?.has(p))counts.set(p.brand,(counts.get(p.brand)??0)+1);
    counted?.add(p);
    if(!selected.size||selected.has(p.brand))found.push(item);
  }
  const compare=compareProducts(f.sort);
  found.sort((a,b)=>{
    if(f.sort==='price-asc'||f.sort==='price-desc'){
      const x=a.variant.price,y=b.variant.price;
      if(x===null||y===null)return Number(x===null)-Number(y===null);
      return (x-y)*(f.sort==='price-desc'?-1:1);
    }
    if(ranking&&(!f.sort||f.sort==='selection')){
      const diff=ranking.get(b)!-ranking.get(a)!;
      if(diff)return diff;
    }
    return compare(a.product,b.product);
  });
  const facets=brands.filter(b=>counts.has(b.name)).map(b=>({...b,count:counts.get(b.name)!}));
  return {found,facets};
}

function pageOf<T>(found:T[],requested?:number){
  const total=found.length,pages=Math.max(1,Math.ceil(total/24));
  const page=Math.min(pages,Math.max(1,Math.floor(Number(requested)||1)));
  return {items:found.slice((page-1)*24,page*24),total,page,pages};
}

export function getProduct(id:string){return productMap.get(id.toLowerCase());}

export function queryCatalog(f:CatalogFilters={}):CatalogResult{
  const {found,facets}=selectVariants(f,true);
  // Keep the family API shape and every sibling variant for saved products.
  const families=[...new Set(found.map(row=>row.product))];
  const {items,...paging}=pageOf(families,f.page);
  return {products:items,...paging,brands:facets};
}

export function queryVariantCatalog(f:CatalogFilters={}):VariantCatalogResult{
  const {found,facets}=selectVariants(f);
  const childCounts:Record<string,number>={};
  if(f.q||f.brand||f.type||f.shade||f.format||f.ids||
    f.minPrice!==undefined||f.maxPrice!==undefined||f.volume!==undefined){
    const children=variantNavigation.filter(n=>n.parent===(f.path||null));
    for(const node of children){
      childCounts[node.path]=found.filter(({product})=>
        product.paths.some(path=>path===node.path||path.startsWith(node.path+'/'))).length;
    }
  }
  return {...pageOf(found,f.page),brands:facets,childCounts};
}
export function featured(path:string,count=8){
 const pool=products.filter(p=>!path||p.paths.some(x=>x===path||x.startsWith(path+'/')));
 const picked:Product[]=[];const used=new Set<string>();
 for(const p of pool)if(!used.has(p.brand)){picked.push(p);used.add(p.brand);}
 for(const p of pool)if(!picked.includes(p))picked.push(p);
 return picked.slice(0,count);
}

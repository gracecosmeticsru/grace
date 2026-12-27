import {notFound} from 'next/navigation';
import {getProduct,queryCatalog,navigation} from '@/lib/catalog';
import {defaultCardVariant} from '@/lib/home-variants';
import ProductDetail from '@/components/product-detail';
import {getProductContent} from '@/lib/product-content';
import {pageSeo,productJsonLd,productPath} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';

type Props={params:Promise<{id:string}>;searchParams:Promise<{variant?:string|string[];choose?:string}>};
export async function generateMetadata({params,searchParams}:Props){
  const product=getProduct((await params).id);
  if(!product)return pageSeo(null,null,{title:'Товар не найден'});
  const query=await searchParams;
  const valid=query.variant===undefined || product.variants.some(v=>v.id===query.variant);
  return pageSeo(await storefrontOrigin(),productPath(product),{
    title:product.name,
    description:product.name+'. '+(product.variants.length>1?'Выбор варианта в карточке. ':'')+'Каталог Grace Cosmetics.',
  },valid && !query.choose);
}
export default async function Product({params,searchParams}:Props){
  const {id}=await params;
  const p=getProduct(id);
  if(!p)notFound();
  const query=await searchParams;
  const requested=typeof query.variant==='string'?query.variant:undefined;
  const initialVariantId=p.variants.find(v=>v.id===requested)?.id||p.variants[0]?.id;
  const parts=(p.paths[0]||'').split('/');
  const trail=parts.map((_,i)=>navigation.find(n=>n.path===parts.slice(0,i+1).join('/'))).filter(Boolean) as typeof navigation;
  const related=queryCatalog({path:p.paths[0]}).products.filter(item=>item.id!==p.id).slice(0,4).map(product=>({product,variant:defaultCardVariant(product)}));
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:productJsonLd(p,await storefrontOrigin())}}/>
    <ProductDetail key={p.id+':'+initialVariantId} product={p} trail={trail} related={related} initialVariantId={initialVariantId} contentByVariant={getProductContent(p)}/>
  </>;
}

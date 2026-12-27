import {redirect} from 'next/navigation';
import BrandsView from '@/components/brands-view';
import {variantBrands as brands} from '@/lib/catalog';
import type {PageQuery} from '@/lib/catalog-page';
import {pageSeo} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';

export async function generateMetadata(){
  return pageSeo(await storefrontOrigin(),'/brands',{title:'Бренды A–Я',description:'Бренды косметики и парфюмерии в каталоге Grace Cosmetics. Найдите марку по названию и откройте её товары.'});
}
export default async function Brands({searchParams}:{searchParams:Promise<PageQuery>}){const q=await searchParams;if(typeof q.name==='string'){const b=brands.find(b=>b.name===q.name);if(b)redirect('/brands/'+b.slug);}return <BrandsView brands={brands}/>;}

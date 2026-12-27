import {notFound} from 'next/navigation';
import CatalogView from '@/components/catalog-view';
import {queryVariantCatalog,variantNavigation,brands,variantBrands} from '@/lib/catalog';
import {parseFilters,type PageQuery} from '@/lib/catalog-page';
import {listingSeo,hasBrand} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';
type Props={params:Promise<{slug:string}>;searchParams:Promise<PageQuery>};

export async function generateMetadata({params,searchParams}:Props){
  const {slug}=await params;
  const brand=variantBrands.find(b=>b.slug===slug);
  return listingSeo(await storefrontOrigin(),'/brands/'+slug,brand?.name||'Бренд',
    'Товары '+(brand?.name||'бренда')+' в Grace Cosmetics. Перейдите к карточке, чтобы посмотреть доступные варианты.',
    brand && hasBrand(brand.name) ? brand.count : 0,await searchParams);
}
export default async function Brand({params,searchParams}:Props){const {slug}=await params;const b=brands.find(b=>b.slug===slug);if(!b)notFound();const filters={...parseFilters(await searchParams),brand:b.name};return <CatalogView title={b.name} result={queryVariantCatalog(filters)} nodes={variantNavigation} filters={filters}/>;}

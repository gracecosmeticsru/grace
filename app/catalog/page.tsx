import CatalogView from '@/components/catalog-view';
import {queryVariantCatalog,variantNavigation,products} from '@/lib/catalog';
import {parseFilters,type PageQuery} from '@/lib/catalog-page';
import {listingSeo} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';

const variantCount=products.reduce((total,p)=>total+p.variants.length,0);
export async function generateMetadata({searchParams}:{searchParams:Promise<PageQuery>}){
  return listingSeo(await storefrontOrigin(),'/catalog','Каталог','Косметика и парфюмерия Grace Cosmetics по брендам и категориям. Выбор оттенков, форматов и объёмов.',variantCount,await searchParams);
}
export default async function Catalog({searchParams}:{searchParams:Promise<PageQuery>}){const filters=parseFilters(await searchParams);return <CatalogView result={queryVariantCatalog(filters)} nodes={variantNavigation} filters={filters}/>;}

import CatalogView from '@/components/catalog-view';
import {queryVariantCatalog,variantNavigation} from '@/lib/catalog';
import {parseFilters,type PageQuery} from '@/lib/catalog-page';
export const metadata={title:'Поиск',robots:{index:false,follow:false}};
export default async function Search({searchParams}:{searchParams:Promise<PageQuery>}){const filters=parseFilters(await searchParams);return <CatalogView title="Найти своё" result={queryVariantCatalog(filters)} nodes={variantNavigation} filters={filters}/>;}

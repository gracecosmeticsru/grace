import {notFound} from 'next/navigation';
import CatalogView from '@/components/catalog-view';
import {queryVariantCatalog,variantNavigation as navigation} from '@/lib/catalog';
import {parseFilters,type PageQuery} from '@/lib/catalog-page';
import {listingSeo} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';
type Props={params:Promise<{path:string[]}>;searchParams:Promise<PageQuery>};

export async function generateMetadata({params,searchParams}:Props){
  const path=(await params).path.join('/');
  const node=navigation.find(n=>n.path===path);
  return listingSeo(await storefrontOrigin(),'/catalog/'+path,node?.name||'Каталог',
    (node?.name||'Каталог')+' — товары раздела, бренды и варианты в Grace Cosmetics.',node?.count||0,await searchParams);
}
export default async function Category({params,searchParams}:Props){const {path}=await params;const node=navigation.find(n=>n.path===path.join('/'));if(!node)notFound();const filters=parseFilters(await searchParams,node.path);return <CatalogView result={queryVariantCatalog(filters)} nodes={navigation} filters={filters} node={node}/>;}

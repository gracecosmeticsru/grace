import { notFound } from 'next/navigation';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import Link from '@/components/site-link';
import ShowcaseProductCard from '@/components/showcase-product-card';
import VariantProductCard from '@/components/variant-product-card';
import { collections, getCollection } from '@/lib/collections';
import { resolveProductVariant } from '@/lib/variant-product';
import { graceCollections } from '@/lib/grace-collections';
import CollectionProducts from '@/components/collection-products';
import styles from '@/components/grace-collection-page.module.css';
import '@/components/brand-focus.module.css';

import {pageSeo} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const collection = getCollection((await params).slug);
  return pageSeo(await storefrontOrigin(),collection?.products.length ? '/collections/'+collection.slug : null,
    {title:collection?.title||'Подборка',description:collection?.description});
}
export default async function CollectionPage({ params }: Props) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();
  const graceCollection=graceCollections.find(item=>item.slug===collection.slug);
  if(graceCollection) return <main id="main" className={styles.page} data-grace-collection={collection.slug}>
    <h1>{collection.title}</h1>
    <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><ChevronRight/><Link href="/collections">Все подборки</Link><ChevronRight/><span aria-current="page">{collection.title}</span></nav>
    <div className={styles.intro}>{graceCollection.intro.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div>
    <section className={styles.goods} aria-labelledby="collection-products-title">
      <h2 id="collection-products-title">Товары образа</h2>
      <CollectionProducts items={collection.products.map(product=>({product,variant:resolveProductVariant(product,collection.variantIds?.[product.id])}))}/>
    </section>
    <div className={styles.back}><Link href="/collections"><ArrowLeft size={18}/>Все подборки Grace</Link></div>
  </main>;
  return <main id="main" className="wrap curated-main">
    <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><ChevronRight/><span>{collection.title}</span></nav>
    <div className="curated-intro">
      <div><span className="curated-kicker">{collection.line}</span><h1>{collection.title}</h1><p>{collection.description}</p></div>
      <span className="curated-count">{collection.products.length} находок Grace</span>
    </div>
    <div className="curated-grid">{collection.products.map(product => collection.variantIds
      ? <VariantProductCard key={product.id} product={product} variant={resolveProductVariant(product,collection.variantIds[product.id])}/>
      : <ShowcaseProductCard key={product.id} product={product} promotion={collection.slug==='sale'?'Промо-выбор':undefined}/>)}</div>
  </main>;
}

import Link from '@/components/site-link';
import {CollectionTiles} from '@/components/brand-focus';
import styles from '@/components/brand-focus.module.css';

import {pageSeo} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';

export async function generateMetadata(){return pageSeo(await storefrontOrigin(),'/collections',{title:'Все подборки Grace',description:'Шесть подборок Grace: очищение лица, макияж губ, уход за телом и волосами, зимний комфорт и идеи подарков.'});}

export default function CollectionsPage(){
  return <main id="main" className={styles.index}>
    <nav className="breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span aria-hidden="true">/</span><span>Все подборки</span></nav>
    <header className={styles.indexHeading}><h1>Все подборки Grace</h1></header>
    <CollectionTiles/>
  </main>;
}

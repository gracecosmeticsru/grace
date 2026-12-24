import Link from '@/components/site-link';
import {graceCollections} from '@/lib/grace-collections';
import styles from './brand-focus.module.css';

export function CollectionTiles({limit}:{limit?:number}) {
  return <div id="grace-collection-tiles" className={styles.grid}>
      {graceCollections.slice(0,limit).map(collection=><Link key={collection.slug} href={'/collections/'+collection.slug} className={styles.card} aria-label={collection.title}>
        <div className={styles.cover}>
          <img className={styles.art} src={'/images/collections/'+collection.slug+'.png'} alt="" loading="lazy" decoding="async" draggable={false}/>
        </div>
        <h3 className={styles.title}>{collection.title}</h3>
      </Link>)}
    </div>;
}

export default function GraceCollections() {
  return <section className={'home-section '+styles.section} aria-labelledby="grace-collections-title">
    <div className={styles.heading}>
      <h2 id="grace-collections-title"><Link href="/collections">Подборки от Grace</Link></h2>
      <Link href="/collections" className={styles.viewAll}>Все подборки</Link>
    </div>
    <CollectionTiles limit={4}/>
  </section>;
}

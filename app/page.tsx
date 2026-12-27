import Storefront from '@/components/storefront';
import {HomeJournal} from '@/components/journal';
import {featured,products,getProduct} from '@/lib/catalog';
import {pageSeo} from '@/lib/seo';
import {storefrontOrigin} from '@/lib/seo-runtime';

export async function generateMetadata(){return pageSeo(await storefrontOrigin(),'/',{});}

export default function Home(){
 const ids=['gc002705','gc003374','perf-0139','gc005173','gc001774','parent-0012','parent-0007','gc002344','gc004334','parent-0215'];
 const highlights=ids.map(getProduct).filter((p):p is NonNullable<typeof p>=>Boolean(p));
 return <Storefront journal={<HomeJournal/>} highlights={highlights} brandProducts={products.filter(p=>p.brand==='Anua').slice(0,10)} selections={{skincare:featured('skincare',10),makeup:featured('makeup',10),fragrance:featured('fragrance',10),hair:featured('hair',10),body:featured('body',10)}}/>;
}

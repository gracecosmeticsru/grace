import type {Metadata} from 'next';
import type {Product} from './catalog-types';
import type {PageQuery} from './catalog-page';

export const noIndex = {index:false, follow:false};

// No default host. A review build, a different incoming host, or a missing
// production setting must never advertise a public URL.
export function publishedOrigin(config: {
  GRACE_SITE_ORIGIN?:string; GRACE_INDEXING_ENABLED?:string;
}, host:string|null, preview:boolean) {
  const value=config.GRACE_SITE_ORIGIN;
  if (preview || config.GRACE_INDEXING_ENABLED!=='1' || !value || !host) return null;
  try {
    const url=new URL(value);
    if (url.protocol!=='https:' || ![url.origin,url.origin+'/'].includes(value) ||
        url.port || url.hostname!==host.toLowerCase() || !url.hostname.includes('.') ||
        !url.hostname.split('.').every(part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part)) ||
        /^\d+$/.test(url.hostname.split('.').at(-1)!) ||
        /(^|\.)(localhost|local|test|invalid|workers\.dev|pages\.dev|chatgpt\.site)$/.test(url.hostname)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const hasBrand=(name:string)=>Boolean(name.trim()) && name.trim()!=='Бренд не подтверждён';

export function pageSeo(origin:string|null, path:string|null, content:Pick<Metadata,'title'|'description'>,
  indexable=true):Metadata {
  if (!origin || !path) return {...content,robots:noIndex};
  return {...content,robots:{index:indexable,follow:true},alternates:{canonical:origin+path}};
}

// Only a clean listing or a real page in that listing is a distinct document.
// All faceted, sorted and search views point to the unfiltered first page.
export function listingSeo(origin:string|null, path:string, title:string, description:string, count:number, query:PageQuery) {
  const page=query.page===undefined ? 1 : Number(query.page);
  const clean=Object.keys(query).every(key=>key==='page') &&
    (query.page===undefined || String(page)===query.page) &&
    Number.isInteger(page) && page>=1 && (page-1)*24<count;
  const paged=clean && page>1;
  return pageSeo(origin,count>0 ? path+(paged?'?page='+page:'') : null,
    {title:title+(paged?' · Страница '+page:''),description},clean);
}

export const productPath=(p:Product)=>'/product/'+encodeURIComponent(p.id);

// Product-level facts stay true while a visitor changes the variant in place.
// No offer, price, inventory claim, unidentified brand or third-party image.
export function productJsonLd(product:Product,origin:string|null) {
  return JSON.stringify({
    '@context':'https://schema.org','@type':'Product',name:product.name,
    ...(hasBrand(product.brand) ? {brand:{'@type':'Brand',name:product.brand}} : {}),
    ...(origin ? {url:origin+productPath(product)} : {}),
  }).replace(/</g,'\\u003c');
}

export function robotsText(origin:string|null) {
  return origin
    ? 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n';
}

export function sitemapXml(origin:string, paths:string[]) {
  const urls=[...new Set(paths)].map(path=>'<url><loc>'+origin+path.replace(/&/g,'&amp;')
    .replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</loc></url>');
  return ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,'</urlset>',''].join('\n');
}

import {products,variantBrands,variantNavigation} from './catalog';
import {collections} from './collections';
import {autumnEditorial} from './autumn-editorial';
import {bodyArticles} from './body-editorial';
import {legalDocuments} from './legal-documents';
import {hasBrand,productPath} from './seo';

export function sitemapPaths() {
  return [
    '/','/catalog','/brands','/collections','/blog','/info',
    ...variantNavigation.filter(n=>n.count>0).map(n=>'/catalog/'+n.path),
    ...variantBrands.filter(b=>b.count>0 && hasBrand(b.name)).map(b=>'/brands/'+b.slug),
    ...collections.filter(c=>c.products.length>0).map(c=>'/collections/'+c.slug),
    autumnEditorial.href,...bodyArticles.map(a=>'/blog/'+a.slug),
    ...legalDocuments.map(doc=>'/legal/'+doc.slug),
    ...products.map(productPath),
  ];
}

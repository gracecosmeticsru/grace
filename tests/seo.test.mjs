import test from 'node:test';
import assert from 'node:assert/strict';
import {listingSeo,pageSeo,productJsonLd,publishedOrigin,robotsText,sitemapXml} from '../lib/seo.ts';

const origin='https://shop.example.org';
const host='shop.example.org';
const live={GRACE_SITE_ORIGIN:origin,GRACE_INDEXING_ENABLED:'1'};

test('a configured HTTPS host AND explicit indexing are required outside preview',()=>{
  assert.equal(publishedOrigin(live,host,false),origin);
  assert.equal(publishedOrigin({...live,GRACE_SITE_ORIGIN:origin+'/'},host.toUpperCase(),false),origin);
  assert.equal(publishedOrigin(live,host,true),null);
  for(const name of [null,'','other.example.org','127.0.0.1:5203',host+':123',host+'.invalid'])
    assert.equal(publishedOrigin(live,name,false),null);
  for(const config of [{},{GRACE_SITE_ORIGIN:origin},{GRACE_INDEXING_ENABLED:'1'},{...live,GRACE_INDEXING_ENABLED:'0'}])
    assert.equal(publishedOrigin(config,host,false),null);
  for(const value of ['not-a-url','http://'+host,'https://user@'+host,origin+'?foo',origin+'#a',origin+'/subsite',origin+':9999'])
    assert.equal(publishedOrigin({...live,GRACE_SITE_ORIGIN:value},host,false),null);
  for(const name of ['localhost','127.0.0.1','dev.local','new.workers.dev','example.pages.dev','new.chatgpt.site','bad..example.org','-bad.example.org'])
    assert.equal(publishedOrigin({...live,GRACE_SITE_ORIGIN:'https://'+name},name,false),null);
});

test('preview has no canonical host, crawl allowance or sitemap hint',()=>{
  assert.equal(robotsText(null),'User-agent: *\nDisallow: /\n');
  assert.match(robotsText(origin),/Disallow: \/api\/\nSitemap: https:\/\/shop.example.org\/sitemap.xml/);
  const hidden=pageSeo(null,'/catalog',{title:'Каталог'});
  assert.equal(hidden.alternates,undefined);
  assert.deepEqual(hidden.robots,{index:false,follow:false});
  assert.equal(pageSeo(origin,null,{}).robots.index,false);
  assert.equal(pageSeo(origin,'/info',{}).alternates.canonical,origin+'/info');
});

test('pagination, empty categories, filters, duplicate and malformed parameters',()=>{
  const listing=(query,count=25)=>listingSeo(origin,'/catalog','Каталог','Все товары',count,query);
  assert.equal(listing({page:'1'}).alternates.canonical,origin+'/catalog');
  assert.equal(listing({page:'2'}).alternates.canonical,origin+'/catalog?page=2');
  assert.equal(listing({page:'2'}).robots.index,true);
  assert.equal(listing({page:'2'},24).robots.index,false);
  assert.equal(listing({},0).alternates,undefined);
  for(const query of [{brand:'Anua'},{sort:'name'},{q:'toner'},{type:'shade'},{page:'0'},{page:'2',brand:'Anua'},
    {page:'1.5'},{page:'-1'},{page:'100'},{page:['2','2']},{page:'02'},{price:'100'},{unknown:'yes'}]){
    assert.deepEqual(listing(query).robots,{index:false,follow:true});
    assert.equal(listing(query).alternates.canonical,origin+'/catalog');
  }
});

test('product facts and script escaping are independent of historical price and stock',()=>{
  const item={id:'a-b',name:'A </script><script>1</script>',brand:'Марка',variants:[{price:1,availability:'unknown'}]};
  const text=productJsonLd(item,origin);
  assert.ok(!text.includes('<'));
  assert.deepEqual(JSON.parse(text),{
    '@context':'https://schema.org','@type':'Product',name:item.name,brand:{'@type':'Brand',name:'Марка'},
    url:origin+'/product/a-b',
  });
  for(const brand of ['','Бренд не подтверждён'])
    assert.deepEqual(JSON.parse(productJsonLd({...item,brand},null)),{'@context':'https://schema.org','@type':'Product',name:item.name});
});

test('sitemap has unique, escaped, absolute URLs and no invented timestamps',()=>{
  const xml=sitemapXml(origin,['/','/catalog','/','/products/a&b']);
  assert.equal(xml.split('<url>').length-1,3);
  assert.ok(xml.includes('<loc>'+origin+'/products/a&amp;b</loc>'));
  assert.ok(!xml.includes('lastmod'));
});

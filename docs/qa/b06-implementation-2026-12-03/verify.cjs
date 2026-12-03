const {chromium}=require('C:/Users/pc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),cp=require('node:child_process');
const out='.unlazy/b06-implementation-2026-12-03',baseline=JSON.parse(fs.readFileSync(out+'/baseline.json'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const protectedPaths=['data/products.json','data/hidden-products.json','data/product-card-copy.json','lib/grace-collections.ts','lib/collections.ts','docs/step05a-photo-sources.json','components/store-shell.tsx','components/variant-product-card.tsx','components/variant-product-card.module.css','components/product-detail.tsx','components/product-detail.module.css','components/hero.tsx','components/hero.module.css','components/storefront.tsx','components/homepage-owner.module.css','components/journal.tsx','components/journal.module.css','components/site-footer.tsx','components/site-footer.module.css','app/globals.css'];
(async()=>{
 const hashes=Object.fromEntries(protectedPaths.map(p=>[p,hash(p)]));
 for(const p of protectedPaths){const original=cp.execFileSync('git',['show','HEAD:'+p],{maxBuffer:32*1024*1024});assert.equal(fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n'),original.toString('utf8').replace(/\r\n/g,'\n'),p)}
 const oldStyle=cp.execFileSync('git',['show','HEAD:components/brand-focus.module.css'],{encoding:'utf8'}),newStyle=fs.readFileSync('components/brand-focus.module.css','utf8');
 const anua=s=>[...s.matchAll(/\.anua[^{}]*\{[^{}]*\}/g)].map(m=>m[0]);assert.deepEqual(anua(newStyle),anua(oldStyle));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const context=await browser.newContext({viewport:{width:428,height:926},reducedMotion:'reduce'}),page=await context.newPage();
 const errors=[],writes=[],rows=[],links=[];page.on('pageerror',e=>errors.push(String(e)));context.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push({method:r.method(),url:r.url()})});
 for(const route of ['/','/collections']){
  await page.goto('http://127.0.0.1:5195'+route,{waitUntil:'networkidle',timeout:90000});await page.locator('#grace-collection-tiles').waitFor();await page.evaluate(()=>document.fonts.ready);
  for(const width of [320,390,428,600,760,761,1440,1920]){
   await page.setViewportSize({width,height:926});await page.goto('http://127.0.0.1:5195'+route,{waitUntil:'networkidle',timeout:90000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);
   const row=await page.evaluate(()=>{
    const grid=document.querySelector('#grace-collection-tiles'),section=grid.closest('section,main');
    const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height}};
    const cards=[...grid.children].map(e=>{const cover=e.firstElementChild,art=cover.firstElementChild,title=e.querySelector('h3'),copy=art.firstElementChild,products=art.lastElementChild;return{href:e.getAttribute('href'),label:e.getAttribute('aria-label'),box:box(e),cover:box(cover),title:box(title),titleText:title.textContent,copy:box(copy),copyFits:copy.scrollWidth<=copy.clientWidth+1,productsHeight:products.clientHeight,images:[...e.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),alt:i.alt})),font:getComputedStyle(title).fontFamily,titleAlign:getComputedStyle(title).textAlign,ratio:getComputedStyle(cover).aspectRatio}});
    return{route:location.pathname,viewport:innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,section:box(section),grid:box(grid),gridScrollWidth:grid.scrollWidth,gridClientWidth:grid.clientWidth,gap:getComputedStyle(grid).gap,gridColumns:getComputedStyle(grid).gridTemplateColumns,overflow:getComputedStyle(grid).overflowX,arrows:section.querySelectorAll('button').length,oldCta:section.textContent.includes('Смотреть подборку'),viewAll:section.querySelector('a[href="/collections"]')?.textContent,cards,sections:[...document.querySelectorAll('main>section,header.site-header,footer.site-footer')].filter(e=>e!==section).map(e=>({label:e.getAttribute('aria-label')||e.querySelector('h2')?.textContent||e.className,box:box(e)}))};
   });
   assert.equal(row.cards.length,4);assert(row.scrollWidth<=row.clientWidth+1);assert(row.gridScrollWidth<=row.gridClientWidth+1);assert.equal(row.oldCta,false);assert.equal(row.arrows,0);assert(!['auto','scroll'].includes(row.overflow));
   const columns=width<992?2:4;assert.equal(new Set(row.cards.map(c=>Math.round(c.cover.y))).size,4/columns);assert.equal(new Set(row.cards.slice(0,columns).map(c=>Math.round(c.cover.y))).size,1);assert.equal(row.gap,width<=600?'16px':'32px');
   for(const c of row.cards){assert(c.copyFits);assert(c.productsHeight>25,`${width} product area ${c.titleText}`);assert.equal(c.titleAlign,'center');assert.equal(c.label,c.titleText);assert(c.font.includes('Grace Collections Montserrat'));}
   if(route==='/'){
    assert.equal(row.viewAll,'Все подборки');const before=baseline.rows.find(b=>b.viewport===width);assert.deepEqual(row.cards.map(c=>({href:c.href,images:c.images})),before.cards.map(c=>({href:c.href,images:c.images})));
    const nextIndex=before.sections.findIndex(s=>s.box.y>before.section.y),delta=row.sections[nextIndex].box.y-before.sections[nextIndex].box.y;row.followingFlowShift=delta;assert.equal(row.sections.length,before.sections.length);
    for(let i=0;i<row.sections.length;i++){const a=row.sections[i],b=before.sections[i];assert.equal(a.label,b.label);for(const key of ['x','width','height'])assert(Math.abs(a.box[key]-b.box[key])<1.1,`${width} ${a.label} ${key}: ${a.box[key]} vs ${b.box[key]}; client ${row.clientWidth} vs ${before.clientWidth}`);const expectedY=b.box.y+(b.box.y>before.section.y?delta:0);assert(Math.abs(a.box.y-expectedY)<2,`${width} ${a.label} y ${a.box.y} vs ${expectedY}`)}
   }
   rows.push(row);
   if([428,1440].includes(width)){await page.locator('#grace-collection-tiles').scrollIntoViewIfNeeded();await page.locator('#grace-collection-tiles img').evaluateAll(async images=>{for(const image of images){image.loading='eager';await image.decode();if(!image.naturalWidth)throw new Error(image.src);}});await page.locator('#grace-collection-tiles').screenshot({path:`${out}/${route==='/'?'home':'index'}-${width}.png`});}
  }
  for(const href of await page.locator('#grace-collection-tiles>a').evaluateAll(es=>es.map(e=>e.getAttribute('href')))){
   const response=await context.request.get('http://127.0.0.1:5195'+href);assert.equal(response.status(),200,href);const body=await response.text();assert(body.includes('curated-grid'),href);links.push({from:route,href,status:response.status()});
  }
 }
 await page.goto('http://127.0.0.1:5195/',{waitUntil:'networkidle'});await page.setViewportSize({width:1440,height:926});await page.emulateMedia({reducedMotion:'no-preference'});const card=page.locator('#grace-collection-tiles>a').first();await card.scrollIntoViewIfNeeded();
 const getHover=()=>card.evaluate(e=>{const cover=e.firstElementChild,art=cover.firstElementChild,caption=e.querySelector('h3');const b=x=>{const r=x.getBoundingClientRect();return[r.x,r.y,r.width,r.height]};return{cover:b(cover),caption:b(caption),transform:getComputedStyle(art).transform,productsTransform:getComputedStyle(art.lastElementChild).transform,transition:getComputedStyle(art).transitionDuration}});
 await page.mouse.move(0,0);const beforeHover=await getHover();await card.hover();await page.waitForTimeout(900);const hovered=await getHover();assert.deepEqual(hovered.cover,beforeHover.cover);assert.deepEqual(hovered.caption,beforeHover.caption);assert.equal(hovered.transform,'matrix(1.1, 0, 0, 1.1, 0, 0)');assert.equal(hovered.productsTransform,'none');assert.equal(hovered.transition,'0.8s');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(50);const reduced=await getHover();assert.equal(reduced.transform,'none');
 await card.focus();const focus=await card.evaluate(e=>({style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth}));assert.notEqual(focus.style,'none');assert.notEqual(focus.width,'0px');
 await page.getByRole('link',{name:'Все подборки',exact:true}).click();await page.waitForURL('**/collections');assert.equal(await page.locator('h1').innerText(),'Все подборки Grace');await page.locator('.breadcrumbs').getByRole('link',{name:'Главная',exact:true}).click();await page.waitForURL('http://127.0.0.1:5195/');
 assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);for(const p of protectedPaths)assert.equal(hash(p),hashes[p]);
 fs.writeFileSync(out+'/result.json',JSON.stringify({status:'PASS',base:'f5ff9b87636281432ec0f1b6575294b52bec8527',rows,links,hover:{beforeHover,hovered,reduced,focus},errors,writes,protectedHashes:hashes,anuaRulesUnchanged:true,limitations:['Responsive Chrome, no physical iPhone/Safari','Two phone columns intentionally override reference phone carousel','Existing Grace artwork retained; no new generated banners']},null,2));
 await browser.close();console.log(JSON.stringify({status:'PASS',responsiveCases:rows.length,links:links.length,hover:'PASS',preservedFiles:protectedPaths.length}));
})().catch(e=>{console.error(e);process.exit(1)});

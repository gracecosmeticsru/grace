const {chromium}=require('C:/Users/pc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const out='.unlazy/b06-six-collections-2026-12-04';
const source=JSON.parse(fs.readFileSync(out+'/source-result.json'));
const baseline=JSON.parse(fs.readFileSync('.unlazy/b06-implementation-2026-12-03/baseline.json'));
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const url='http://127.0.0.1:5195';
const widths=[320,390,428,600,760,761,1440,1920];
const navigationOnly=process.argv.includes('--navigation-only');
(async()=>{
  for(const [file,expected]of Object.entries(source.detailFrozenHashes))assert.equal(hash(file),expected,'detail freeze '+file);
  const imageHashes=Object.fromEntries(source.collections.map(collection=>{
    const file='public/images/collections/'+collection.slug+'.png';
    return [file,hash(file)];
  }));
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({viewport:{width:428,height:926},reducedMotion:'reduce'});
  const page=await context.newPage();
  const errors=[],writes=[],rows=[],links=[];
  page.on('pageerror',error=>errors.push(String(error)));
  context.on('request',request=>{if(!['GET','HEAD'].includes(request.method()))writes.push({method:request.method(),url:request.url()});});
  for(const route of ['/','/collections']){
    for(const width of navigationOnly?[]:widths){
      await page.setViewportSize({width,height:926});
      await page.goto(url+route,{waitUntil:'networkidle',timeout:90000});
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(500);
      const grid=page.locator('#grace-collection-tiles');
      await grid.locator('img').evaluateAll(async images=>{for(const image of images){image.loading='eager';await image.decode();if(!image.naturalWidth)throw Error(image.src);}});
      const row=await grid.evaluate(grid=>{
        const section=grid.closest('section,main');
        const box=element=>{const rect=element.getBoundingClientRect();return{x:rect.x,y:rect.y+scrollY,width:rect.width,height:rect.height};};
        const cards=[...grid.children].map(card=>{
          const cover=card.firstElementChild,image=cover.firstElementChild,title=card.querySelector('h3');
          return{href:card.getAttribute('href'),label:card.getAttribute('aria-label'),cover:box(cover),title:box(title),titleText:title.textContent,src:image.getAttribute('src'),naturalWidth:image.naturalWidth,naturalHeight:image.naturalHeight,objectFit:getComputedStyle(image).objectFit,titleAlign:getComputedStyle(title).textAlign,font:getComputedStyle(title).fontFamily};
        });
        return{route:location.pathname,viewport:innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,section:box(section),grid:box(grid),gridScrollWidth:grid.scrollWidth,gridClientWidth:grid.clientWidth,gap:getComputedStyle(grid).gap,overflow:getComputedStyle(grid).overflowX,arrows:section.querySelectorAll('button').length,oldCta:section.textContent.includes('Смотреть подборку'),viewAll:section.querySelector('a[href="/collections"]')?.textContent,cards,sections:[...document.querySelectorAll('main>section,header.site-header,footer.site-footer')].filter(element=>element!==section).map(element=>({label:element.getAttribute('aria-label')||element.querySelector('h2')?.textContent||element.className,box:box(element)}))};
      });
      assert.equal(row.cards.length,6);
      assert(row.scrollWidth<=row.clientWidth+1);
      assert(row.gridScrollWidth<=row.gridClientWidth+1);
      assert.equal(row.oldCta,false);
      assert.equal(row.arrows,0);
      assert(!['auto','scroll'].includes(row.overflow));
      const columns=width<992?2:4;
      assert.equal(new Set(row.cards.map(card=>Math.round(card.cover.y))).size,Math.ceil(6/columns));
      assert.equal(new Set(row.cards.slice(0,columns).map(card=>Math.round(card.cover.y))).size,1);
      assert.equal(row.gap,width<=600?'16px':'32px');
      for(let index=0;index<6;index++){
        const card=row.cards[index],collection=source.collections[index];
        assert.equal(card.href,'/collections/'+collection.slug);
        assert.equal(card.src,'/images/collections/'+collection.slug+'.png');
        assert.equal(card.label,collection.title);
        assert.equal(card.titleText,collection.title);
        assert.equal(card.titleAlign,'center');
        assert(card.font.includes('Grace Collections Montserrat'));
        assert(card.naturalWidth>0&&card.naturalHeight>0);
        assert.equal(card.objectFit,'cover');
        const ratio=width<=600?1.37:width<992?1.5:1.377;
        assert(Math.abs(card.cover.height/card.cover.width-ratio)<0.001);
      }
      if(route==='/'){
        assert.equal(row.viewAll,'Все подборки');
        const before=baseline.rows.find(before=>before.viewport===width);
        const next=before.sections.findIndex(section=>section.box.y>before.section.y);
        const delta=row.sections[next].box.y-before.sections[next].box.y;
        row.followingFlowShift=delta;
        assert.equal(row.sections.length,before.sections.length);
        for(let index=0;index<row.sections.length;index++){
          const after=row.sections[index],old=before.sections[index];
          assert.equal(after.label,old.label);
          for(const key of ['x','width','height'])assert(Math.abs(after.box[key]-old.box[key])<1.1,width+' '+after.label+' '+key);
          assert(Math.abs(after.box.y-(old.box.y+(old.box.y>before.section.y?delta:0)))<2,width+' '+after.label+' y');
        }
      }
      rows.push(row);
      if([428,760,1440].includes(width))await page.locator('#grace-collection-tiles').screenshot({path:out+'/'+(route==='/'?'home':'index')+'-'+width+'.png'});
    }
    for(const collection of source.collections){
      await page.goto(url+route,{waitUntil:'networkidle'});
      await page.locator('#grace-collection-tiles').getByRole('link',{name:collection.title,exact:true}).click();
      await page.waitForURL(url+'/collections/'+collection.slug);
      await page.locator('main[data-grace-collection="'+collection.slug+'"]:visible').waitFor();
      assert.equal(await page.locator('h1:visible').innerText(),collection.title);
      links.push({from:route,to:collection.slug,status:'PASS'});
    }
  }
  await page.setViewportSize({width:1440,height:926});
  await page.goto(url+'/',{waitUntil:'networkidle'});
  await page.emulateMedia({reducedMotion:'no-preference'});
  const card=page.locator('#grace-collection-tiles>a').first();
  await card.scrollIntoViewIfNeeded();
  const measure=()=>card.evaluate(card=>{
    const cover=card.firstElementChild,image=cover.firstElementChild,title=card.querySelector('h3');
    const box=element=>{const r=element.getBoundingClientRect();return[r.x,r.y,r.width,r.height];};
    return{cover:box(cover),title:box(title),transform:getComputedStyle(image).transform,transition:getComputedStyle(image).transitionDuration};
  });
  await page.mouse.move(0,0);
  const before=await measure();
  await card.hover();await page.waitForTimeout(900);
  const hover=await measure();
  assert.deepEqual(hover.cover,before.cover);assert.deepEqual(hover.title,before.title);
  assert.equal(hover.transform,'matrix(1.1, 0, 0, 1.1, 0, 0)');assert.equal(hover.transition,'0.8s');
  await page.emulateMedia({reducedMotion:'reduce'});
  const reduced=await measure();assert.equal(reduced.transform,'none');
  await card.focus();const focus=await card.evaluate(card=>({style:getComputedStyle(card).outlineStyle,width:getComputedStyle(card).outlineWidth}));
  assert.notEqual(focus.style,'none');assert.notEqual(focus.width,'0px');
  await page.getByRole('link',{name:'Все подборки',exact:true}).click();await page.waitForURL(url+'/collections');
  assert.equal(await page.locator('h1').innerText(),'Все подборки Grace');
  await page.locator('.breadcrumbs').getByRole('link',{name:'Главная',exact:true}).click();await page.waitForURL(url+'/');
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
  for(const [file,expected]of Object.entries({...source.protectedHashes,...source.detailFrozenHashes,...imageHashes}))assert.equal(hash(file),expected,file);
  fs.writeFileSync(out+(navigationOnly?'/covers-navigation-result.json':'/covers-result.json'),JSON.stringify({status:'PASS',navigationOnly,rows,links,hover:{before,hover,reduced,focus},errors,writes,imageHashes,detailFreezeUnchanged:true,limitations:['Responsive desktop Chrome, no physical iPhone/Safari','Existing neighbor geometry baseline from accepted 5194','Lazy image loading accelerated only inside isolated screenshot browser context','Generated cover packaging fidelity reviewed separately by art owner']},null,2)+'\n');
  await browser.close();
  console.log(JSON.stringify({status:'PASS',responsiveCases:rows.length,actualTileNavigations:links.length,covers:6,hover:'PASS',detailFreezeUnchanged:true}));
})().catch(error=>{console.error(error);process.exit(1);});

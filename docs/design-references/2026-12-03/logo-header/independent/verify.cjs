const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const {chromium} = require('C:/Users/pc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const dir = __dirname, baseline = '5ed1990f7fa4ba3d6f7568db15ff145aff02b04d';
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const fileHash = file => hash(fs.readFileSync(file));
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sourceFile = 'C:/Users/pc/Downloads/logo.svg';
const runtime = {
  'public/brand/grace-logo-header.svg': 'a8f3400d0e2e30bc2663b677c83c2dacf7bc53093492728d5c34435be1aeeab2',
  'components/store-shell.tsx': 'c5cbef6fc6ce1d98d5b4442d40c970a035f6e9197b8c4516e8b80f20817cf4c5',
  'app/globals.css': '209e0f83ebab76a0067986e07d4e4ea24323d9554b0e59c9bbd441ebce3c0642',
  'components/homepage-mobile-header.module.css': 'b71e1ffd348ec1fa615eca4fee73e34d69b389339701de895dbb12e94ef95820'
};
const protectedFiles = ['data/product-card-copy.json', 'docs/content/b05-card-copy-sources.json', 'docs/content/b05-card-copy-inventory.json', 'docs/content/b05-ru-shortcopy-ledger.json', 'docs/content/b05-card-copy-supplemental.json', 'data/products.json', 'data/hidden-products.json', 'public/brand/grace-logo-master.png', 'components/site-footer.tsx'];
const old = read('.unlazy/logo-header-2026-12-03/before.json');
const out = {baseline, startedAt:new Date().toISOString(), rows:[], transitions:[], screenshots:[], errors:[], pageErrors:[], writes:[], source:{}, protectedBefore:{}, limitations:['No physical iPhone/Safari test or owner visual acceptance.', 'This checks only the logo replacement, not the earlier 960 card scenarios.', 'The tightly cropped vector occupies more of the unchanged logo slot than the previous PNG with whitespace.']};
const rectKeys = ['x', 'y', 'width', 'height'];
const close = (a,b) => Math.abs(a-b) < .6;
async function measure(page, route, width) {
  const dark = route === '/' && width <= 760;
  await page.setViewportSize({width, height:926});
  await page.waitForFunction(({dark}) => {
    const img = document.querySelector('.header-wordmark img');
    return img?.complete && img.naturalWidth > 0 && getComputedStyle(img).filter === (dark ? 'brightness(0)' : 'brightness(0) invert(1)');
  }, {dark});
  await page.evaluate(async () => {await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); window.scrollTo(0,0);});
  const row = await page.evaluate(() => {
    const rect = el => {if(!el) return null;const b=el.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height};};
    const img = document.querySelector('.header-wordmark img'), link=img.closest('a'), s=getComputedStyle(img), header=document.querySelector('.site-header');
    const selectors=['.site-header','.header-inner','.mobile-menu','.header-wordmark','.header-actions','.search-area','.main-nav','.promo-navigation','main'];
    return {clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,img:{src:img.getAttribute('src'),widthAttribute:img.getAttribute('width'),heightAttribute:img.getAttribute('height'),naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,box:rect(img),filter:s.filter,blend:s.mixBlendMode,transform:s.transform,objectFit:s.objectFit,objectPosition:s.objectPosition,visibility:s.visibility,opacity:s.opacity,display:s.display},elements:Object.fromEntries(selectors.map(q=>[q,rect(document.querySelector(q))])),headerBackground:getComputedStyle(header).backgroundColor,href:link.getAttribute('href'),aria:link.getAttribute('aria-label'),footerSrc:document.querySelector('#site-footer img')?.getAttribute('src')};
  });
  row.route=route;row.width=width;
  const previous = old.rows.find(r=>r.route===route&&r.width===width);
  const geometryChanges=[];
  for(const [selector,box] of Object.entries(row.elements)) {
    const was=previous.elements[selector];
    if(selector==='main'&&route==='/'&&[760,761].includes(width)){row.excludedBaselineMain={before:was,after:box,reason:'Author before main was a different loading-layout snapshot; only this main comparison is excluded. Header and controls still compared.'};continue;}
    const keys=selector==='main'?['x','y','width']:selector==='.header-wordmark'?['x','width']:rectKeys;
    if(!box||!was){if(box!==was)geometryChanges.push({selector,box,was});continue;}
    for(const key of keys)if(!close(box[key],was[key]))geometryChanges.push({selector,key,before:was[key],after:box[key]});
  }
  const logo=row.img.box,cell=row.elements['.header-wordmark'],inner=row.elements['.header-inner'];
  row.geometryChanges=geometryChanges;
  row.verticalCenterError=Math.abs(logo.y+logo.height/2-(cell.y+cell.height/2));
  row.mobileRowCenterError=dark?Math.abs(logo.y+logo.height/2-(inner.y+inner.height/2)):null;
  row.checks={
    exactAsset:row.img.src==='/brand/grace-logo-header.svg'&&row.img.widthAttribute==='1200'&&row.img.heightAttribute==='462',
    loadedVisible:row.img.naturalWidth>0&&logo.width>0&&logo.height>0&&row.img.visibility==='visible'&&row.img.opacity==='1'&&row.img.display!=='none',
    preservedAspect:row.img.objectFit==='contain'&&row.img.objectPosition==='50% 50%'&&row.img.transform==='none',
    appropriateColour:row.img.filter===(dark?'brightness(0)':'brightness(0) invert(1)')&&row.img.blend==='normal'&&(dark?row.headerBackground==='rgb(255, 255, 255)':row.headerBackground!=='rgb(255, 255, 255)'),
    centered:row.verticalCenterError<.6&&(!dark||row.mobileRowCenterError<.6),
    withinSlot:logo.x>=cell.x-.6&&logo.x+logo.width<=cell.x+cell.width+.6&&logo.y>=inner.y-.6&&logo.y+logo.height<=inner.y+inner.height+.6,
    neighboursUnchanged:geometryChanges.length===0,
    noPageOverflow:row.scrollWidth<=row.clientWidth+1,
    mobileHeroSeam:!dark||close(row.elements.main.y,row.elements['.site-header'].y+row.elements['.site-header'].height),
    homeLinkAccessible:row.href==='/'&&row.aria==='Grace Cosmetics — главная',
    footerUnchanged:row.footerSrc==='/brand/grace-logo-master.png'
  };
  return row;
}
(async()=>{let browser;try{
  for(const [f,h]of Object.entries(runtime))assert.equal(fileHash(f),h,f);
  assert.equal(fileHash(sourceFile),runtime['public/brand/grace-logo-header.svg']);
  const svg=fs.readFileSync(sourceFile,'utf8');assert(!/<(?:script|image|foreignObject)\b|\bon\w+\s*=|\b(?:href|xlink:href)\s*=|url\(/i.test(svg));assert.equal((svg.match(/<path\b/g)||[]).length,8);assert(svg.includes('viewBox="0 0 1200 462"'));
  out.source={sha256:fileHash(sourceFile),bytes:Buffer.byteLength(svg),viewBox:'0 0 1200 462',paths:8,noEmbeddedRasterScriptOrExternalReference:true};
  for(const file of protectedFiles){const original=cp.execFileSync('git',['show',baseline+':'+file],{maxBuffer:30e6}),current=fs.readFileSync(file);if(file==='components/site-footer.tsx'){assert.equal(current.toString().replace(/\r\n/g,'\n'),original.toString().replace(/\r\n/g,'\n'),file);out.footerLineEndingNote='Working footer is CRLF, committed baseline is LF; normalized contents match exactly.';}else assert.equal(hash(current),hash(original),file);out.protectedBefore[file]=hash(current);}
  const tracked=cp.execFileSync('git',['diff','--name-only',baseline,'--','app','components','lib','public','data'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
  assert.deepEqual(tracked.sort(),Object.keys(runtime).filter(p=>!p.startsWith('public/')).sort());
  const untracked=cp.execFileSync('git',['ls-files','--others','--exclude-standard','--','app','components','lib','public','data'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);assert.deepEqual(untracked,['public/brand/grace-logo-header.svg']);
  out.runtimeScope=[...tracked,...untracked].sort();
  browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,ignoreDefaultArgs:['--hide-scrollbars']});
  const context=await browser.newContext({viewport:{width:428,height:926},reducedMotion:'reduce'});
  await context.route('**/*',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.request().method())){out.writes.push({method:r.request().method(),url:r.request().url()});return r.abort();}return r.continue();});
  const page=await context.newPage();page.on('pageerror',e=>out.pageErrors.push(e.message));page.setDefaultTimeout(15000);
  for(const route of ['/','/catalog']){
    await page.goto('http://127.0.0.1:5194'+route,{waitUntil:'domcontentloaded'});
    for(const width of [320,390,428,760,761,1440,1920]){
      const row=await measure(page,route,width);out.rows.push(row);
      if((route==='/'&&[320,428,761,1440].includes(width))||(route==='/catalog'&&[428,1440].includes(width))){const name=(route==='/'?'home':'catalog')+'-'+width+'.png';await page.locator('.site-header').screenshot({path:path.join(dir,name)});out.screenshots.push(name);}
    }
    out.transitions.push(await measure(page,route,428));
  }
  await context.close();
}catch(e){out.errors.push({message:e.message,stack:e.stack});}finally{
  if(browser)await browser.close();
  out.runtimeAfter=Object.fromEntries(Object.keys(runtime).map(f=>[f,fileHash(f)]));out.protectedAfter=Object.fromEntries(protectedFiles.map(f=>[f,fileHash(f)]));
  out.hashesStable=JSON.stringify(out.runtimeAfter)===JSON.stringify(runtime)&&JSON.stringify(out.protectedAfter)===JSON.stringify(out.protectedBefore);
  out.failures=[...out.rows,...out.transitions].filter(r=>Object.values(r.checks).some(v=>!v));
  out.status=out.rows.length===14&&out.transitions.length===2&&!out.failures.length&&!out.errors.length&&!out.pageErrors.length&&!out.writes.length&&out.hashesStable?'PASS':'FAIL';
  out.completedAt=new Date().toISOString();fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(out,null,2)+'\n');
  const summary={status:out.status,cases:out.rows.length,transitions:out.transitions.length,failures:out.failures.map(r=>({route:r.route,width:r.width,failed:Object.entries(r.checks).filter(([k,v])=>!v).map(([k])=>k),geometryChanges:r.geometryChanges})),errors:out.errors,pageErrors:out.pageErrors,writes:out.writes,hashesStable:out.hashesStable,source:out.source,runtimeScope:out.runtimeScope,screenshots:out.screenshots,excludedMainBaselineComparisons:out.rows.filter(r=>r.excludedBaselineMain).map(r=>({route:r.route,width:r.width,...r.excludedBaselineMain})),limitations:out.limitations};
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));if(out.status!=='PASS')process.exitCode=1;
}})();

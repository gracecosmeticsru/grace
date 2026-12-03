const fs=require('fs');const path=require('path');const {pathToFileURL}=require('url');const {createHash}=require('crypto');
const {chromium}=require('C:/Users/pc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
(async()=>{
 const {productCardTitle}=await import(pathToFileURL(path.resolve('lib/brand-card-title.ts')).href);
 const file='.unlazy/b05-content-packages/seventh-ru-preflight-input.json';const batch=JSON.parse(fs.readFileSync(file,'utf8'));
 const products=new Map(JSON.parse(fs.readFileSync('data/products.json','utf8')).map(p=>[p.id,p]));const copy=JSON.parse(fs.readFileSync('data/product-card-copy.json','utf8'));
 const sourceHashes={catalog:hash('data/products.json'),copy:hash('data/product-card-copy.json'),formatter:hash('lib/brand-card-title.ts'),cardCss:hash('components/variant-product-card.module.css')};
 const cases=batch.records.flatMap(r=>{const p=products.get(r.productId);return p.variants.map(v=>({id:p.id,variantId:v.id,text:productCardTitle(p.name,p.brand,p.decant && v.format!=='Флакон' ? `Отливант ${v.label}` : v.label,{...copy[p.id],ru:r.shortRu}).description}));});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:320,height:926}});
  await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'&&!u.pathname.startsWith('/api/orders')?r.continue():r.abort();});
  await page.goto('http://127.0.0.1:5194/',{waitUntil:'domcontentloaded'});
  const report={method:'Isolated browser DOM text wrapping with computed styles from the actual card; clamp/height disabled for full line count. This is preflight, not merged-site acceptance.',at:new Date().toISOString(),sourceHashes,passes:[]};
  for(const metric of [{viewport:320,width:130,fontSize:11},{viewport:761,width:156.328125,fontSize:14}]){
   await page.setViewportSize({width:metric.viewport,height:926});
   const styleHandle=await page.waitForFunction(metric=>{
    const sample=document.querySelector('article[data-product-id] h3 [class*=titleLead]');if(!sample?.isConnected)return false;const computed=getComputedStyle(sample);
    if(parseFloat(computed.fontSize)!==metric.fontSize||!computed.fontFamily.includes('Grace Cards Montserrat')||![...document.fonts].some(f=>f.family.includes('Grace Cards Montserrat')))return false;
    const keys=['fontFamily','fontSize','fontWeight','fontStyle','fontStretch','fontVariant','fontKerning','fontFeatureSettings','fontVariationSettings','lineHeight','letterSpacing','wordSpacing','whiteSpace','wordBreak','overflowWrap','hyphens','textTransform','textIndent','textRendering','tabSize'];
    return Object.fromEntries(keys.map(k=>[k,computed[k]]));
   },metric);
   const styles=await styleHandle.jsonValue();await styleHandle.dispose();
   const result=await page.evaluate(async({cases,metric,styles})=>{
    const faces=await document.fonts.load(`500 ${metric.fontSize}px "Grace Cards Montserrat"`,'Русский текст ABC 123');await document.fonts.ready;
    if(!faces.length||faces.some(f=>f.status!=='loaded'))throw Error('Missing loaded actual font');
    const container=document.createElement('div');container.style.cssText='position:absolute;left:-100000px;top:0;visibility:hidden;';document.body.append(container);
    const results=[];
    for(const row of cases){const element=document.createElement('div');Object.assign(element.style,styles);Object.assign(element.style,{display:'block',width:metric.width+'px',height:'auto',maxHeight:'none',padding:'0',border:'0',margin:'0',boxSizing:'content-box',overflow:'visible',webkitLineClamp:'unset'});element.textContent=row.text;container.append(element);const range=document.createRange();range.selectNodeContents(element);const rects=[...range.getClientRects()];const tops=[...new Set(rects.map(r=>Math.round(r.top*100)/100))];const wordSplits=[];for(const match of row.text.matchAll(/\S+/gu)){const wordRange=document.createRange();wordRange.setStart(element.firstChild,match.index);wordRange.setEnd(element.firstChild,match.index+match[0].length);const wordTops=[...new Set([...wordRange.getClientRects()].map(r=>Math.round(r.top*100)/100))];if(wordTops.length>1)wordSplits.push({word:match[0],lines:wordTops.length});}results.push({...row,lines:tops.length,height:element.getBoundingClientRect().height,lineHeight:parseFloat(styles.lineHeight),rectWidths:rects.map(r=>r.width),wordSplits});element.remove();}
    container.remove();return{metric,styles,loadedFaces:faces.map(f=>({family:f.family,weight:f.weight,status:f.status})),results};
   },{cases,metric,styles});report.passes.push(result);
  }
  report.sourceStable=sourceHashes.catalog===hash('data/products.json')&&sourceHashes.copy===hash('data/product-card-copy.json')&&sourceHashes.formatter===hash('lib/brand-card-title.ts')&&sourceHashes.cardCss===hash('components/variant-product-card.module.css');if(!report.sourceStable)throw Error('Source changed during preflight');
  const failures=[];const wordSplitFailures=[];
  for(const row of batch.records){const matches=report.passes.flatMap(pass=>pass.results.filter(r=>r.id===row.productId).map(r=>({viewport:pass.metric.viewport,width:pass.metric.width,fontSize:pass.metric.fontSize,lines:r.lines,text:r.text,wordSplits:r.wordSplits})));const maxLines=Math.max(...matches.map(r=>r.lines));const split=matches.some(m=>m.wordSplits.length);row.domPreflight={status:maxLines>2?'OVERFLOW':split?'WORD_SPLIT':'PASS_PENDING_MERGED_SITE_QA',maxLines,measurements:matches};if(maxLines>2)failures.push({id:row.productId,text:row.shortRu,measurements:matches});if(split)wordSplitFailures.push({id:row.productId,text:row.shortRu,measurements:matches});}
  report.failures=failures;report.wordSplitFailures=wordSplitFailures;batch.summary.domPreflightPass=batch.records.filter(r=>r.domPreflight.status==='PASS_PENDING_MERGED_SITE_QA').length;batch.summary.domPreflightOverflow=failures.length;batch.summary.domWordSplitFailures=wordSplitFailures.length;batch.domPreflightEvidence='.unlazy/b05-content-packages/seventh-ru-dom-preflight.json';fs.writeFileSync(file,JSON.stringify(batch,null,2)+'\n');fs.writeFileSync(batch.domPreflightEvidence,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({cases:cases.length,sourceStable:report.sourceStable,pass:batch.summary.domPreflightPass,failures,wordSplitFailures},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

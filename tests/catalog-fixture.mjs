import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';

// Run the real catalog code with its local JSON and the project's compiler.
const require=createRequire(import.meta.url);
const loaded=new Map();
function load(id){
  if(/^@\/data\/[\w-]+\.json$/.test(id))return require('../'+id.slice(2));
  assert.ok(['./catalog','./catalog-search','./catalog-terms','./catalog-page',
    './product-visibility','./brand-card-title'].includes(id),'Unexpected catalog dependency: '+id);
  if(!loaded.has(id)){
    const source=readFileSync(new URL('../lib/'+id+'.ts',import.meta.url),'utf8');
    const compiled=ts.transpileModule(source,{compilerOptions:{
      module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,
    }});
    const result={};
    new Function('require','exports',compiled.outputText)(load,result);
    loaded.set(id,result);
  }
  return loaded.get(id);
}

export const catalog=load('./catalog');
export const page=load('./catalog-page');
export const terms=load('./catalog-terms');
export const visibility=load('./product-visibility');
export const titles=load('./brand-card-title');

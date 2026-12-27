import aliases from '@/data/catalog-brand-aliases.json';

export function normalize(value:string){
  return value.normalize('NFKC').toLowerCase().replace(/ё/g,'е')
    .normalize('NFD').replace(/([a-z])\p{M}+/gu,'$1').normalize('NFC').trim();
}

export function brandTerms(brand:string){
  const names=[brand,...((aliases as Record<string,string[]>)[brand]??[])].map(normalize);
  return [...new Set(names.flatMap(name=>[name,name.replace(/[^\p{L}\d]/gu,'')]))];
}

export function matchesBrandName(brand:string,query:string){
  const term=normalize(query).replace(/[^\p{L}\d]/gu,'');
  return !term||brandTerms(brand).some(value=>value.includes(term));
}

// Keep measurements atomic and separate from shade codes, series numbers and SKUs.
export function tokens(source:string){
  const text=normalize(source).replace(/(\d),(\d)/g,'$1.$2')
    .replace(/(?<![\d.])(\d+(?:\.\d+)?)\s*(мл|ml|л|l|г|гр|g|мг|mg)(?![\p{L}\d])/gu,
      (_,n:string,u:string)=>{
        if(u==='мл'||u==='ml')return ' '+Number(n)+'ml';
        if(u==='л'||u==='l')return ' '+Number((Number(n)*1000).toFixed(6))+'ml';
        return ' '+Number(n)+(u==='мг'||u==='mg'?'mg':'g');
      });
  return text.match(/\d+(?:\.\d+)?[\p{L}\d]*|[\p{L}\d]+/gu)??[];
}

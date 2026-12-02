export function brandCardTitle(name:string) {
  const index=name.search(/[A-Za-z]/);
  if(index<0||!/[А-Яа-яЁё]/.test(name.slice(0,index)))return null;
  return {prefix:name.slice(0,index),suffix:name.slice(index)};
}

// Presentation only; links and accessible names keep the complete source name.
// Remove explicit measurements, never bare numbers/SPF/shade or series codes.
export function stripCardMeasurements(value:string){
  const measurement=/(?<![\p{N}°№])\d+(?:[.,]\d+)?(?:\s*[xх×*]\s*\d+(?:[.,]\d+)?)*\s*(?:fl\.?\s*oz|мл|ml|кг|kg|мг|mg|гр|gr|г|g|л|l|oz|шт|pcs|капсул[аы]?|саше|пакет(?:а|ов)?|пар[аы]?)(?![\p{L}\p{N}'’])(?:\.(?!\p{L}))?(?:\s*[xх×*]\s*\d+(?![\p{L}\p{N}]))?/giu;
  const marker='\u0000';
  const stripped=value.replace(measurement,(part,offset:number)=>{
    if(/(?:^|[^\p{L}\p{N}])(?:SPF|PA|No\.?)\s*$|[№°]\s*$/iu.test(value.slice(0,offset)))return part;
    return marker;
  });
  return stripped.replace(/\u0000(?:\s*[+/*×хx]\s*\u0000)+/g,marker).replaceAll(marker,' ')
    .replace(/\(\s*\)|\[\s*\]/g,'').replace(/\s+/g,' ')
    .replace(/^[\s·,;|–—*/-]+|[\s·,;|–—*/-]+$/g,'').trim();
}

export type ProductCardCopy={ru?:string;en?:string};
export function productCardTitle(name:string,brand='',variantLabel='',copy?:ProductCardCopy) {
  const compact=(value:string)=>value.toLocaleLowerCase('ru').replace(/(?<=\d)\s*ml\b/g,'мл').replace(/(?<=\d)\s*g\b/g,'г').replace(/\s+/g,'');
  const tidy=(value:string)=>value.replace(/\(\s*\)|\[\s*\]/g,'').replace(/\s+/g,' ').replace(/^[\s·,;|–—-]+|[\s·,;|–—-]+$/g,'').trim();
  const source=stripCardMeasurements(name);
  const escaped=brand.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');
  const brandMatch=escaped?new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','iu').exec(source):null;
  let index=brandMatch&&/\p{Script=Latin}/u.test(brandMatch[0])?brandMatch.index:-1;
  if(index<0){
    const candidates=[...source.matchAll(/\p{Script=Latin}[\p{Script=Latin}\d:.'’+/%-]*/gu)];
    const match=candidates.find(part=>!(/^(?:[ABCDE]|BB|CC|DD|EE|SPF\d*|PA|AHA|BHA|PHA|UV|LED|PDRN)\+*$/i.test(part[0])&&/[А-Яа-яЁё]/.test(source.slice(part.index!+part[0].length))));
    index=match?.index??-1;
  }
  if(index>0&&!/[А-Яа-яЁё]/.test(source.slice(0,index)))index=0;
  let description=index<0?tidy(source):tidy(source.slice(0,index));
  let title='';
  if(index>=0){
    let russian=false;
    for(const token of source.slice(index).split(/\s+/).filter(Boolean)){
      if(/[А-Яа-яЁё]/.test(token))russian=true;
      else if(/\p{Script=Latin}/u.test(token)&&!(russian&&/^(?:[ABCDE]|BB|CC|DD|EE|SPF\d*|PA|AHA|BHA|PHA|UV|LED|PDRN)\+*[,.;:]?$/i.test(token)))russian=false;
      if(russian)description+=' '+token;else title+=' '+token;
    }
  }
  description=tidy(stripCardMeasurements(copy?.ru?.trim()||description).replace(/[:：]/g,' '));
  title=stripCardMeasurements(copy?.en?.trim()||tidy(title));
  let visibleVariant=stripCardMeasurements(variantLabel).replace(/[:：]/g,' ').trim();
  if(/^Отливант Заводская миниатюра$/i.test(visibleVariant))visibleVariant='Миниатюра';
  if(visibleVariant!==variantLabel.trim()&&/^(?:флакон|отливант|объём|объем|вес|набор)$/i.test(visibleVariant))visibleVariant='';
  const numericVariant=/^\d+(?:[.,]\d+)?$/.test(visibleVariant);
  const containsVariant=(value:string)=>numericVariant
    ? new RegExp('(?<![\\p{L}\\p{N}.,])'+visibleVariant.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}.,])','u').test(value)
    : compact(value).includes(compact(visibleVariant));
  if(visibleVariant&&!['стандарт','стандартный','один вариант'].includes(visibleVariant.toLocaleLowerCase('ru'))&&![description,title].some(containsVariant))description=[description,visibleVariant].filter(Boolean).join(' · ');
  return {description,title};
}

export function productCardAccessibleName(name:string,copy?:ProductCardCopy){
  const normalize=(text:string)=>text.normalize('NFKC').toLocaleLowerCase('ru').replace(/\s+/g,' ').trim();
  let label=name;
  const visibleCopy=[stripCardMeasurements(copy?.ru||'').replace(/[:：]/g,' ').replace(/\s+/g,' ').trim(),stripCardMeasurements(copy?.en||'')];
  for(const text of visibleCopy)if(text&&!normalize(label).includes(normalize(text)))label+=' · '+text;
  return label;
}

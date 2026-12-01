export function brandCardTitle(name:string) {
  const index=name.search(/[A-Za-z]/);
  if(index<0||!/[А-Яа-яЁё]/.test(name.slice(0,index)))return null;
  return {prefix:name.slice(0,index),suffix:name.slice(index)};
}

type FocusTarget=Pick<HTMLElement,'getClientRects'|'focus'>;

export function restoreAccountFocus(opener:FocusTarget|null,isHome:boolean,fallback:()=>FocusTarget|null){
 if(isHome&&!opener?.getClientRects().length){
  const target=fallback();
  if(target?.getClientRects().length)target.focus({preventScroll:true});
  return;
 }
 opener?.focus({preventScroll:true});
}

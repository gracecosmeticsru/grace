"use client";

import {useEffect,useRef,useState,type RefObject} from 'react';
import {ArrowLeft,ChevronRight,X} from 'lucide-react';
import Link from './site-link';
import {Sheet,SheetClose,SheetContent,SheetDescription,SheetTitle} from './ui/sheet';
import nodes from '@/data/navigation.json';
import {mobileCatalogLevel} from '@/lib/mobile-navigation';
import {collectionMeta} from '@/lib/collection-meta';
import {storeDetails} from '@/lib/store-details';
import styles from './homepage-mobile-header.module.css';

function CatalogLevels({onNavigate}:{onNavigate:()=>void}){
 const [path,setPath]=useState<string|null|undefined>(undefined);
 const [backward,setBackward]=useState(false);
 const panel=useRef<HTMLDivElement>(null);
 const moved=useRef(false);
 const {current,children}=mobileCatalogLevel(nodes,path??null);
 useEffect(()=>{
  if(!moved.current)return;
  panel.current?.closest('[role="dialog"]')?.scrollTo({top:0});
  panel.current?.querySelector<HTMLElement>('[data-level-focus]')?.focus({preventScroll:true});
 },[path]);
 function show(next:string|null|undefined,back=false){moved.current=true;setBackward(back);setPath(next);}
 return <div ref={panel} key={path??String(path)} className={styles.level+' '+(path!==undefined||backward?(backward?styles.backwards:styles.forwards):'')}>
  {path===undefined?<nav className={styles.root} aria-label="Меню Grace">
   <button type="button" data-level-focus onClick={()=>show(null)}>Каталог<ChevronRight aria-hidden="true"/></button>
   <Link href="/brands" onClick={onNavigate}>Бренды A–Я</Link>
   {collectionMeta.map(collection=><Link key={collection.slug} href={'/collections/'+collection.slug} onClick={onNavigate}>{collection.title}</Link>)}
   <a href={storeDetails.instagram} target="_blank" rel="noreferrer" onClick={onNavigate}>Помощь — связаться с Grace</a>
  </nav>:<>
   <button type="button" className={styles.back} data-level-focus onClick={()=>show(current?current.parent:undefined,true)}><ArrowLeft size={16} aria-hidden="true"/>Назад</button>
   <Link className={styles.levelTitle} href={current?'/catalog/'+current.path:'/catalog'} onClick={onNavigate} aria-label={current?'Все товары раздела «'+current.name+'»':'Все товары'}>{current?.name||'Каталог'}</Link>
   <nav className={styles.categories} aria-label={current?.name||'Разделы каталога'}>
    {children.map(node=>nodes.some(child=>child.parent===node.path)
     ?<button type="button" key={node.path} onClick={()=>show(node.path)}>{node.name}<ChevronRight aria-hidden="true"/></button>
     :<Link key={node.path} href={'/catalog/'+node.path} onClick={onNavigate}>{node.name}</Link>)}
   </nav>
  </>}
 </div>;
}

export default function HomepageMobileCatalog({open,onOpenChange,opener}:{open:boolean;onOpenChange:(open:boolean)=>void;opener:RefObject<HTMLButtonElement|null>}){
 const dialog=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const mobile=window.matchMedia('(max-width:760px)');
  const closeOnDesktop=()=>{if(!mobile.matches)onOpenChange(false);};
  mobile.addEventListener('change',closeOnDesktop);
  return()=>mobile.removeEventListener('change',closeOnDesktop);
 },[onOpenChange]);
 return <Sheet open={open} onOpenChange={onOpenChange}>
  <SheetContent ref={dialog} side="left" className={styles.catalog} overlayClassName={styles.overlay} showCloseButton={false} onOpenAutoFocus={event=>{event.preventDefault();dialog.current?.querySelector<HTMLElement>('[data-level-focus]')?.focus({preventScroll:true});}} onCloseAutoFocus={event=>{event.preventDefault();const target=opener.current?.getClientRects().length?opener.current:document.querySelector<HTMLButtonElement>('.catalog-toggle');target?.focus({preventScroll:true});}}>
   <SheetTitle className="sr-only">Каталог Grace</SheetTitle>
   <SheetDescription className="sr-only">Категории и подборки Grace Cosmetics. Откройте раздел или выберите все его товары.</SheetDescription>
   <SheetClose className={styles.close} aria-label="Закрыть каталог"><X size={18}/></SheetClose>
   <CatalogLevels onNavigate={()=>onOpenChange(false)}/>
  </SheetContent>
 </Sheet>;
}

"use client";
import {useEffect,useId,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import type {Product} from '@/lib/catalog-types';
import ProductCard from './product-card';
import styles from './homepage-owner.module.css';

export default function AnuaRail({products}:{products:Product[]}){
 const id=useId();
 const [viewport,api]=useEmblaCarousel({align:'start',loop:true,breakpoints:{'(prefers-reduced-motion: reduce)':{duration:0}}});
 const [first,setFirst]=useState(0);
 const [columns,setColumns]=useState(2);
 useEffect(()=>{
  if(!api)return;
  const select=()=>setFirst(api.selectedScrollSnap());
  const resize=()=>{
   setColumns(Number(getComputedStyle(api.rootNode()).getPropertyValue('--rail-columns'))||1);
   select();
  };
  resize();
  api.on('select',select).on('reInit',resize);
  return ()=>{api.off('select',select).off('reInit',resize);};
 },[api]);

 return <div className="product-rail variant-rail" role="region" aria-roledescription="Карусель" aria-label="Средства Anua">
  <div ref={viewport} id={id} className="rail-viewport" data-slot="carousel-content" data-ready={api?true:undefined} tabIndex={0} role="group" aria-label="Прокрутка товаров Anua"
   onKeyDown={event=>{
    if(!api||event.altKey||event.ctrlKey||event.metaKey)return;
    switch(event.key){
     case 'ArrowLeft':api.scrollPrev();break;
     case 'ArrowRight':api.scrollNext();break;
     case 'Home':api.scrollTo(0);break;
     case 'End':api.scrollTo(products.length-1);break;
     default:return;
    }
    event.preventDefault();
   }}>
   <div className="rail-track">{products.map((product,i)=><div className="rail-item" key={product.id} role="group" aria-label={`${i+1} из ${products.length}`}>
    <ProductCard product={product} brandFocus/>
   </div>)}</div>
  </div>
  {products.length>columns&&<>
   <div className={styles.anuaArrows}>
    <button type="button" aria-controls={id} aria-label="Предыдущий товар Anua" data-slot="carousel-previous" onClick={()=>api?.scrollPrev()}><ChevronLeft size={18}/></button>
    <button type="button" aria-controls={id} aria-label="Следующий товар Anua" data-slot="carousel-next" onClick={()=>api?.scrollNext()}><ChevronRight size={18}/></button>
   </div>
   <div className={styles.anuaDots} data-indicators="">
    {Array.from({length:Math.ceil(products.length/columns)},(_,page)=><button key={page} type="button" aria-controls={id}
     aria-label={`Страница товаров Anua ${page+1}`} aria-current={page===Math.floor(first/columns)?'page':undefined} onClick={()=>api?.scrollTo(page*columns)}/>)}
   </div>
  </>}
 </div>;
}

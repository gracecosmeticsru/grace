"use client";
import {useEffect,useId,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import type {Product} from '@/lib/catalog-types';
import ProductCard from './product-card';
import styles from './homepage-owner.module.css';

export default function AnuaRail({products}:{products:Product[]}){
 const id=useId();
 const [viewport,api]=useEmblaCarousel({align:'start',loop:true,dragThreshold:6,breakpoints:{'(prefers-reduced-motion: reduce)':{duration:0}}});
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

 useEffect(()=>{
  if(!api)return;
  const rail=api.rootNode();
  const step=(delta:number)=>delta>0?api.scrollNext():api.scrollPrev();

  // Count a new push after a decaying tail, and keep moving during a steady hold.
  let lastTime=-Infinity,lastDelta=0,distance=0,falling=false,firstPush=true;
  function wheel(event:WheelEvent){
   if(event.ctrlKey||event.metaKey||event.altKey||event.defaultPrevented)return;
   const dx=event.shiftKey&&!event.deltaX?event.deltaY:event.deltaX;
   if(!dx||(!event.shiftKey&&Math.abs(dx)<=Math.abs(event.deltaY)))return;
   if(event.cancelable)event.preventDefault();
   const elapsed=event.timeStamp-lastTime;
   const previous=Math.abs(lastDelta),amount=Math.abs(dx);
   const pixels=event.deltaMode===WheelEvent.DOM_DELTA_PIXEL;
   // Separate wheel notches can vary slightly in strength, even in the same direction.
   const notch=!pixels||(!falling&&elapsed>=40&&amount>=14&&Math.abs(amount-previous)<=previous*.2);
   const restart=notch||elapsed>200||dx*lastDelta<0||(falling&&amount>previous*1.2);
   lastTime=event.timeStamp;
   lastDelta=dx;
   if(restart){
    distance=0;falling=false;firstPush=true;
   }else if(amount<previous){
    falling=true;distance=0;return;
   }else if(!firstPush&&amount>previous*1.2){
    // The acceleration of the same flick is not a second gesture.
    distance=0;return;
   }
   if(falling&&amount<4)return;
   distance+=amount;
   if(pixels&&distance<(firstPush?14:90))return;
   distance=0;
   firstPush=false;
   step(dx);
  }

  // Only assist short, deliberate drags that Embla would snap back to the same item.
  let drag:{index:number;left:number}|undefined;
  const down=()=>{
   const index=api.selectedScrollSnap();
   drag={index,left:api.slideNodes()[index].getBoundingClientRect().left};
  };
  const up=()=>{
   const start=drag;
   drag=undefined;
   if(!start||start.index!==api.selectedScrollSnap())return;
   const dx=start.left-api.slideNodes()[start.index].getBoundingClientRect().left;
   if(Math.abs(dx)>=24)step(dx);
  };
  rail.addEventListener('wheel',wheel,{passive:false});
  api.on('pointerDown',down).on('pointerUp',up);
  return ()=>{
   rail.removeEventListener('wheel',wheel);
   api.off('pointerDown',down).off('pointerUp',up);
  };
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

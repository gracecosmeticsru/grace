"use client";

import {useState} from 'react';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import VariantProductCard from './variant-product-card';
import type {VariantCatalogItem} from '@/lib/catalog-types';
import styles from './grace-collection-page.module.css';

export default function CollectionProducts({items}:{items:VariantCatalogItem[]}) {
  const [sort,setSort]=useState('selection');
  const displayed=sort==='selection'?items:[...items].sort((a,b)=>sort==='brand'
    ? a.product.brand.localeCompare(b.product.brand,'ru')||a.product.name.localeCompare(b.product.name,'ru')
    : a.product.name.localeCompare(b.product.name,'ru'));
  return <>
    <div className={styles.toolbar}>
      <span>Товаров: {items.length}</span>
      <Select value={sort} onValueChange={setSort}>
        <SelectTrigger className={styles.sort} aria-label="Сортировка товаров подборки"><SelectValue/></SelectTrigger>
        <SelectContent>
          <SelectItem value="selection">Порядок подборки</SelectItem>
          <SelectItem value="name">По названию: А–Я</SelectItem>
          <SelectItem value="brand">По бренду: A–Я</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div className={styles.productGrid}>{displayed.map(({product,variant})=><VariantProductCard key={variant.id} product={product} variant={variant}/>)}</div>
  </>;
}

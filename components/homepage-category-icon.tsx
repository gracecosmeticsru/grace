import CategoryIcon from './category-icon';
import styles from './homepage-category-icon.module.css';

// Simplified packaging contours; the existing circles and currentColor stay unchanged.
const drawings = {
 makeup: <>
  <path d="M5 8 6.5 3h11L19 8M5 8h14v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Z"/>
  <rect x="7.5" y="10" width="9" height="2.75" rx=".5"/>
  <rect x="7.5" y="14.5" width="9" height="4.5" rx=".5"/>
 </>,
 skincare: <>
  <path d="m3 9 2-2h14l2 2v9H3ZM3 9h18M3 12h18"/>
 </>,
 fragrance: <>
  <rect x="8" y="2.5" width="8" height="4" rx="1"/>
  <path d="M10 6.5v2M14 6.5v2M9 8.5h6c2 0 3 1.5 3 3.5v7c0 1.7-1 2.5-3 2.5H9c-2 0-3-.8-3-2.5v-7c0-2 1-3.5 3-3.5Z"/>
  <path d="M8.5 18.5c2 .7 5 .7 7 0"/>
 </>,
 hair: <>
  <path d="M9 4.5a1.5 1.5 0 0 1 0-3h6a1.5 1.5 0 0 1 0 3M9 4.5h6a1.2 1.2 0 0 1 0 2.4H9a1.2 1.2 0 0 1 0-2.4Z"/>
  <path d="M9 6.9c-2.8 1.1-2.2 3.8-1.6 6.2.5 2-1 3.1-.3 5.6.4 1.5.8 2.8 2.9 2.8h4c2.1 0 2.5-1.3 2.9-2.8.7-2.5-.8-3.6-.3-5.6.6-2.4 1.2-5.1-1.6-6.2"/>
 </>,
 body: <>
  <ellipse cx="12" cy="4" rx="6.8" ry="1.7"/>
  <path d="M5.2 4v2.4c0 2.2 13.6 2.2 13.6 0V4M7 8v.8c-1.3.8-2 1.8-2 3.2v8c0 .8.4 1.2 1.2 1.3l9.1.7 3.7-2V11c0-1.2-.7-1.9-2-2.5V8"/>
  <path d="m5.2 11 10.1 1L19 10.5M15.3 12v10"/>
 </>,
 accessories: <g transform="rotate(20 12 12)">
  <path d="M11 8h2v8h-2ZM11 8 9.5 6h5L13 8M11 16l-1.5 2h5L13 16"/>
  <path d="m9.5 6-1-2.5q3.5-3.5 7 0l-1 2.5Zm0 12-1 2.5q3.5 3.5 7 0l-1-2.5Z"/>
  <path d="m10.5 3.4.5 2.6m2.5-2.6L13 6m-2 12-.5 2.6m2.5-2.6.5 2.6"/>
 </g>,
 sets: <>
  <path d="M4.5 21V6a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v15Z"/>
  <rect x="7" y="6" width="10" height="3.5" rx=".5"/>
  <rect x="7" y="11.5" width="10" height="3.5" rx=".5"/>
  <rect x="7" y="17" width="10" height="3.5" rx=".5"/>
  <path d="M11 7.75h2M11 13.25h2M11 18.75h2"/>
 </>,
};

export default function HomepageCategoryIcon({name,size=25}:{name:string;size?:number}){
 const drawing=drawings[name as keyof typeof drawings];
 if(!drawing)return <CategoryIcon name={name} size={size}/>;
 return <>
  <span className={styles.original}><CategoryIcon name={name} size={size}/></span>
  <svg className={styles.mobile} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{drawing}</svg>
 </>;
}

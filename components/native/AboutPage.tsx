import {siteConfig} from '@/lib/site-config';
import {Section,Points} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/about.json';
// A shop owner tracing one item to the notice: pair the review and correction notes with the relevant sources.
export default function AboutPage(){return <><SiteHeader config={siteConfig}/><main id="main"><article>
 <Section level={1} title={c.h1} lead={c.heroText}/>
 {c.sections.map(s=>{
   const list = s.items ? sourceList(s.items) : undefined;
   const stacked = s.id === 'period';
   return <Section key={s.id} id={s.id} title={s.title} className={s.items?'tint':'white'} aside={stacked ? undefined : list}>
     {s.body}{stacked && list}
   </Section>;
 })}
 </article></main><SiteFooter config={siteConfig}/></>}

function sourceList(items:{title:string,body:string}[]){ return <Points items={items.map(i=>({title:i.title,text:i.body}))}/>; }

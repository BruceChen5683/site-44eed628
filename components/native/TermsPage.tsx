import {ArticleBody} from "./ArticleBody";
import {siteConfig} from '@/lib/site-config';
import {Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/terms.json';
// A readable agreement: clause headings at the left margin, with the liability boundary picked out.
export default function TermsPage(){return <><SiteHeader config={siteConfig}/><main id="main"><article>
 <Section title={c.h1} level={1} lead={c.heroText}/>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} className={s.id==='warranty-boundary'?'tint':'white'}><ArticleBody text={s.body}/></Section>)}
 </article></main><SiteFooter config={siteConfig}/></>}

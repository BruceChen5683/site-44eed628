import {siteConfig} from '@/lib/site-config';
import {Section,Points} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/contact.json';
import {desk} from '@/lib/ui-strings';
import Message from './Message';
// Put the support form directly beside the warning about sensitive tax documents. Routing guidance follows.
export default function ContactPage(){return <><SiteHeader config={siteConfig}/><main id="main"><article>
 <Section level={1} title={c.h1} aside={<Message t={desk}/>}>{c.heroText}</Section>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body} className={s.items?'white':'tint'}>{s.items&&<Points items={s.items.map(i=>({title:i.title,text:i.body}))}/>}</Section>)}
 </article></main><SiteFooter config={siteConfig}/></>}

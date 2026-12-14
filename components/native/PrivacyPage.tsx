import {siteConfig} from '@/lib/site-config';
import {Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/privacy.json';
// Lead with the data lifecycle, with direct jumps to retention and requests before the detailed policy.
export default function PrivacyPage(){return <><SiteHeader config={siteConfig}/><main id="main"><article>
 <Section title={c.h1} level={1}>{c.heroText}</Section>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} className={s.id==='rights-contact'?'tint':'white'}>{s.body}</Section>)}
 </article></main><SiteFooter config={siteConfig}/></>}

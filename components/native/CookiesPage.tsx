import {SectionProse} from "./SectionProse";
import {siteConfig} from '@/lib/site-config';
import {Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/cookies.json';
// Keep the tracking answer in the same reading column as the policy date, with affiliation secondary.
export default function CookiesPage(){return <><SiteHeader config={siteConfig}/><main id="main"><article>
 <Section level={1} title={c.h1}><SectionProse>{c.heroText}</SectionProse></Section>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} className={s.id==='cookies'?'white':'tint'}><SectionProse>{s.body}</SectionProse></Section>)}
 </article></main><SiteFooter config={siteConfig}/></>}

import {SectionProse} from "./SectionProse";
import {siteConfig} from '@/lib/site-config';
import {Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/refund.json';
import {desk} from '@/lib/ui-strings';
// Separate tax refunds from site charges immediately and keep the request route next to the time limit.
export default function RefundPage(){return <><SiteHeader config={siteConfig}/><main id="main"><article>
 <Section title={c.h1} level={1} lead={c.heroText}><SectionProse>{desk.noCharges}</SectionProse></Section>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.id==='refund'?desk.payment:s.title} className={s.id==='refund'?'white':'tint'} aside={s.id==='refund'?contact:undefined}><SectionProse>{s.body}</SectionProse></Section>)}
 </article></main><SiteFooter config={siteConfig}/></>}

const contact=<a className="contact-link" href="/contact/">{desk.billing}</a>;

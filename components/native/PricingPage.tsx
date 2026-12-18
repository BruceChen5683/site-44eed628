import config from '@/lib/site-config.json';
import UsageProof from './UsageProof';
import {siteConfig} from '@/lib/site-config';
import {Section,Plans,Faq} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/pricing.json';
import {desk} from '@/lib/ui-strings';
// Distinguish today's local check from planned history and handoff options; terms by cadence, then entitlements.
export default function PricingPage(){return <><SiteHeader config={siteConfig}/><main id="main">
 <Section title={c.h1} level={1} lead={c.heroText}/>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body} className={s.table?'tint':'white'}>
 {s.items&&<Plans periods={{month:desk.month,year:desk.year}}>{s.items.map(i=>(
   <article className="ss-plan offer" key={i.title}>
    <h3>{i.title}</h3>
    <p>{'month' in i && <><span data-billing="month">{i.month}</span><span data-billing="year">{i.year}</span></>}{i.body}</p>
    {'month' in i ? <strong>{desk.soon}</strong> : <a className="ss-primary" href="/#tool">{desk.free}</a>}
   </article>
 ))}</Plans>}
 {s.items&&<div className="ss-flow">
  {config.conversion.proof.usage==='live'&&<UsageProof/>}
  <p><strong>续费：</strong>{c.renewal}</p>
  <p><strong>取消：</strong>{c.cancellation}</p>
  <p><strong>退款：</strong>若未使用本次付费额度，可在扣款之日起 14 天内通过<a href="/contact/">联系表单</a>申请全额退款。<a href="/refund/">查看退款与取消条件</a></p>
 </div>}
 {s.table&&<div className="ss-scroll"><table className="benefits"><thead><tr>{s.table.columns.map(col=><th key={col} scope="col">{col}</th>)}</tr></thead><tbody>{s.table.rows.map((row,j)=><tr key={j}>{row.cells.map((cell,k)=>k?<td key={k}>{cell}</td>:<th key={k} scope="row">{cell}</th>)}</tr>)}</tbody></table></div>}
 </Section>)}
 <Section title={desk.faq} className="tint"><Faq items={c.faq}/></Section></main><SiteFooter config={siteConfig}/></>}

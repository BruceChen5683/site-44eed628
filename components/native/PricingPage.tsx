import {Section,Plans,Faq} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import c from '@/content/pricing.json';
import {desk} from '@/lib/ui-strings';
// Distinguish today's local check from planned history and handoff options; terms by cadence, then entitlements.
export default function PricingPage(){return <><SiteHeader path="/pricing/"/><main id="main">
 <Section title={c.h1} level={1} lead={c.heroText}/>
 {c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body} className={s.table?'tint':'white'}>
 {s.items&&<Plans periods={{month:desk.month,year:desk.year}}>{s.items.map((i,n)=><article className="ss-plan offer" key={i.title} data-billing={n?(i.title.includes('年')?'year':'month'):undefined}><h3>{i.title}</h3><p>{i.body}</p>{n?<strong>{desk.soon}</strong>:<a className="ss-primary" href="/#tool">{desk.free}</a>}</article>)}</Plans>}
 {s.table&&<table className="benefits"><thead><tr>{s.table.columns.map(col=><th key={col} scope="col">{col}</th>)}</tr></thead><tbody>{s.table.rows.map((row,j)=><tr key={j}>{row.cells.map((cell,k)=>k?<td key={k}>{cell}</td>:<th key={k} scope="row">{cell}</th>)}</tr>)}</tbody></table>}
 </Section>)}
 <Section title={desk.faq} className="tint"><Faq items={c.faq}/></Section></main><SiteFooter/></>}

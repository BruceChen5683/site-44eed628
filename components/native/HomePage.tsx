import {SectionProse} from "./SectionProse";
import {CheckTable} from "./CheckTable";
import {siteConfig} from '@/lib/site-config';
import { HeroTool, Section, Points } from '@/components/Layout';
import { SiteHeader,SiteFooter } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import copy from '@/content/home.json';
import QuarterCheck from './QuarterCheck';

export default function HomePage(){
 const t=uiStringsFor('zh');
 return <><SiteHeader config={siteConfig}/><main id="main" className="home">
 <HeroTool title={copy.h1} intro={copy.heroText}><QuarterCheck t={t}/></HeroTool>
 {copy.sections.map(s=>s.id==='next-check'?<Section key={s.id} id={s.id} title={s.title} className="return"><a className="ss-primary" href="#tool">{s.body}</a></Section>:
 <Section key={s.id} id={s.id==='tool'?'instructions':s.id} title={s.steps?t.more:s.title} className={s.id==='scope-and-sources'?'tint':'white'}>
 <SectionProse>{s.body}</SectionProse>
 {s.id==='reading-the-result' && <img src="/images/sort.png" alt="同一叠材料分到三个不同索引下" width={640} loading="lazy"/>}
 {s.id!=='reading-the-result'?<CheckTable rows={s.steps||s.items||[]} ordered={!!s.steps}/>:<Points items={(s.steps||s.items||[]).map(i=>({title:i.title,text:i.body}))}/>}
 {s.id==='scope-and-sources' && <p>最后更新：<time dateTime="2026-12-13" itemProp="dateModified">2026年12月13日</time></p>}
 </Section>)}
 </main><SiteFooter config={siteConfig}/></>;
}

"use client";
import { usePathname } from "next/navigation";
import { Header, Footer } from '@/components/Layout';
import type { SiteConfig } from '@/lib/site-config';
import { uiStringsFor } from '@/lib/ui-strings';
const t=uiStringsFor('zh');
export function SiteHeader({currentPath,config}:{currentPath?:string;config:SiteConfig}){
 const pathname=usePathname();
 const path=currentPath ?? pathname;
 return <><a href="#main" className="skip">{t.skip}</a><Header menuLabel={t.menu} brand={<a href="/" className="brand">{config.brandLogo&&<img src={config.brandLogo} alt="" width={32} height={32}/>}{config.brandName}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={path===l.href?'page':undefined}>{l.label}</a>)}/></>;
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={<><p>© {new Date().getFullYear()} {config.brandName}　{config.footerNote}</p><a href="https://shipsite.ai">{t.credit}</a></>}>{config.footerGroups?.map(g=><nav key={g.title} aria-label={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</nav>)}</Footer>;
}

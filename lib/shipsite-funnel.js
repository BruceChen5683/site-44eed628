export const eventAliases=Object.freeze({});
export function installShipsiteFunnel(track,mayReport=()=>true){
 if(window.__shipsiteFunnel)return window.__shipsiteFunnel;
 const seen=new WeakSet();
 function props(el){const d=el.dataset;return {tier:d.product||'',where:d.shipsiteMoment||d.shipsitePaywall||'',offer:d.shipsiteOffer||'',variant:d.variant||'',experiment:d.experiment||''}}
 document.addEventListener('click',event=>{const el=event.target.closest?.('[data-shipsite-cta]');if(el&&mayReport())track('cta_click',props(el))},true);
 const visibility=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting&&mayReport()&&!seen.has(target)){seen.add(target);track('paywall_shown',props(target));visibility.unobserve(target)}}));
 function refresh(){document.querySelectorAll('[data-shipsite-paywall]').forEach(el=>{if(!seen.has(el))visibility.observe(el)})}
 new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true});refresh();return window.__shipsiteFunnel={refresh};
}

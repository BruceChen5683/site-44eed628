import { chromium, webkit } from 'playwright';
const root=new URL(process.env.SHIPSITE_URL).origin;
const engine=process.env.SHIPSITE_BROWSER || 'chromium';
const browser=await ({chromium,webkit})[engine].launch();
const report={controls:[],overflow:[],consoleErrors:[],failedRequests:[]};
function check(name,ok,detail=''){report.controls.push({name,ok:Boolean(ok),detail:String(detail).slice(0,135)})}
async function test(phone){
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone});
 page.setDefaultTimeout(6000);
 await page.addInitScript(m=>{if(m)delete Navigator.prototype.gpu;window.print=()=>{window.printed=true}},phone);
 page.on('console',m=>{if(m.type()==='error'&&!/Report Only|report-only mode/i.test(m.text()))report.consoleErrors.push(m.text())});
 page.on('pageerror',e=>report.consoleErrors.push(e.message));
 page.on('requestfailed',r=>{if(r.url().startsWith(root+'/'))report.failedRequests.push(r.url()+': '+r.failure()?.errorText)});
 page.on('response',r=>{if(r.url().startsWith(root+'/')&&r.status()>=400)report.failedRequests.push(r.url()+': '+r.status())});
 const measure=async()=>{const x=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(x>0)report.overflow.push([page.url(),x])};
 const settle=async()=>{await page.waitForTimeout(550);await page.waitForLoadState('networkidle')};
 const open=async path=>{if(page.url()!=='about:blank')await settle();await page.goto(root+path,{waitUntil:'networkidle'});await measure()};
 const l=s=>page.locator(s), group=k=>l(`[data-group="${k}"]`).innerText(), result=()=>l('#check-result').innerText();
 const view=async(name,selector)=>{const misses=await l(selector).evaluateAll(els=>els.filter(e=>{const r=e.getBoundingClientRect();return r.height===0||r.top<0||r.bottom>innerHeight}).map(e=>e.id||e.className));check(name,!misses.length,misses)};
 try{
 await open('/');
 check('empty',!await l('#check-result').count()&&await l('[data-tool-run]').getAttribute('aria-disabled')==='true');
 await view('initial controls','#period,#region,#scene,[data-tool-run]');
 await l('[data-tool-run]').evaluate(b=>b.click());check('empty guidance',await l('#period').evaluate(e=>e===document.activeElement));
 await page.selectOption('#period','27b');await page.selectOption('#region','sh');await page.selectOption('#scene','regular');
 await l('#check-result').waitFor();await page.waitForTimeout(330);
 check('quarter and version',/2027/.test(await result())&&/上海/.test(await result())&&/业务信息表/.test(await group('missing')));
 if(!phone)await view('desktop full loop','#period,#region,#scene,[data-tool-run],.inventory input,.inventory select,#check-result,#check-result button');
 await page.click('[data-tool-run]');await measure();
 const boxes=l('.inventory input');check('two required checks',await boxes.count()===2);
 for(const b of await boxes.all()){const text=await b.evaluate(e=>e.parentElement.innerText);await b.check();check('prepared '+text,(await group('ready')).includes(text));await b.focus();await page.keyboard.press('Space');check('undo '+text,(await group('missing')).includes(text));await b.check()}
 const conditions=l('.conditional select');check('two conditional items',await conditions.count()===2);
 for(const s of await conditions.all()){
 const text=await s.evaluate(e=>e.closest('.conditional').querySelector('label').innerText);
 for(const [status,key] of [['applies','missing'],['done','ready'],['excluded','excluded'],['unknown','pending']]){await s.selectOption(status);check(key+' '+text,(await group(key)).includes(text))}}
 await measure();await page.getByText('打印当前结果',{exact:true}).click();check('print current',await page.evaluate(()=>window.printed));
 await page.click('.edit-scope');check('edit preserves selections',await l('#period').inputValue()==='27b'&&await boxes.first().isChecked());
 await page.selectOption('#period','27c');check('new quarter clears inventory',(await result()).includes('第三季度')&&!await boxes.first().isChecked());
 await page.click('.restart');check('restart',!await l('#check-result').count()&&!await l('#period').inputValue());
 await page.selectOption('#period','27a');await page.selectOption('#region','sh');await page.selectOption('#scene','regular');await page.click('[data-tool-run]');check('boundary',(await result()).includes('边界')&&!await l('.inventory').count());
 await page.selectOption('#region','other');check('outside',(await result()).includes('其他地区'));
 for(const name of ['about','cookies','privacy','terms','refund','pricing','contact']){
 await open('/'+name+'/');
 if(name==='pricing'){
 for(const period of ['年付','月付']){await page.getByText(period,{exact:true}).first().click();const plans=await l('.offer:visible').allInnerTexts();check(period,plans.length===3&&(period==='年付'?['年付 $49.90','年付 $89.90']:['$4.99／月','$8.99／月']).every((price,i)=>plans[i+1].includes(price)&&plans[i+1].includes('暂未开放')),plans);await measure()}
 for(const q of await l('summary').all()){if(!await q.isVisible())continue;await q.click();check('expand',await q.evaluate(e=>e.parentElement.open));await q.click()}
 }
 if(name==='contact'&&!phone){await page.fill('textarea','核对预览：2027 年上海季报业务信息表出处测试，无需回复。'+Date.now());await page.fill('input[type=email]','preview@example.org');await page.click('form button[type=submit]');await page.waitForFunction(()=>document.querySelector('[data-shipsite-status]').innerText.includes('已保存'));check('stored message',!await l('textarea').inputValue())}
 }
 }catch(e){check('flow '+page.url(),false,e.message)}finally{await settle();await page.close()}
}
await test(false);if(engine==='chromium')await test(true);await browser.close();
console.log('VERIFY_LIVE '+JSON.stringify(report));if(report.controls.some(c=>!c.ok)||report.consoleErrors.length||report.overflow.length||report.failedRequests.length)process.exitCode=1;

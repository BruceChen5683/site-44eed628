import {chromium} from 'playwright';
const browser=await chromium.launch();const p=await browser.newPage();await p.goto(process.env.SHIPSITE_URL,{waitUntil:'networkidle'});
let count=0,wrong=[];
for(const period of await p.locator('#period option').evaluateAll(options=>options.map(o=>o.value).filter(Boolean)))for(const region of ['sh','other'])for(const scene of ['regular','unknown','other']){
 for(const [key,value] of Object.entries({period,region,scene}))await p.selectOption('#'+key,value);
 const shouldMatch=region==='sh'&&scene==='regular'&&['27b','27c','27d'].includes(period);
 if(!await p.locator('#check-result').count()||await p.locator('.inventory').isVisible()!==shouldMatch)wrong.push([period,region,scene]);count++;
}
await browser.close();const ok=!wrong.length&&count>=54;console.log('MEASURE '+JSON.stringify({name:'上海季度和适用范围',ok,value:count-wrong.length,unit:'combinations',detail:wrong.length?JSON.stringify(wrong):'Only 2027 Q2–Q4 regular Shanghai cases match'}));if(!ok)process.exitCode=1;

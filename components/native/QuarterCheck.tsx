"use client";
import { useRef, useState } from 'react';
import { Faq, Fields, Field, PrimaryAction, ToolFrame } from '@/components/Layout';
import type { UiStrings } from '@/lib/ui-strings';
import { track } from '@/lib/shipsite-events';

const choices = {
  period:['27a','27b','27c','27d','24a','24b','24c','24d','other'],
  region:['sh','other'],scene:['regular','unknown','other']
};
type RangeKey=keyof typeof choices;
const fields=Object.keys(choices) as RangeKey[];
const main=['business','prefill'] as const;
const conditional=['sales','balance'] as const;
const conditions=['unknown','applies','done','excluded'] as const;
const all=[...main,...conditional];
type Status=typeof conditions[number];
const initial={business:'applies',prefill:'applies',sales:'unknown',balance:'unknown'} as const;
type Inventory=Record<typeof all[number],Status>;
const empty={period:'',region:'',scene:''};
function match(values:typeof empty,t:UiStrings){
 const {region,scene,period}=values;
 const reasons:string[]=[];
 if(region!=='sh')reasons.push(t.scopeOutside);
 if(scene!=='regular')reasons.push(scene==='unknown'?t.scopeUnknown:t.scopeOther);
 const month=({ '27b':4,'27c':7,'27d':10 } as Record<string,number>)[period];
 if(!month)reasons.push(period==='27a'?t.scopeBoundary:t.scopePeriod);
 return {reasons,preview:!!month && Date.now()<Date.UTC(2027,month-1,1,-8)};
}
function Arrow(){return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="m4 7 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5"/></svg>}
function Sources({t}:{t:UiStrings}){
 return <div className="references"><a href="https://shanghai.chinatax.gov.cn/zcfw/zcfgk/zzs/202612/t482231.html">{t.issued}</a><a href="https://shanghai.chinatax.gov.cn/zcfw/zcjd/202612/t482232.html">{t.explanation}</a><a href="https://shanghai.chinatax.gov.cn/zcfw/zcfgk/zzs/202606/t480523.html">{t.pilot}</a><time dateTime="2026-12-12">{t.verified}</time></div>
}
export default function QuarterCheck({t}:{t:UiStrings}){
 const [values,setValues]=useState(empty);
 const [inventory,setInventory]=useState<Inventory>(initial);
 const [result,setResult]=useState<ReturnType<typeof match>|null>(null);
 const [invalid,setInvalid]=useState(false);
 const [failure,setFailure]=useState(false);
 const [review,setReview]=useState(false);
 const attempt=useRef(0);
 const missing=fields.find(key=>!values[key]);
 const label=(key:RangeKey,value:string)=>t[`${key}_${value}` as keyof UiStrings];
 function reset(next=empty){setValues(next);setReview(false);setInventory(initial);setResult(null);setInvalid(false);setFailure(false);if(fields.every(k=>next[k]))compute(next)}
 function start(){
  if(missing){setInvalid(true);document.getElementById(missing)?.focus();return}
  if(!result)compute(values);
  if(result)setReview(true);
  requestAnimationFrame(()=>{
   const target=document.querySelector<HTMLElement>('[data-item=business],#check-result');
   target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest'});
  });
 }
 function compute(next:typeof empty){
  const props={retry:attempt.current++>0,capability:'quarter-check'};
  track('task_start',props);
  try{
   setResult(match(next,t));setFailure(false);track('task_complete',props);

  }catch{setFailure(true);track('task_error',{...props,reason:'rule_error'})}
 }
 const matched=result && !result.reasons.length;
 const groups=[['ready',t.ready,all.filter(k=>inventory[k]==='done')],['missing',t.missingItems,all.filter(k=>inventory[k]==='applies')],['pending',t.pending,all.filter(k=>inventory[k]==='unknown')],['excluded',t.excludedTitle,all.filter(k=>inventory[k]==='excluded')]] as const;
 const form=<div className="ss-stack gap-group scope">
  <h2 className="text-lead">{t.heading}</h2>
  {review && matched ? <div className="review-scope">
    <p>{label('region',values.region)}　{label('period',values.period)}</p>
    <p>{label('scene',values.scene)}</p>
    <button type="button" className="edit-scope" onClick={()=>{setReview(false);requestAnimationFrame(()=>document.getElementById('period')?.focus())}}>{t.editScope}</button>
  </div> : <Fields>{fields.map(key=><Field key={key} label={t[key]} htmlFor={key}>
    <div className="picker">{key==='scene' && values.scene==='regular' && <span className="brief" aria-hidden="true">{t.shortScene}</span>}<select id={key} name={key} data-tool-input={key} data-input={key} required value={values[key]} aria-invalid={invalid && missing===key} onChange={e=>reset({...values,[key]:e.target.value})}>
    <option value="" disabled>{t.select}{t[key]}</option>{choices[key].map(val=><option key={val} value={val}>{label(key,val)}</option>)}
    </select><Arrow/></div>
    {key==='scene' && values.scene && <p className="scene-detail">{label(key,values.scene)}</p>}
    {invalid && missing===key && <p role="alert">{t.missing}{t[key]}</p>}
    {key==='scene' && <Faq items={[{question:t.sceneQuestion,answer:t.sceneAnswer}]}/>}
   </Field>)}</Fields>}
   {!review && <PrimaryAction data-jtbd-action="quarter-check" data-tool-run="quarter-check" data-action="run" aria-disabled={!!missing} onClick={start} hint={result?undefined:t.hint}>{failure?t.retry:missing?t.missing+t[missing]:result&&!matched?t.viewScope:t.check}</PrimaryAction>}
   {failure && <div role="alert">{t.error}<Sources t={t}/></div>}
   {matched && <fieldset className="inventory" onChange={()=>setReview(true)}><legend>{t.materials}</legend>
    {main.map(key=><label key={key}><input type="checkbox" data-item={key} checked={inventory[key]==='done'} onChange={e=>setInventory({...inventory,[key]:e.target.checked?'done':'applies'})}/>{t[key]}</label>)}
    {conditional.map(key=><div className="conditional" key={key}><label htmlFor={key}>{t[key]}</label><div className="picker"><select id={key} value={inventory[key]} onChange={e=>setInventory({...inventory,[key]:e.target.value as Status})}>{conditions.map(option=><option key={option} value={option}>{t[option]}</option>)}</select><Arrow/></div></div>)}
   </fieldset>}
   {result && <button type="button" className="restart" onClick={()=>{reset();document.getElementById('period')?.focus()}}>{t.reset}</button>}
 </div>;
 const output=result && <article data-tool-output="quarter-check" id="check-result" tabIndex={-1} className="answer" aria-live="polite">
  <h2 className="text-lead">{matched?t.title:t.noScope}{result.preview && matched?t.preview:null}</h2>
  {!matched?result.reasons.map(reason=><p key={reason}>{reason}</p>):<>
    <p>{t.version}　{label('period',values.period)}<br/>{t.scene_regular}</p>
    {result.preview && <p>{t.previewNote}</p>}
    <div className="groups">{groups.map(([id,title,items])=>id==='excluded'&&!items.length?null:<div key={id} data-group={id}><strong>{title} {items.length}</strong><div>{items.length?items.map(k=><p key={k}>{t[k]}</p>):t.empty}</div></div>)}</div>
    {groups[2][2].length>0 && <p>{t.confirm}</p>}
    {!groups[1][2].length && !groups[2][2].length && <a href="https://shanghai.chinatax.gov.cn/bsfw/">{t.next}</a>}
    <p>{t.note}</p>
  </>}
  <Sources t={t}/>
  {matched && <PrimaryAction className={!review?"print-link":""} data-shipsite-export="print" onClick={()=>{track('export',{format:'print'});window.print()}}>{t.print}</PrimaryAction>}
 </article>;
 return <div data-tool="quarter-check" data-capability="quarter-check" data-operation="quarter-check" data-tool-id="quarter-check"><ToolFrame label={t.quarter} state={result?'result':failure?'error':'idle'} error="rule_error" id="tool" input={form} result={output}/></div>;
}

"use client";
import {useState,type FormEvent} from 'react';
import {Field,PrimaryAction} from '@/components/Layout';
import type {desk} from '@/lib/ui-strings';
export default function Message({t}:{t:typeof desk}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
 async function send(e:FormEvent<HTMLFormElement>){
 e.preventDefault();if(busy)return;
 const form=e.currentTarget, payload=Object.fromEntries(new FormData(form));
 if(!String(payload.message).trim()){setStatus(t.required);form.querySelector('textarea')?.focus();return}
 setBusy(true);setStatus(t.sending);
 try{const res=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(res.ok&&(await res.json()).ok){form.reset();setStatus(t.sent)}else setStatus(res.status===429?t.limit:t.failed);
 }catch{setStatus(t.failed)}finally{setBusy(false)}
 }
 return <form data-shipsite-contact="" onSubmit={send} className="message ss-stack gap-group">
 <Field label={t.message} htmlFor="message"><textarea id="message" required name="message" maxLength={2000} rows={5} readOnly={busy}/></Field>
 <Field label={t.email} htmlFor="email"><input name="email" required id="email" type="email" autoComplete="email" maxLength={254} readOnly={busy}/></Field>
 <PrimaryAction type="submit" disabled={busy} aria-busy={busy}>{busy?t.sending:t.send}</PrimaryAction>
 <p data-shipsite-status="" role="status" aria-live="polite">{status}</p></form>
}

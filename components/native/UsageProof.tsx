'use client';
import {useEffect,useState} from 'react';

export default function UsageProof(){
 const [count,setCount]=useState<number>();
 useEffect(()=>{
   const controller=new AbortController();
   fetch('/api/conversion-proof',{signal:controller.signal,cache:'no-store'})
     .then(response=>response.ok?response.json():null)
     .then(data=>{if(Number.isSafeInteger(data?.usage)&&data.usage>0)setCount(data.usage)})
     .catch(()=>{});
   return ()=>controller.abort();
 },[]);
 return count ? <p>近 7 天，本站共完成 <strong>{count}</strong> 次申报条件核对。</p> : null;
}

import {inline} from '@/components/Layout';

export function CheckTable({rows, ordered=false}: {rows:{title:string,body:string}[],ordered?:boolean}) {
  return <div className="ss-scroll"><table className="check-table"><tbody>{rows.map((row,i)=>
    <tr key={row.title}><th scope="row">{ordered && `${i+1}. `}{row.title}</th><td>{inline(row.body)}</td></tr>
  )}</tbody></table></div>;
}

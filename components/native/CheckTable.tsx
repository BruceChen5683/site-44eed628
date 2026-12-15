import {inline, Points} from '@/components/Layout';

export function CheckTable({rows, ordered=false}: {rows:{title:string,body:string}[],ordered?:boolean}) {
  if (ordered) return <Points ordered items={rows.map(({title, body}) => ({title, text: body}))}/>;
  return <div className="ss-scroll"><table className="check-table"><tbody>{rows.map(row=>
    <tr key={row.title}><th scope="row">{row.title}</th><td>{inline(row.body)}</td></tr>
  )}</tbody></table></div>;
}

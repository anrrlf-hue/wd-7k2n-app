import {Fragment} from 'react';
/** Safe presentation only: no HTML execution, remote resources, or prose edits. */
function inline(text:string){return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((s,i)=>s.startsWith('**')&&s.endsWith('**')?<strong key={i}>{s.slice(2,-2)}</strong>:s.startsWith('`')&&s.endsWith('`')?<code key={i}>{s.slice(1,-1)}</code>:<Fragment key={i}>{s}</Fragment>);}
export default function ReadingMarkdown({text}:{text:string}){
 const lines=text.split('\n');
 if(lines.length>1&&lines[0].startsWith('|')&&/^\|[\s:|-]+\|$/.test(lines[1])){
  const cells=(s:string)=>s.replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
  return <div style={{overflowX:'auto'}}><table><thead><tr>{cells(lines[0]).map((x,i)=><th key={i}>{inline(x)}</th>)}</tr></thead><tbody>{lines.slice(2).filter(x=>x.trim()).map((l,i)=><tr key={i}>{cells(l).map((x,j)=><td key={j}>{inline(x)}</td>)}</tr>)}</tbody></table></div>;
 }
 return <>{lines.map((line,i)=>{
  const h=line.match(/^(#{1,6})\s+(.+)$/);if(h)return <h2 key={i}>{inline(h[2])}</h2>;
  if(/^\s*(?:---+|\*\*\*+)\s*$/.test(line))return <hr key={i}/>;
  return <p key={i} style={{whiteSpace:'pre-wrap'}}>{inline(line)}</p>;
 })}</>;
}

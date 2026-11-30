export function storyChapters(m,product){
 const p=m?.paragraphs||[];if(!p.length)return [];
 const str=v=>typeof v==='string'?v:String(v?.text??v?.body??v?.content??'');
 const title=s=>String(s||'').replace(/(?:https?:\/\/|www\.)[^\s<>"']+/gi,'').replace(/\*\*|__|\x60/g,'').replace(/^#+\s*/,'').trim().slice(0,150);
 const source=s=>/^(?:검색\s*출처|참고\s*(?:자료|문헌|링크)|출처|sources?|references?)\s*[:：]?$/i.test(title(s));
 const hits=p.flatMap((v,i)=>{const h=str(v).match(/^\s*(#{1,6})\s+([^\n]+)/);return h&&!source(h[2])&&title(h[2])?[{index:i,level:h[1].length,title:title(h[2])}]:[]});
 for(const h of m.headings||[])if(h.beforeParagraph>=0&&h.beforeParagraph<p.length&&title(h.title)&&!source(h.title)&&!hits.some(x=>x.index===h.beforeParagraph))hits.push({index:h.beforeParagraph,level:2,title:title(h.title)});
 hits.sort((a,b)=>a.index-b.index);
 const main=hits.filter(h=>h.index>0);const level=main.length?Math.min(...main.map(h=>h.level)):2;
 const major=main.filter(h=>h.level===level);
 const bodyTitle=(a,b)=>{for(let i=a;i<b;i++){const s=str(p[i]).split('\n').map(x=>title(x)).find(x=>x&&x!==title(m.title)&&!source(x)&&!/^[-—_*]+$/.test(x));if(s)return s.slice(0,65)}return title(m.title)||'운명의 이야기'};
 const meaningful=(a,b)=>p.slice(a,b).map(str).map(s=>s.replace(/^#{1,6}\s+[^\n]+/gm,'').replace(/^\s*---+\s*$/gm,'')).join('').trim().length;
 const first=hits.find(h=>h.index===0),firstMajor=major[0];
 const starts=[{index:0,title:first&&first.level!==1?first.title:bodyTitle(0,firstMajor?.index??p.length)},...major.map(h=>({index:h.index,title:h.title}))];
 if(firstMajor&&meaningful(0,firstMajor.index)<100){starts[0].title=firstMajor.title;starts.splice(1,1)}
 const month=t=>{const h=t.match(/(?:^|[\s:·—–-])(?:0?[1-9]|1[0-2])\s*월(?=[\s:·—–-]|$|[은는이가의에는])/);return h?Number(h[0].match(/\d+/)?.[0]):null};
 const grouped=[];
 for(let i=0;i<starts.length;i++){const h=starts[i],n=month(h.title);if(product==='year'&&n!==null){let k=i;while(k+1<starts.length&&month(starts[k+1].title)!==null)k++;if(k>i){const last=month(starts[k].title);grouped.push({index:h.index,title:n+'월부터 '+last+'월까지 이어지는 이야기'});i=k;continue}}grouped.push(h)}
 // Tiny adjacent fragments are not independent pages. Retain all their original headings inside the parent chapter.
 const out=[];
 for(let i=0;i<grouped.length;i++){const h=grouped[i],end=grouped[i+1]?.index??p.length,chars=meaningful(h.index,end);if(out.length&&chars<550&&!(product==='year'&&/월부터/.test(h.title))){out[out.length-1].end=end;continue}out.push({start:h.index,end,title:h.title})}
 return out;
}
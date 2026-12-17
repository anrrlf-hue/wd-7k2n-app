
/* UNDON_MANSE_VIEW_V1 — pure DOM string renderer for the current IIFE.
   Deliberately consumes only saved server facts, never DOB or birth-time input.
   Called by visualArea() after the existing sealed-receipt authorization. */
function manseResults(visuals){
  const m=visuals?.manse;
  if(!m||m.version!=='undon-manse-chart-v1'||m.status!=='computed'||!Array.isArray(m.pillars))return '';
  const order=['hour','day','month','year'];
  const labels={hour:'시주',day:'일주',month:'월주',year:'년주'};
  const palette={목:'#64846b',화:'#b56a5a',토:'#b48a57',금:'#7c8494',수:'#597f9e'};
  const known=m.hasTimeInput===true;
  const pstr=x=>enc(String(x??''));
  const cards=order.map(position=>{
    const p=m.pillars.find(x=>x.position===position);
    const missing=position==='hour'&&!known;
    if(!p&&!missing)return '';
    const h=p?.hiddenStems?.length?p.hiddenStems.map(pstr).join(' · '):'미제공';
    const color=p&&Object.hasOwn(palette,p.stemElement)?palette[p.stemElement]:'#97704b';
    return '<div class="ud2-manse-pillar'+(position==='day'?' is-day':'')+(missing?' is-unknown':'')+'" role="cell" aria-label="'+labels[position]+' '+(missing?'출생시각 미상':pstr(p.ganzhi))+'">'+
      '<b class="ud2-manse-pillar-label">'+labels[position]+'</b>'+
      '<small>'+(!missing?pstr(p.stemTenGod||'십성 미제공'):'미상')+'</small>'+
      '<div class="ud2-manse-glyph" style="--manse-color:'+color+'">'+(missing?'—':pstr(p.stemHanja))+'</div>'+
      '<div class="ud2-manse-branch">'+(missing?'—':pstr(p.branchHanja))+'</div>'+
      '<strong>'+(!missing?pstr(p.stemKo+p.branchKo):'시각 미상')+'</strong>'+
      '<span class="ud2-manse-ten">'+(!missing?pstr(p.branchTenGod||'지지 십성 미제공'):'표시 안 함')+'</span>'+
      '<details class="ud2-manse-hidden"><summary>지장간</summary><p>'+(!missing?h:'미상')+'</p></details>'+
    '</div>';
  }).join('');
  const dm=m.dayMaster||{},n=Number(m.pillars.length)*2;
  const elements=['목','화','토','금','수'].map(label=>{
    const count=Math.max(0,Math.min(8,Number(m.fiveElements?.[label]||0)));
    const width=(count/Math.max(1,n)*100).toFixed(2);
    return '<div class="ud2-manse-elrow"><span>'+label+'</span>'+
      '<div class="ud2-manse-eltrack" role="img" aria-label="'+label+' '+count+'개"><i style="width:'+width+'%;background:'+palette[label]+'"></i></div>'+
      '<strong>'+count+'</strong></div>';
  }).join('');
  const cycles=Array.isArray(m.daeun)?m.daeun:[];
  const cyclesHtml=cycles.length?'<div class="ud2-manse-cycles">'+cycles.map(d=>
    '<div class="ud2-manse-cycle'+(d.isCurrent?' is-current':'')+'"><b>'+pstr(d.ganzhi)+'</b><span>'+pstr(d.ageRange||'시작 나이 미제공')+'</span>'+
    '<small>'+pstr([d.stemTenGod,d.branchTenGod].filter(Boolean).join(' · '))+'</small>'+
    (d.isCurrent?'<em>현재 대운</em>':'')+'</div>').join('')+'</div>':
    '<p class="ud2-manse-muted">'+(m.partial?'대운 정보는 본편에서 확인합니다.':!known?'출생시각을 모르는 경우 대운은 표시하지 않습니다.':'저장된 계산 결과에 대운 구간이 없습니다.')+'</p>';
  return '<section class="ud2-manse-wrap" aria-label="실제 명식 만세력">'+
    '<details class="ud2-manse-card"><summary><span class="ud2-manse-mark" aria-hidden="true">運</span><span><small>나의 명식 · 命式</small><strong>만세력 펼쳐보기</strong></span><span class="ud2-manse-chevron">⌄</span></summary>'+
      '<div class="ud2-manse-inner"><p class="ud2-manse-description">원국의 여덟 글자와 일간, 오행을 기존 명리 계산값으로 표시합니다. 해석 원고는 변경하지 않습니다.</p>'+
      '<div class="ud2-manse-pillars" role="table" aria-label="시주 일주 월주 년주 원국">'+cards+'</div>'+
      '<div class="ud2-manse-master"><span class="ud2-manse-master-glyph">'+pstr(dm.stemHanja||'')+'</span>'+
      '<span><b>나의 일간 · '+pstr((dm.stemKo||'')+(dm.element||''))+'</b><small>일주 천간을 기준으로 표시한 명리 정보</small></span></div>'+
      '<div class="ud2-manse-subtitle"><b>오행 구성</b><small>'+(known?'천간·지지 여덟 글자 기준':'시각 미상 · 여섯 글자 기준')+'</small></div>'+
      '<div class="ud2-manse-elements">'+elements+'</div>'+
      '<details class="ud2-manse-extra"><summary>대운 흐름</summary>'+cyclesHtml+'<p class="ud2-manse-caveat">대운 나이는 기존 계산 자료를 표시한 것이며 웹에서 운세 시기를 새로 산출하지 않습니다.</p></details>'+
      '<div class="ud2-manse-bottom"><p>원국의 천간·지지 표면 오행 개수입니다. 지장간을 별도로 더하지 않으며, 오행의 좋고 나쁨이나 운세 점수가 아닙니다.</p>'+
      '<button type="button" data-act="save-manse" class="ud2-manse-save">만세력 PNG 저장</button></div>'+
      '</div></details></section>';
}
/* Canvas-only user-triggered export. No third-party screenshot library or API call. */
function saveMansePng(){
 const m=visualState?.data?.manse;
 if(!m||m.version!=='undon-manse-chart-v1'||m.status!=='computed')return;
 const w=1080,h=1280,canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');if(!c)return;
 const rect=(x,y,ww,hh,color)=>{c.fillStyle=color;c.fillRect(x,y,ww,hh)};
 const line=(x,y,xx,yy,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()};
 const text=(s,x,y,size,color,bold=false,align='left')=>{
  c.font=(bold?'bold ':'')+size+'px "Noto Serif KR","Noto Serif CJK KR","Malgun Gothic",serif';
  c.textAlign=align;c.fillStyle=color;c.fillText(String(s??''),x,y);
 };
 const pal={목:'#64846b',화:'#b56a5a',토:'#b48a57',금:'#7c8494',수:'#597f9e'};
 const order=['hour','day','month','year'],labels={hour:'시주',day:'일주',month:'월주',year:'년주'};
 rect(0,0,w,h,'#231b29');rect(20,20,w-40,h-40,'#c7a774');rect(25,25,w-50,h-50,'#fcf5e9');
 c.strokeStyle='#bda071';c.lineWidth=2;c.strokeRect(43,43,w-86,h-86);
 text('運 · 돈',w/2,112,48,'#492e3d',true,'center');
 text('나의 만세력',w/2,205,51,'#482a3e',true,'center');
 text('저장된 실제 명리 계산 결과',w/2,252,24,'#84684b',false,'center');
 for(let i=0;i<4;i++){
  const position=order[i],p=m.pillars.find(x=>x.position===position);
  const missing=position==='hour'&&!m.hasTimeInput;
  const x=70+i*237,y=311;
  rect(x,y,225,365,i===1?'#f1dfce':'#fff9f0');
  c.lineWidth=i===1?4:2;c.strokeStyle=i===1?'#875469':'#cdae7b';c.strokeRect(x,y,225,365);
  text(labels[position],x+112,357,28,'#785a45',true,'center');
  text(missing?'미상':p?.stemTenGod||'십성 미제공',x+112,400,20,'#866b56',false,'center');
  text(missing?'—':p?.stemHanja||'',x+112,503,89,'#573d46',true,'center');
  text(missing?'—':p?.branchHanja||'',x+112,592,89,'#865b3c',true,'center');
  text(missing?'출생시각 미상':(p?.stemKo||'')+(p?.branchKo||''),x+112,643,24,'#59463e',true,'center');
 }
 rect(70,710,940,131,'#482e45');
 text('일간',103,762,28,'#e8c48d',true);
 text(m.dayMaster?.stemHanja||'',235,803,92,'#f4d7a0',true);
 text((m.dayMaster?.stemKo||'')+(m.dayMaster?.element||''),356,795,41,'#f9ecd4',true);
 text('원국 일주의 천간',358,827,22,'#e8d4bf');
 text('오행 구성',88,922,37,'#573543',true);
 const denom=m.hasTimeInput?8:6,els=['목','화','토','금','수'];
 els.forEach((e,i)=>{
  const x=90+i*190,n=Number(m.fiveElements?.[e]||0);
  text(e,x+60,973,30,'#584334',true,'center');
  rect(x+19,993,88,151,'#e4d4c3');rect(x+19,1144-Math.max(0,Math.min(1,n/denom))*151,88,Math.max(0,Math.min(1,n/denom))*151,pal[e]);
  text(n+'개',x+60,1190,28,'#59463b',true,'center');
 });
 text('運·돈 · '+(m.hasTimeInput?'원국 8글자':'출생시각 미상 · 6글자')+' · 지장간 제외',w/2,1238,23,'#806951',false,'center');
 const finish=blob=>{
  if(!blob)return;const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='undon-manse-'+Date.now()+'.png';document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2500);
 };
 canvas.toBlob(finish,'image/png');
}

// 운·돈 연구 자료 전달 최적화. 원본 계산/문헌/상품 계약/검증은 서버가 보존한다.
// 신년 무료 연구와 창작에 한정. GPT가 해석을 결정하며 프로그램은 출처와 중복만 관리한다.
const clone=x=>structuredClone(x);
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const text=x=>typeof x==='string'&&x.trim();
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const json=x=>{try{return JSON.parse(x)}catch{return null}};
const unique=a=>[...new Set(a)];
const omit=(o,keys)=>Object.fromEntries(Object.entries(o??{}).filter(([k])=>!keys.includes(k)));
const scope=tag=>/^newyear-free-F\d\d-research$/u.test(tag??'');
const technicalKeys=new Set(['evidencePath','sourceSha256','textSha256','excerptSha256','scanChecksumSha256','sourceUrl','transcriptionUrl','scanCatalogUrl','url']);
function removeTrace(x){
 if(Array.isArray(x))return x.map(removeTrace);
 if(!isObj(x))return x;
 return Object.fromEntries(Object.entries(x).filter(([k])=>!technicalKeys.has(k)).map(([k,v])=>[k,removeTrace(v)]));
}
function compactFinding(v,shared,audit){
 const n=v.nativeFinding;
 if(!n||!isObj(n.values)||!text(v.statement))return v;
 // Never omit unfamiliar evidence shapes. This only removes the path-to-calculation
 // ledger, not actual evidence, values, results, restrictions or school distinctions.
 const pathOnly=Array.isArray(n.evidence)&&n.evidence.every(e=>isObj(e)&&Object.keys(e).every(k=>['source','candidateId','path'].includes(k))&&text(e.path));
 const values=removeTrace(n.values);
 if(v.ruleId==='ditianshui.strength-verdict'&&Number.isFinite(values.supportScore)&&text(values.grade)&&isObj(values.groupScores)&&Array.isArray(values.thresholds)&&Array.isArray(values.entries)){
  // Already evaluated score/grade, threshold and group values remain. Per-cell
  // arithmetic and the static point schedule belong to the original engine.
  delete values.entries;delete values.positionPoints;delete values.declaredTotal;delete values.normalizationFactor;
  audit.arithmeticLedgerOmissions++;
 }
 // Exact shared observation/assessment arrays, not a new interpretation or ranking.
 for(const key of ['observedPillars','reliefAssessments','candidateConditions','groupScores','segments','knownPillars','omittedPillars']){
  if(!Object.hasOwn(values,key)||bytes(values[key])<25)continue;
  const raw=JSON.stringify(values[key]),r=shared.get(raw);
  if(r){values[key]={sharedCalculation:r.id};audit.sharedCalculationRefs++;}
 }
 const comparison=n.comparison;
 const knownComparison=isObj(comparison)&&Object.keys(comparison).every(k=>['definitionId','conceptId','methodId','subjectKey','outcomeKey'].includes(k));
 // Retain the method, subject and result label; the verbose JSON serialization
 // of actual calculation values is already represented by nativeFinding.values.
 const cmp=knownComparison?{methodId:comparison.methodId,subjectKey:comparison.subjectKey,...(typeof comparison.outcomeKey==='string'&&json(comparison.outcomeKey)===null?{outcomeKey:comparison.outcomeKey}:{})}:comparison;
 return {
  ...omit(v,['findingId','pack','profile','sourceVerification','sourceReferenceIds','nativeFinding','selectedValues']),
  method:v.profile?.id??v.pack?.id,version:v.profile?.version??v.pack?.version,
  ...(v.selectedValues?{selectedValues:removeTrace(v.selectedValues)}:{}),
  sourceVerification:(v.sourceVerification??[]).map(r=>({id:r.id,verification:r.verification})),
  nativeFinding:{...omit(n,['values','evidence','comparison','candidateIds','absentCandidateIds']),values,comparison:cmp,...(!pathOnly?{evidence:removeTrace(n.evidence)}:{}),...(n.candidateIds?.some(x=>x!=='exact')?{candidateIds:n.candidateIds}:{}),...(n.absentCandidateIds?.length?{absentCandidateIds:n.absentCandidateIds}:{})}
 };
}
function sourceParagraphs(row,chart){
 if(!text(row.text)||row.text.length<650)return {text:row.text,omitted:[]};
 const ps=row.text.split(/\n\s*\n/u);
 const pillars=Object.values(chart?.pillars??{}).filter(x=>typeof x==='string'&&/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/u.test(x));
 const day=chart?.dayStem??chart?.pillars?.day?.[0];
 if(pillars.length!==4||!text(day)||ps.length<3)return {text:row.text,omitted:[]};
 const keep=[],omitted=[];
 for(const p of ps){
  // Explicit four-pillar case with a different day stem, no shared pillar
  // and no separately expressed general rule/exception: omit that case only.
  // Everything else, including dedicated original rules, commentary, conditions,
  // negative conditions, and unclear cases remains unabridged.
  const m=p.match(/^\s*如[【〔]([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])\s*[，、,]\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])\s*[，、,]\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])\s*[，、,]\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])[】〕]/u);
  const caseOnly=m&&m[3][0]!==day&&!m.slice(1,5).some(x=>pillars.includes(x))&&!/故|凡|大抵|大要|又云|又曰|须|須|不可|最忌|最喜|若|切|诗诀|詩訣|古歌|经云|經云|譬|余皆|类推|類推/u.test(p.slice(m[0].length));
  if(caseOnly)omitted.push(p);else keep.push(p);
 }
 return {text:keep.join('\n\n'),omitted};
}
export function projectResearchInput(input){
 if(!input?.questionResearch||!Array.isArray(input.context?.facts))return {input,audit:null};
 const original=input,copy=clone(original),context=copy.context,qr=copy.questionResearch;
 const audit={beforeBytes:bytes(original),facts:context.facts.length,sourceRefs:qr.catalog.length,arithmeticLedgerOmissions:0,sharedCalculationRefs:0,omittedCaseParagraphs:0,excerptSources:[],foundationCount:0};
 const counts=new Map(),shared=new Map();
 for(const f of context.facts){
  if(!/-OM-/u.test(f.id))continue;
  const v=json(f.text),n=v?.nativeFinding;
  if(!n?.values)continue;
  for(const key of ['observedPillars','reliefAssessments','candidateConditions','groupScores','segments','knownPillars','omittedPillars']){
   if(!Object.hasOwn(n.values,key))continue;
   const val=removeTrace(n.values[key]),raw=JSON.stringify(val);if(bytes(val)<25)continue;
   const r=counts.get(raw)??{value:val,count:0};r.count++;counts.set(raw,r);
  }
 }
 for(const [raw,r] of counts)if(r.count>1)shared.set(raw,{id:'C'+(shared.size+1),value:r.value});
 for(const f of context.facts){
  const v=json(f.text);if(!v||!isObj(v))continue;
  if(/-OM-/u.test(f.id)&&v.nativeFinding){f.text=JSON.stringify(compactFinding(v,shared,audit));audit.foundationCount++;continue;}
  if(/-(CLASSICAL-PASSAGES|BAZI-REFERENCES)$/u.test(f.id)&&Array.isArray(v.rows)){
   const sourceChart=context.charts?.find(c=>f.id.startsWith(c.id+'-'));
   v.rows=v.rows.map(row=>{
    let r=removeTrace(omit(row,['topicMatches']));
    if(f.id.endsWith('-CLASSICAL-PASSAGES')){
     const excerpt=sourceParagraphs(row,sourceChart);
     if(excerpt.omitted.length){
      r.text=excerpt.text;r.excerptNotice='원문의 별도 타 명식 사례 문단만 제외; 일반 해석·조건·예외 보존';
      audit.omittedCaseParagraphs+=excerpt.omitted.length;audit.excerptSources.push({factId:f.id,passageId:row.passageId,originalChars:row.text.length,excerptChars:r.text.length});
     }
    }
    return r;
   });
   // Retrieval scores/coverage lists are not a second divination calculation.
   // Scope and selected roles, original texts, row order, IDs, source type remain.
   if(f.id.endsWith('-BAZI-REFERENCES'))delete v.coverage;
   f.text=JSON.stringify(v);
  }
 }
 if(Array.isArray(context.sourceCatalog))context.sourceCatalog=context.sourceCatalog.map(s=>omit(removeTrace(s),['locator']));
 if(shared.size)context.sharedCalculations=Object.fromEntries([...shared.values()].map(x=>[x.id,x.value]));
 // Keep every original reference number and catalog path. Redundant guide
 // glosses do not replace the selected literal native meaning or passage.
 qr.catalog=qr.catalog.map(e=>{const r={...e};if(r.guide===r.core||r.guide===r.label)delete r.guide;return r});
 copy.researchDeliveryNotation='facts는 같은 원본의 해석용 전달값이다. nativeFinding.values는 프로그램의 실제 평가값이며 sharedCalculation은 context.sharedCalculations의 동일 값이다. 계산 중간표, 해시, 조회 점수, 출처 경로는 서버 원본에 남긴다. 원전 text는 실제 원문이며 다른 명식 사례를 제외한 발췌가 있으면 excerptNotice에 표시한다. 원전 번호, 질문, 성립·반대 조건, 학파, 검증 상태는 그대로이며 실제 해석 선정은 GPT가 수행한다.';
 audit.afterBytes=bytes(copy);
 return {input:copy,audit};
}
function basisFromReview(review){
 if(!review)return null;
 const o=review.original??{},units=[];
 if(o.answerAssessment?.purpose==='answer')units.push(o.answerAssessment);
 if(Array.isArray(o.records))units.push(...o.records.filter(r=>r.purpose!=='reference-only'));
 for(const k of ['established','partial','notEstablished'])if(o[k]?.sourceNumbers?.length)units.push(o[k]);
 const lines=[];
 for(const u of units){
  for(const v of [u.reading,u.support?.condition,u.limits?.condition])if(text(v))lines.push(v.trim());
 }
 for(const v of o.scopeConditions??[])if(text(v.condition))lines.push(v.condition.trim());
 if(text(review.comparison?.finding))lines.push(review.comparison.finding.trim());
 // An actual research decision, not a pre-filled or model-independent conclusion.
 // No new semantic claim is inserted, and the existing source checks still run.
 return unique(lines).join('\n')||null;
}
export function projectResearchSchema(schema,input){
 const reviews=schema?.properties?.questionReviews?.properties,answers=schema?.properties?.answers?.properties;
 if(!reviews||!answers)return {schema,restore:x=>x,removed:[]};
 const s=clone(schema),removed=[];
 for(const [id,a] of Object.entries(s.properties.answers.properties)){
  if(!reviews[id]||!Object.hasOwn(a.properties??{},'basis'))continue;
  delete a.properties.basis;a.required=a.required.filter(k=>k!=='basis');removed.push(id);
 }
 return {schema:s,removed,restore:raw=>{
  if(!removed.length)return raw;
  const out=clone(raw);
  for(const id of removed){
   if(!out.answers?.[id]||!out.questionReviews?.[id])throw Error('MISSING_QUESTION_DECISION:'+id);
   const basis=basisFromReview(out.questionReviews[id]);if(!basis)throw Error('MISSING_RESEARCH_BASIS:'+id);
   out.answers[id].basis=basis;
  }
  return out;
 }};
}
export function projectCreativeInput(input){
 if(!Array.isArray(input.journey))return {input,audit:null};
 const p=clone(input);let replaced=0,sourceContexts=0;
 for(const g of p.journey)for(const a of g.answers??[])for(const m of a.meaningAnchors??[]){
  if(m.translation==='original-untranslated'&&text(m.reading)&&text(m.core)){
   m.core=m.reading;m.translation='resolved-research-reading';replaced++;
  }
  if(Array.isArray(m.sourceContext))m.sourceContext=m.sourceContext.map(s=>{
   if(!Array.isArray(s.sourceReadings))return s;
   sourceContexts++;return omit(s,['sourceReadings']);
  });
 }
 p.creativeResearchDelivery='meaningAnchors의 resolved-research-reading은 이미 결정된 연구 해석이다. 원문 자체를 다시 판단하지 않는다. 각 질문의 독립 해답, 실제 성립 조건, 의미, 사건·결실, 기존 고정 규격을 그대로 사용한다.';
 return {input:p,audit:{beforeBytes:bytes(input),afterBytes:bytes(p),resolvedOriginals:replaced,removedRepeatedSourceContext:sourceContexts}};
}
export function withResearchDelivery(call){
 return async (key,system,input,schema,max,tag,model,effort)=>{
  if(scope(tag)&&input?.questionResearch){
   const projected=semanticResearchInput(input),compact=projectResearchSchema(schema,input),gifts=fixedGiftResults(compact.schema),formation=enforceFormationRecords(gifts.schema,input);
   const prompt=system+'\n[연구 전달 규격] 기존 모든 질문을 실제 비교·선정한다. 이미 original의 reading/support/limits 및 comparison에 기록한 원전 판정과 이유를 답마다 다시 풀어 쓰지 않는다. basis는 프로그램이 그 원래 문장을 그대로 연결한다. 원문 번호, 실제 선택·비교·반대 조건을 명확히 남기되 필요한 결정만 한 번씩 작성한다. 고객용 해답·specifics·customerReason은 각각 그대로 작성한다. 관련된 실제 자료를 비교하고 선택하지 않은 자료의 전문을 재출력하지 않는다. partial은 실제 support와 limits가 둘 다 있는 판정이다. 둘 중 하나가 없는 자료를 partial로 억지 분류하지 않는다. 원래 literal core가 있는 원천의 reading은 프로그램이 동일한 값을 복원한다. F01.openingGift의 livedJoy와 F02.yearTreasure의 reward는 해당 질문 giftDecision.changedLife에 실제 삶의 결실을 한 번만 결정한다. 프로그램이 같은 결정값을 원래 필수 칸에 복원한다.';
   const r=await call(key,prompt,projected.input,formation.schema,max,tag,model,effort);
   if(r.error||!r.parsed)return {...r,input,researchDeliveryAudit:{...projected.audit,derivedBasisQuestions:compact.removed,providerInput:r.input}};
   try{return {...r,input,parsed:compact.restore(gifts.restore(formation.restore(r.parsed))),researchDeliveryAudit:{...projected.audit,derivedBasisQuestions:compact.removed,statusVariants:formation.statusVariants,coreVariants:formation.coreVariants,linkedGiftResults:gifts.links}}}
   catch(e){return {...r,input,error:'RESEARCH_DELIVERY_RESTORE',deliveryError:e.message,researchDeliveryAudit:projected.audit}}
  }
  if(tag==='newyear-free-creative-plan'){
   const p=projectCreativeInput(input);
   const r=await call(key,system+'\n이미 확정된 연구 의미·원래 성립 조건·해답을 바탕으로 창작한다. 원전 재연구나 해석 재선정은 하지 않는다.',p.input,schema,max,tag,model,effort);
   return {...r,input,creativeDeliveryAudit:p.audit};
  }
  return call(key,system,input,schema,max,tag,model,effort);
 };
}

// Direct source cards replace catalog path lookup plus repeated document bodies
// in the model request. The original input remains the validator's authority.
export function directResearchPacket(input){
 const p=projectResearchInput(input);
 if(!p.audit)return p;
 const q=p.input.questionResearch,c=p.input.context;
 const values=new Map(c.facts.map(f=>[f.id,{original:f.text,parsed:json(f.text)??f.text}]));
 const remaining=new Map([...values].map(([id,v])=>[id,clone(v.parsed)])),moved=Symbol('source-card');
 const resolve=(v,path)=>path.reduce((a,k)=>a?.[k],v);
 const cards=q.catalog.map(e=>{
  const raw=resolve(values.get(e.factId)?.parsed,e.path);
  if(raw===undefined)throw Error('SOURCE_PATH_MISSING:'+e.ref);
  const meta=omit(e,['path','guide','passageId','label','meaningGroup']);
  if(e.meaningGroup&&e.meaningGroup!==e.ref)meta.meaningGroup=e.meaningGroup;
  if(e.label&&e.label!==e.sourceTerm&&e.label!==e.core&&!e.sourceTerm)meta.label=e.label;
  // The source value and original reference number occur together, once.
  // Original source paths and full provenance remain in the canonical packet.
  let value=raw;
  if(e.kind==='passage'&&isObj(raw))value=omit(raw,['id','passageId','startLine','endLine','revision','sourceRevision','sourceSha256','textSha256','excerptSha256','sourceUrl','url','topicMatches']);
  return {...meta,value};
 });
 for(const e of q.catalog){
  if(!e.path.length)continue;
  const obj=remaining.get(e.factId);
  if(obj&&typeof obj==='object'){
   const parent=resolve(obj,e.path.slice(0,-1));
   if(parent&&typeof parent==='object'){
    const k=e.path.at(-1);
    if(Array.isArray(parent))parent[k]=moved;else delete parent[k];
   }
  }
 }
 function prune(v){
  if(v===moved)return undefined;
  if(Array.isArray(v))return v.length&&v.every(x=>x===moved)?undefined:v.map(x=>prune(x)??null);
  if(!isObj(v))return v;
  return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,prune(x)]).filter(([,x])=>x!==undefined));
 }
 c.facts=Object.fromEntries([...remaining].map(([id,v])=>[id,prune(v)]));
 const byRef=new Map(cards.map(x=>[x.ref,x]));
 q.symbolContexts=(q.symbolContexts??[]).map(s=>({...s,...(Array.isArray(s.sourceReadings)?{sourceReadings:s.sourceReadings.map(r=>{
  const card=byRef.get(r.sourceRef??r.ref),v=card?.value,t=typeof v==='string'?v:v?.text;
  if(typeof t!=='string'||typeof r.paragraph!=='string')return r;
  const start=t.indexOf(r.paragraph);
  return start<0?r:{...r,paragraph:{sourceRef:card.ref,startUtf16:start,endUtf16:start+r.paragraph.length}};
 })}:{})}));
 q.tasks=Object.fromEntries(Object.entries(q.tasks).map(([id,t])=>[id,JSON.stringify(t.primaryRefs)===JSON.stringify(t.focusRefs)?{...omit(t,['focusRefs']),focusRefsEqualPrimary:true}:t]));
 q.catalog=cards;
 p.input.researchDeliveryNotation+=' 이번 전달에서 context.facts는 사실 ID별 자료 사전이다. questionResearch.catalog 각 행의 number/ref와 value는 원래 해당 원천 값이며 문헌·관측·후보를 직접 읽을 수 있다. facts 사전에서 catalog로 이동한 값은 중복하지 않았다. focusRefsEqualPrimary이면 focusRefs와 primaryRefs는 같다. sourceReadings의 UTF-16 범위는 같은 catalog.value의 원문 내 위치다. referenceOrder와 evidenceIdOrder는 원래 순서다. 원천 선택과 비교는 직접 수행한다.';
 p.audit.directCards=cards.length;p.audit.directPacketBytes=bytes(p.input);
 return p;
}
function enforceFormationRecords(schema,input){
 const catalog=input?.questionResearch?.catalog??[];
 const knownCore=catalog.filter(x=>text(x.core)).map(x=>x.number);
 const coreSet=new Set(knownCore);
 const ids=new Map(catalog.map(x=>[x.number,x]));
 const result=clone(schema);
 let statusVariants=0,coreVariants=0;
 const cond=(shape,required)=>{
  if(!shape?.properties?.refNumbers)return shape;
  const full=clone(shape);full.properties.refNumbers.minItems=1;
  if(required)return full;
  const empty=clone(shape);empty.properties.refNumbers.maxItems=0;empty.properties.condition={type:'string',enum:['']};
  return {anyOf:[empty,full]};
 };
 const transform=node=>{
  if(Array.isArray(node))return node.map(transform);
  if(!isObj(node))return node;
  const p=node.properties;
  if(p?.sourceNumber&&p?.status?.enum&&p?.reading&&p?.support&&p?.limits){
   const possible=(p.sourceNumber.enum??catalog.map(x=>x.number)).filter(n=>ids.has(n));
   const fixed=possible.filter(n=>coreSet.has(n)),rest=possible.filter(n=>!coreSet.has(n));
   const variants=[];
   for(const status of p.status.enum){
    const v=clone(node);v.properties.status={type:'string',enum:[status]};
    v.properties.support=cond(p.support,status==='established'||status==='partial');
    v.properties.limits=cond(p.limits,status==='partial'||status==='not-established');
    statusVariants++;
    if(fixed.length){
     const a=clone(v);a.properties.sourceNumber={...p.sourceNumber,enum:fixed};delete a.properties.reading;a.required=a.required.filter(x=>x!=='reading');variants.push(a);coreVariants++;
    }
    if(rest.length){const a=clone(v);a.properties.sourceNumber={...p.sourceNumber,enum:rest};variants.push(a);}
    if(!possible.length)variants.push(v);
   }
   if(variants.length)return {anyOf:variants};
  }
  return Object.fromEntries(Object.entries(node).map(([k,v])=>[k,transform(v)]));
 };
 const restore=raw=>{
  const x=clone(raw);
  const visit=v=>{
   if(Array.isArray(v)){v.forEach(visit);return}
   if(!isObj(v))return;
   if(Number.isInteger(v.sourceNumber)&&v.purpose!=='reference-only'&&v.status&&!Object.hasOwn(v,'reading')){
    const core=ids.get(v.sourceNumber)?.core;if(!text(core))throw Error('MISSING_LITERAL_CORE:'+v.sourceNumber);v.reading=core;
   }
   Object.values(v).forEach(visit);
  };visit(x);return x;
 };
 const compiled=transform(result);
 return {schema:compiled,restore,statusVariants,coreVariants};
}

// Chart-conditioned retrieval of actual table rows: no guessed interpretation.
// Preserve all matched rows, all their favorable/unfavorable clauses, and all
// narrative passages when the table/observation cannot be matched precisely.
function trimLookupRows(row,chart,annual){
 if(!text(row.text)||!chart?.pillars)return null;
 const h=row.heading??'',lines=row.text.split(/\r?\n/u);
 const ps=[...Object.values(chart.pillars),...annual].filter(x=>typeof x==='string'&&/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/u.test(x));
 if(ps.length<4)return null;
 const stems=new Set(ps.map(x=>x[0])),branches=new Set(ps.map(x=>x[1]));
 const yearDay=new Set([chart.pillars.year?.[1],chart.pillars.day?.[1]].filter(Boolean));
 let wanted=null;
 if(h.endsWith('十干体象全篇'))wanted=stems;
 else if(h.endsWith('十二支体象选要'))wanted=branches;
 else if(h.includes('桃花星查法'))wanted=yearDay;
 if(wanted){
  const table=lines.filter(x=>/^\s*\|/u.test(x));
  if(table.length!==lines.filter(x=>x.trim()).length||table.length<4)return null;
  const data=table.slice(2),key=x=>x.split('|')[1]?.replace(/\*/gu,'').trim();
  if(!data.every(x=>/^[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]$/u.test(key(x)??'')))return null;
  const retained=data.filter(x=>wanted.has(key(x)));
  if(!retained.length||retained.length===data.length)return null;
  return {text:[...table.slice(0,2),...retained].join('\n'),removed:data.length-retained.length,kind:'actual-chart-table-rows'};
 }
 if(h.endsWith('大运周期')&&/^每步大运管十年。\s*[\r\n]+排列示例/u.test(row.text)){
  return {text:'每步大运管十年。',removed:1,kind:'other-chart-calculation-example'};
 }
 return null;
}
export function semanticResearchInput(input){
 const p=projectResearchInput(input);if(!p.audit)return p;
 const c=p.input.context,q=p.input.questionResearch;
 const audit=p.audit;audit.technicalTablesOmitted=0;audit.lookupRowsOmitted=0;audit.lookupExcerpts=[];
 const annual=[];
 for(const f of c.facts.filter(f=>/BAZI-Y\d+$|YEAR-COMPARISON$/u.test(f.id))){
  const v=json(f.text);
  for(const k of ['annualPillar','cyclePillar','pillar','cycle'])if(typeof v?.[k]==='string')annual.push(v[k]);
  for(const k of ['before','after'])for(const a of ['pillar','cycle'])if(typeof v?.[k]?.[a]==='string')annual.push(v[k][a]);
 }
 for(const f of c.facts){
  const v=json(f.text);if(!v||!isObj(v))continue;
  if(/-OM-/u.test(f.id)&&v.nativeFinding?.values){
   const values=v.nativeFinding.values;
   // In these evaluated star lookups the result includes actual matches or
   // an explicit absence. Static lookup tables and repeated observed pillars
   // add no new interpretation; all actual match records and status stay.
   if(v.nativeFinding.topic==='symbolic-stars'&&Array.isArray(values.matches)&&text(values.symbolicStar)){
    for(const k of ['observedPillars','anchors','pairTable','tableRows'])if(Object.hasOwn(values,k)){delete values[k];audit.technicalTablesOmitted++;}
   }
   // The underlying actual result, alternatives, conditions, and school
   // remain; only identical comparison labels used in the implementation
   // are duplicated by the result statement and its actual values.
   const cmp=v.nativeFinding.comparison;
   if(isObj(cmp)&&Object.keys(cmp).every(k=>['methodId','subjectKey','outcomeKey'].includes(k))){
    if(cmp.methodId===v.method){delete cmp.methodId;audit.technicalTablesOmitted++;}
   }
   f.text=JSON.stringify(v);
  }
  if(f.id.endsWith('-BAZI-REFERENCES')&&Array.isArray(v.rows)){
   const chart=c.charts?.find(x=>f.id.startsWith(x.id+'-'));
   v.rows=v.rows.map(row=>{
    const cut=trimLookupRows(row,chart,annual);if(!cut)return row;
    audit.lookupRowsOmitted+=cut.removed;audit.lookupExcerpts.push({factId:f.id,id:row.id,kind:cut.kind,before:row.text.length,after:cut.text.length,removed:cut.removed});
    return {...row,text:cut.text,excerptNotice:'같은 원문 표의 실제 명식/대상 운과 일치하는 행만 제공; 각 행의 긍정·반대 조건은 그대로 유지. 전체 원본은 서버에 보존.'};
   });
   f.text=JSON.stringify(v);
  }
 }
 // Primary/focus routing is preserved. If exactly identical, keep one list.
 q.tasks=Object.fromEntries(Object.entries(q.tasks).map(([id,t])=>[id,eqArray(t.primaryRefs,t.focusRefs)?{...omit(t,['focusRefs']),focusRefsEqualPrimary:true}:t]));
 q.catalog=q.catalog.map(e=>{
  const r={...e};
  if(r.label===r.sourceTerm||r.label===r.core)delete r.label;
  if(r.kind===r.sourceRole)delete r.sourceRole;
  return r;
 });
 p.input.researchDeliveryNotation+=' 실제로 계산된 신살의 matches와 status 및 학파별 판정은 유지한다. 동일 표의 다른 명식용 조회 행과 순수 계산 사례만 제외한다. sourceRole이 생략된 원천은 kind와 같다. focusRefsEqualPrimary이면 focusRefs와 primaryRefs는 정확히 동일하다.';
 const used=new Set();const walk=x=>{if(!x||typeof x!=='object')return;if(typeof x.sharedCalculation==='string')used.add(x.sharedCalculation);Object.values(x).forEach(walk)};for(const f of c.facts)walk(json(f.text));if(c.sharedCalculations)c.sharedCalculations=Object.fromEntries(Object.entries(c.sharedCalculations).filter(([id])=>used.has(id)));
 audit.semanticBytes=bytes(p.input);return p;
}
function eqArray(a,b){return Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(a)===JSON.stringify(b);}
function fixedGiftResults(schema){
 const fields={'F01.openingGift':'livedJoy','F02.yearTreasure':'reward'};
 const s=clone(schema),links=[];
 for(const [id,field] of Object.entries(fields)){
  const q=s.properties?.questionReviews?.properties?.[id],a=s.properties?.answers?.properties?.[id]?.properties?.specifics;
  if(!q?.properties?.giftDecision?.properties?.changedLife||!a?.properties?.[field])continue;
  delete a.properties[field];a.required=a.required.filter(k=>k!==field);links.push({id,field});
 }
 return {schema:s,links,restore:raw=>{
  const out=clone(raw);
  for(const {id,field} of links){
   const v=out.questionReviews?.[id]?.giftDecision?.changedLife;
   if(!text(v)||!out.answers?.[id]?.specifics)throw Error('MISSING_GIFT_RESULT:'+id);
   out.answers[id].specifics[field]=v;
  }return out;
 }};
}

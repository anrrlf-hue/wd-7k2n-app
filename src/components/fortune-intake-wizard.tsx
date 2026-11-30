"use client";

import {useEffect, useMemo, useRef, useState} from "react";
import {ArrowLeft, ArrowRight, Check, ChevronLeft, Clock3, MessageCircle, ShieldCheck, Sparkles} from "lucide-react";
import styles from "./fortune-intake-wizard.module.css";

type Key = "name"|"gender"|"birth"|"calendar"|"hour"|"issue"|"partnerChoice"|"partnerName"|"partnerBirth"|"partnerGender"|"partnerCalendar"|"year"|"partnerHour"|"leftPalm"|"rightPalm"|"tarotQuestion"|"tarotCard";
type Draft = Record<Exclude<Key,"tarotCard">,string> & {tarotCard:number|null};
type Step={key:Key;question:string;hint?:string;kind:"text"|"date"|"options"|"time"|"file"|"card"|"year"|"issue";options?:string[];optional?:boolean;placeholder?:string};
export type IntakeResult = Draft & {tarotDraw?:{drawId:string;cards:{id:number;reversed:boolean;position:string}[];signature:string}};
type Props={id:string;name:string;onComplete:(result:IntakeResult)=>void;onCancel:()=>void};
type TarotDraw=NonNullable<IntakeResult["tarotDraw"]>;
const initial:Draft={name:"",gender:"",birth:"",calendar:"양력",hour:"",issue:"",partnerChoice:"",partnerName:"",partnerBirth:"",partnerGender:"모름",partnerCalendar:"양력",year:"2027",partnerHour:"",leftPalm:"",rightPalm:"",tarotQuestion:"",tarotCard:null};
const pairProducts=new Set(["compatibility","spouse","friend","partner","coworker","family"]);
const timeOptions=["태어난 시간 모름","자시 23~01시","축시 01~03시","인시 03~05시","묘시 05~07시","진시 07~09시","사시 09~11시","오시 11~13시","미시 13~15시","신시 15~17시","유시 17~19시","술시 19~21시","해시 21~23시"];
const choice=(key:Key,question:string,options:string[],hint?:string):Step=>({key,question,options,hint,kind:"options"});
function stepsFor(id:string,name:string,form:Draft):Step[]{
  if(id==="tarot")return [
    {key:"tarotQuestion",question:"오늘 어떤 이야기가 가장 궁금하세요?",kind:"text",placeholder:"예: 새로운 일을 시작해도 괜찮을까요?"},
    {key:"tarotCard",question:"마음이 끌리는 카드를 한 장 골라주세요.",kind:"card",hint:"카드를 고르면 선택하신 질문을 바탕으로 이어집니다."}
  ];
  const steps:Step[]=[
    {key:"name",question:"어서 오세요. 어떻게 불러드리면 될까요?",hint:"본명이 아니어도 괜찮습니다. 편한 이름이나 별명을 알려주세요.",kind:"text",placeholder:"불리고 싶은 이름"},
    choice("gender","성별을 알려주시겠어요?",["여성","남성"]),
    {key:"birth",question:"태어나신 날은 언제인가요?",kind:"date",hint:"생년월일을 정확하게 선택해 주세요."},
    choice("calendar","방금 알려주신 생일은 어떤 달력인가요?",["양력","음력","음력 윤달"]),
    {key:"hour",question:"태어나신 시간도 알고 계세요?",kind:"time",hint:"시간을 모르시면 ‘태어난 시간 모름’을 선택하시면 됩니다."}
  ];
  if(id==="year")steps.push({key:"year",question:"어느 해의 운세가 궁금하신가요?",kind:"year"});
  if(id==="love"){
    steps.push({key:"issue",question:"요즘 어떤 인연 이야기가 마음에 남아 있나요?",kind:"issue",optional:true,placeholder:"새로운 인연, 마음에 둔 사람, 관계의 방향 등"});
    steps.push(choice("partnerChoice","지금 마음에 두고 계신 분이 있나요?",["있어요","없어요","건너뛰기"],"상대방 정보는 선택 사항입니다. 혼자 보는 연애운도 가능합니다."));
    if(form.partnerChoice==="있어요"){
      steps.push({key:"partnerName",question:"그분을 뭐라고 부르면 될까요?",kind:"text",optional:true,placeholder:"상대방 별명 (선택)"});
      steps.push({key:"partnerBirth",question:"그분의 생일을 알고 계신가요?",kind:"date",optional:true,hint:"모르시면 건너뛰셔도 됩니다."});
      if(form.partnerBirth){steps.push(choice("partnerGender","그분의 성별은 어떻게 되나요?",["여성","남성","모름"]));steps.push(choice("partnerCalendar","그분의 생일은 양력인가요?",["양력","음력","음력 윤달"]));steps.push({key:"partnerHour",question:"그분의 태어난 시간도 아시나요?",kind:"time",optional:true});}
    }
  }else if(id==="reunion"||id==="wealth"||id==="job"||id==="business"||id==="marriage"||id==="life"){
    const prompts:Record<string,string>={life:"특히 더 자세히 알고 싶은 이야기가 있으신가요?",reunion:"지금 가장 고민되는 관계의 장면은 무엇인가요?",wealth:"재물에 관해 무엇이 가장 궁금하신가요?",job:"직업이나 이직에 관해 어떤 점이 궁금하신가요?",business:"사업에서 어떤 선택이 가장 궁금하신가요?",marriage:"결혼이나 함께 사는 삶에서 무엇이 궁금하신가요?"};
    steps.push({key:"issue",question:prompts[id],kind:"issue",optional:true,placeholder:"궁금한 점을 자유롭게 적어주세요."});
  }
  if(pairProducts.has(id)){
    steps.push({key:"partnerName",question:"함께 궁합을 볼 상대를 뭐라고 부르면 될까요?",kind:"text",optional:true,placeholder:"상대방 이름 또는 별명"});
    steps.push({key:"partnerBirth",question:"그분은 언제 태어나셨나요?",kind:"date"});
    steps.push(choice("partnerGender","그분의 성별은 어떻게 되나요?",["여성","남성","모름"]));
    steps.push(choice("partnerCalendar","그분의 생일은 양력인가요?",["양력","음력","음력 윤달"]));
    steps.push({key:"partnerHour",question:"그분의 태어난 시간도 아시나요?",kind:"time",optional:true});
  }
  if(id==="palm"||id==="fusion"){
    steps.push({key:"leftPalm",question:"왼손 손바닥 사진을 선택해 주세요.",kind:"file",optional:true,hint:"현재 사진 판독은 검증 중이며, 이 화면에서 서버에 전송하지 않습니다."});
    steps.push({key:"rightPalm",question:"오른손 손바닥 사진을 선택해 주세요.",kind:"file",optional:true,hint:"아직 손금 풀이를 완료했다고 표시하지 않습니다."});
  }
  return steps;
}
const labelOf=(step:Step,form:Draft)=>{
  if(step.key==="tarotCard")return form.tarotCard===null?"선택하지 않음":`${form.tarotCard+1}번 카드`;
  const value=form[step.key];if(!value)return "건너뛰었어요";
  if(step.key==="hour"||step.key==="partnerHour")return value;
  return value;
};
function frameAt(i:number,length:number,kind:"file"|"card"|"text"|"options"|"date"|"time"|"year"|"issue"){
  if(i===0)return 0; if(i>=length-1)return 4; if(kind==="options"||kind==="time")return 2; if(i%3===0)return 3;return 1;
}
const sprite=(frame:number,person:"guide"|"master")=>({backgroundPosition:`${frame*25}% ${person==="guide"?"0%":"100%"}`});

export default function FortuneIntakeWizard({id,name,onComplete,onCancel}:Props){
  const [form,setForm]=useState<Draft>(initial);
  const [index,setIndex]=useState(0);
  const [draw,setDraw]=useState<TarotDraw|null>(null);
  const [drawError,setDrawError]=useState("");
  const [sending,setSending]=useState(false);
  const chatRef=useRef<HTMLDivElement|null>(null);
  const steps=useMemo(()=>stepsFor(id,name,form),[id,name,form.partnerChoice,form.partnerBirth]);
  const active=steps[Math.min(index,steps.length-1)];
  const current=active.key==="tarotCard"?form.tarotCard:form[active.key];
  const ready=active.key==="tarotCard"?form.tarotCard!==null&&!!draw:active.optional||Boolean(String(current??"").trim());
  const fraction=(Math.min(index+1,steps.length)/steps.length)*100;
  useEffect(()=>{setIndex(0);setForm({...initial,...id==="tarot"?{tarotQuestion:sessionStorage.getItem("undon-optional-tarot-question")??""}:{}});if(id==="tarot")sessionStorage.removeItem("undon-optional-tarot-question");setDraw(null);setDrawError("");setSending(false);},[id]);
  useEffect(()=>{if(id!=="tarot")return;let alive=true;const load=async()=>{try{const res=await fetch("/api/shop/tarot",{method:"POST",headers:{"content-type":"application/json"}});const x=await res.json();if(!res.ok||!x?.drawId||!Array.isArray(x?.cards)||x.cards.length!==3||!x?.signature)throw Error("TAROT_UNAVAILABLE");if(alive){setDraw({drawId:x.drawId,cards:x.cards,signature:x.signature});setDrawError("");}}catch{if(alive)setDrawError("카드 준비에 실패했습니다. 새로 시작해 주세요.");}};void load();return()=>{alive=false;};},[id]);
  useEffect(()=>{if(chatRef.current)chatRef.current.scrollTop=chatRef.current.scrollHeight;},[index]);
  const set=(key:Key,value:string|number|null)=>setForm(before=>({...before,[key]:value}));
  const back=()=>{if(index>0){setSending(false);setIndex(i=>Math.max(0,i-1));}else onCancel();};
  const next=()=>{if(!ready||sending)return;if(index>=steps.length-1){setSending(true);const draft=form;const tarotDraw=draw??undefined;onComplete({...draft,tarotDraw});return;}setIndex(i=>i+1);};
  const history=steps.slice(0,index);
  const frame=frameAt(index,steps.length,active.kind);
  const shownName=form.name?.trim()||"손님";
  const today=new Date().toISOString().slice(0,10);
  return <main className={styles.scene} aria-label={`${name} 인적사항 대화형 입력`}>
    <header className={styles.toolbar}>
      <button type="button" className={styles.return} onClick={back}><ArrowLeft size={18}/>{index===0?"상품으로":"이전 질문"}</button>
      <div className={styles.stepTitle}><strong>{name}</strong><span>{index+1} / {steps.length}</span></div>
      <span className={styles.progressTrack} aria-label={`진행도 ${Math.round(fraction)}%`}><span style={{width:`${fraction}%`}}/></span>
    </header>
    <section className={styles.stage}>
      <div className={styles.visual} aria-hidden="true">
        <div key={`${id}-${frame}`} className={styles.character} style={sprite(frame,"guide")}/>
        <div className={styles.visualFade}/>
      </div>
      <div className={styles.welcome}><span><Sparkles size={14}/> 운·돈 안내인</span><p>어서 오세요. 이야기를 나누며 {name}에 필요한 내용을 준비해 드릴게요.</p></div>
      <section className={styles.conversation}>
        <div className={styles.chatLog} ref={chatRef} role="log" aria-label="진행한 대화">
          {history.map((s,i)=><div key={`${s.key}-${i}`} className={styles.turn}>
            <p className={styles.guideBubble}>{s.question}</p>
            <p className={styles.userBubble}>{labelOf(s,form)}</p>
          </div>)}
          <div className={styles.question} key={active.key}>
            <span className={styles.guideMark}><MessageCircle size={15}/> 운·돈 안내인</span>
            <h1>{active.question.replace("어서 오세요. ",index>0?`${shownName}님, `:"어서 오세요. ")}</h1>
            {active.hint&&<p>{active.hint}</p>}
          </div>
        </div>
        <div className={styles.answer} key={active.key}>
          {active.kind==="text"&&<input aria-label={active.question} value={String(current??"")} placeholder={active.placeholder} autoComplete="off" maxLength={active.key==="tarotQuestion"?2000:80} onChange={e=>set(active.key,e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();next();}}}/>}
          {active.kind==="date"&&<input aria-label={active.question} type="date" min="1900-01-01" max={today} value={String(current??"")} onChange={e=>set(active.key,e.target.value)} />}
          {active.kind==="options"&&<div className={styles.options}>{active.options?.map(value=><button type="button" aria-pressed={current===value} className={current===value?styles.selected:""} key={value} onClick={()=>set(active.key,value)}>{current===value&&<Check size={16}/>} {value}</button>)}</div>}
          {active.kind==="time"&&<><p className={styles.fieldLabel}><Clock3 size={15}/> 12시진 기준으로 선택해 주세요.</p><div className={styles.times}>{timeOptions.map(value=><button type="button" aria-pressed={current===value} className={current===value?styles.selected:""} key={value} onClick={()=>set(active.key,value)}>{value}</button>)}</div></>}
          {active.kind==="issue"&&<><textarea aria-label={active.question} value={String(current??"")} maxLength={2000} placeholder={active.placeholder} rows={3} onChange={e=>set(active.key,e.target.value)}/><button type="button" className={styles.general} onClick={()=>set(active.key,"전반적인 사주를 읽어주세요")}>전반적인 사주를 읽어주세요</button></>}
          {active.kind==="year"&&<div className={styles.options}>{["2027","2028","2029","2030","2031"].map(y=><button key={y} type="button" aria-pressed={current===y} className={current===y?styles.selected:""} onClick={()=>set("year",y)}>{y}년</button>)}</div>}
          {active.kind==="card"&&<div className={styles.options}>{[0,1,2].map(n=><button key={n} type="button" aria-label={`${n+1}번 카드 선택`} aria-pressed={form.tarotCard===n} disabled={!draw} className={form.tarotCard===n?styles.selected:""} onClick={()=>set("tarotCard",n)}><span className={styles.cardSymbol}>✦</span>{n+1}번 카드</button>)}{drawError&&<p role="alert" className={styles.error}>{drawError}</p>}</div>}
          {active.kind==="file"&&<label className={styles.file}>{current?`선택됨: ${current}`:"손바닥 사진 선택 (현재 화면 확인만 가능)"}<input type="file" accept="image/*" onChange={e=>set(active.key,e.target.files?.[0]?.name??"")}/><small>현재 서버 업로드와 실제 손금 판독은 제공하지 않습니다.</small></label>}
        </div>
        <footer className={styles.actions}>
          <button type="button" className={styles.previous} onClick={back}><ChevronLeft size={18}/> 이전</button>
          <button type="button" className={styles.next} disabled={!ready||sending} onClick={next}>{index===steps.length-1?"풀이 화면으로 이동":!current&&active.optional?"건너뛰고 다음":"답변하고 다음"}<ArrowRight size={18}/></button>
        </footer>
      </section>
    </section>
    <p className={styles.privacy}><ShieldCheck size={14}/> 입력한 내용은 선택하신 상품의 풀이 요청에 사용됩니다. 이 화면 자체에서는 별도 AI 호출을 하지 않습니다.</p>
  </main>;
}

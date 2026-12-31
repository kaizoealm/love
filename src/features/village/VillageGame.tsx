"use client";

import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase";
import { LETTER_CONFIG } from "./config";
import { MAIN_SVG } from "./art/MainSvg";
import { RED_SVG } from "./art/RedSvg";
import { PURPLE_SVG } from "./art/PurpleSvg";
import { OBSERVATORY_SVG } from "./art/ObservatorySvg";
import { LETTER_SVG } from "./art/LetterSvg";

type Progress={red:boolean;purple:boolean;observatory:boolean;tree:boolean};
type Screen="map"|"red"|"purple"|"observatory"|"letter";
type Envelope={id:string;author:string;created_at:string;members?:{name:string}|{name:string}[]};
const KEY="winter-village-progress-v1";
const TARGET=Date.parse("2027-01-01T00:00:00+08:00");
const pad=(v:number)=>String(v).padStart(2,"0");

function loadProgress():Progress { try { return {red:false,purple:false,observatory:false,tree:false,...JSON.parse(localStorage.getItem(KEY)||"{}")}; } catch { return {red:false,purple:false,observatory:false,tree:false}; } }
function Svg({html,values={}}:{html:string;values?:Record<string,string|number>}) { let out=html.replace(/\{\{\s*([\w]+)\s*\}\}/g,(_,k)=>String(values[k]??0)); return <div className="exact-svg" dangerouslySetInnerHTML={{__html:out}}/>; }

export default function VillageGame(){
  const [progress,setProgress]=useState<Progress>({red:false,purple:false,observatory:false,tree:false});
  const [screen,setScreen]=useState<Screen>("map");
  const [now,setNow]=useState(Date.now());
  const [say,setSay]=useState("");
  const [pokes,setPokes]=useState(0);
  const [envelopes,setEnvelopes]=useState<Envelope[]>([]);
  const [sessionUser,setSessionUser]=useState<string|null>(null);

  useEffect(()=>{setProgress(loadProgress())},[]);
  useEffect(()=>localStorage.setItem(KEY,JSON.stringify(progress)),[progress]);
  useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);

  useEffect(()=>{
    if(!supabase)return;
    supabase.auth.getSession().then(({data})=>setSessionUser(data.session?.user.id||null));
    const {data:sub}=supabase.auth.onAuthStateChange((_e,session)=>setSessionUser(session?.user.id||null));
    return()=>sub.subscription.unsubscribe();
  },[]);

  useEffect(()=>{ if(!supabase||!sessionUser)return; const load=async()=>{const {data}=await supabase.from("envelopes").select("id,author,created_at,members(name)").order("created_at",{ascending:false});if(data)setEnvelopes(data as Envelope[])}; load(); const channel=supabase.channel("envelope-inserts").on("postgres_changes",{event:"INSERT",schema:"public",table:"envelopes"},load).subscribe(); const reconnect=()=>{if(document.visibilityState==='visible')load()}; document.addEventListener("visibilitychange",reconnect); window.addEventListener("online",load); return()=>{supabase.removeChannel(channel);document.removeEventListener("visibilitychange",reconnect);window.removeEventListener("online",load)} },[sessionUser]);

  const left=Math.max(0,Math.floor((TARGET-now)/1000));
  const open=left===0;
  const n=!progress.red?0:!progress.purple?1:!progress.observatory?2:!progress.tree?3:4;
  const spots=[[115,518],[325,386],[196,375],[298,530]];
  const s=spots[Math.min(n,3)];
  const manX=[62,200,140,185,205][n];
  const tip=[[115,562],[322,424],[196,410],[292,612],[292,634]][n];
  const trail=`M${manX} 586Q${(manX+tip[0])/2+40} ${(586+tip[1])/2-30} ${tip[0]} ${tip[1]}`;
  const lines=["Хөөе! Би даарч үхлээ. Улаан байшинд орж гал асаагаад өгөөч.","Дулаахан боллоо! Одоо нил ягаан байшинд ор. Муурнаас нь болгоомжил.","Оддын цамхаг руу явъя. Тэнд чамд зориулсан нууц бий.","Гурван зүрх цугларлаа! Одоо гацуураа асаа.","Гоё байгаа биз? Захианууд 00:00 цагт л нээгдэнэ шүү."];
  const talk=(text:string)=>{setSay(text);window.setTimeout(()=>setSay(""),4000)};

  if(screen==="red")return <RedRoom onBack={()=>setScreen("map")} onDone={()=>setProgress(p=>({...p,red:true}))}/>
  if(screen==="purple")return <PurpleRoom onBack={()=>setScreen("map")} onDone={()=>setProgress(p=>({...p,purple:true}))}/>
  if(screen==="observatory")return <ObservatoryRoom onBack={()=>setScreen("map")} onDone={()=>setProgress(p=>({...p,observatory:true}))}/>
  if(screen==="letter")return <LetterScreen onBack={()=>setScreen("map")} envelopes={envelopes} sessionUser={sessionUser} open={open} onSend={async(body)=>{if(!supabase)return false;const {error}=await supabase.rpc("leave_letter",{p_body:body});return !error}} />

  return <main className="village-screen">
    <Svg html={MAIN_SVG} values={{aurora:.14+n*.12, hill:progress.observatory?1:0,right:progress.purple?1:0,tree:progress.tree?1:0,finale:open?1:0,envShow:envelopes.length&&!open?0:envelopes.length?1:0,manX:`${manX}px`,pokeX:`${manX-37}px`,trail,count:envelopes.length,ringX:`${s[0]-22}px`,ringY:`${s[1]-22}px`,tailX:`${manX-25}px`}}/>
    <div className="ornament-clock" aria-label={`${pad(Math.floor(left/3600))}:${pad(Math.floor(left/60)%60)}`}>
      {[open?"00":pad(Math.floor(left/3600)),open?"00":pad(Math.floor(left/60)%60),open?"00":pad(left%60)].map((v,i)=><div className="ornament" style={{animationDelay:`${i*.25}s`}} key={i}>{v}</div>) }
    </div>
    {n<4&&<div className="guide-ring" style={{left:s[0]-22,top:s[1]-22}}/>}
    <button className="map-hotspot red" aria-label="Улаан байшин" onClick={()=>setScreen("red")}/>
    <button className="map-hotspot purple" aria-label="Нил ягаан байшин" onClick={()=>progress.red?setScreen("purple"):talk("Эхлээд улаан байшин. Би хөлдөж байна!")}/>
    <button className="map-hotspot observatory" aria-label="Оддын цамхаг" onClick={()=>progress.purple?setScreen("observatory"):talk("Цамхаг түгжээтэй. Муур түлхүүрийг нь суучихсан.")}/>
    <button className="map-hotspot tree" aria-label="Гацуур" onClick={()=>progress.observatory?setProgress(p=>({...p,tree:true})):talk("Гурван зүрх цуглуулаагүй байж гацуур асаах гэв үү?")}/>
    {envelopes.length>0&&<button className="map-hotspot mail" aria-label="Захианууд" onClick={()=>setScreen("letter")}/>} 
    <button className="map-hotspot snowman" aria-label="Цасан хүн" style={{left:manX-37,top:584}} onClick={()=>{const x=["Намайг битгий тэмт, хайлчихна!","Чи намайг харах гэсэн юм уу, захиа харах гэсэн юм уу?","Лууван бол миний хамар. Идэж болохгүй.","Нууцаар хэлье: захиа бичсэн хүн их догдолж байгаа."][pokes%4];setPokes(pokes+1);talk(x)}}/>
    <div className="speech"><span>{say||lines[n]}</span></div>
    <div className="heart-bar">{[progress.red,progress.purple,progress.observatory].map((v,i)=><div key={i} style={{color:v?"#ff6f86":"rgba(255,255,255,.14)"}}>♥</div>)}<button className="write-button" aria-label="Захиа бичих" onClick={()=>setScreen("letter")}>✎</button></div>
  </main>
}

function BackButton({onBack}:{onBack:()=>void}){return <button className="back-button" onClick={onBack} aria-label="Буцах">←</button>}

function RedRoom({onBack,onDone}:{onBack:()=>void;onDone:()=>void}){const [logs,setLogs]=useState(0),[tries,setTries]=useState(0),[got,setGot]=useState(false),[reading,setReading]=useState(false),[early,setEarly]=useState(false);const fire=tries>=2;let line="Брр… Сагснаас гурван мод авч зууханд хий.";if(early)line="Модгүй зуухыг яаж асаах гэсэн юм бэ?";if(logs>0&&logs<3)line=`Дахиад ${3-logs} мод. Залхуурахгүй шүү.`;if(logs===3)line="Сайн байна! Одоо шүдэнзээ ав.";if(tries===1)line="Пүф! Унтарчихлаа. Би үлээгээгүй шүү дээ… магадгүй.";if(fire)line="Ямар дулаахан юм бэ. Оймсон дотор нэг юм гялалзаад байна.";if(got)line="Эхний зүрх чинийх. Ширээн дээр нэг захиа дутуу үлджээ… уншаад үз.";const at=logs<3?[332,556]:!fire?[251,276]:!got?[141,304]:[186,622];return <main className="village-screen red-room"><Svg html={RED_SVG} values={{log1:logs>=1?1:0,log2:logs>=2?1:0,log3:logs>=3?1:0,fire:fire?1:0,puff:tries===1?.7:0,heart:fire&&!got?1:0,reading:reading?1:0,gx:`${at[0]-22}px`,gy:`${at[1]-22}px`,guide:reading?0:1}}/><BackButton onBack={onBack}/><h1 className="room-title">Улаан байшин</h1><button className="red-wood" aria-label="Түлээний сагс" onClick={()=>{setLogs(Math.min(logs+1,3));setEarly(false)}}/><button className="red-match" aria-label="Шүдэнз" onClick={()=>logs<3?setEarly(true):setTries(tries+1)}/><button className="red-read" aria-label="Ширээн дээрх захиа" onClick={()=>setReading(true)}/>{reading&&<div className="note-card"><h2>Сэтгэлийн үг</h2><p>{LETTER_CONFIG.deskNote}</p><p>…үзэг минь унчихлаа. Үргэлжлэл нь гацуурын доор, 00:00 цагт.</p><button onClick={()=>setReading(false)}>Хаах</button></div>}{fire&&!got&&<button className="red-heart" aria-label="Зүрхийг авах" onClick={()=>{setGot(true);onDone()}}/>}<div className="room-dialog">{line}</div></main>}

function PurpleRoom({onBack,onDone}:{onBack:()=>void;onDone:()=>void}){const [dodge,setDodge]=useState(0),[fridge,setFridge]=useState(0),[fed,setFed]=useState(false),[lit,setLit]=useState(false),[got,setGot]=useState(false),[meow,setMeow]=useState(false),[reading,setReading]=useState(false);const spots=[[216,300],[180,420],[304,290],[196,330]],spot=spots[dodge%4];let line="Унтраалга ханан дээр байна. Амархан даа.";if(dodge===1)line="Өө, унтраалга зугтчихлаа!";if(dodge===2)line="Дахиад л! Энэ байшин ааштай юм байна.";if(dodge>=3)line="Муур л үүнийг удирдаад байна. Өлсөж байгаа бололтой.";if(meow)line="Мяу. (Орчуулга: гар хоосон ирээ юу?)";if(fridge===1)line="Хөргөгчинд ганц оймс байна. Хэн хийсэн юм бэ?";if(fridge===2)line="Оймсны ард загас байжээ! Муурт өг.";if(fed)line="Муур уучиллаа. Одоо унтраалгаа дар.";if(lit)line="Гэрэл аслаа! Чийдэн дээрх зүрхийг ав.";if(got)line="Хоёр дахь зүрх чинийх. Хөргөгч дээрх дүнг харсан уу?";return <main className="village-screen purple-room"><Svg html={PURPLE_SVG} values={{lit:lit?1:0,closed:fridge&&!fed?0:1,open:fridge&&!fed?1:0,sock:fridge===1?1:0,fishIn:fridge===2&&!fed?1:0,awake:fed?0:1,happy:fed?1:0,showHeart:lit&&!got?1:0,sx:`${spot[0]}px`,sy:`${spot[1]}px`,knob:lit?"#e9b95c":"#6a5a80",cardOn:(!fridge||fed)?1:0,reading:reading?1:0,guide:reading?0:1,gx:"58px",gy:"350px"}}/><BackButton onBack={onBack}/><h1 className="room-title">Нил ягаан байшин</h1><button className="purple-fridge" aria-label="Хөргөгч" onClick={()=>setFridge(Math.min(fridge+1,2))}/><button className="purple-cat" aria-label="Муур" onClick={()=>fridge===2?setFed(true):setMeow(true)}/><button className="purple-switch" aria-label="Гэрлийн унтраалга" style={{left:spot[0],top:spot[1],background:lit?"#f0c66a":"#fff1de"}} onClick={()=>fed?setLit(true):setDodge(Math.min(dodge+1,3))}/><button className="grade-card" aria-label="Дүнгийн хуудас" onClick={()=>setReading(true)}/>{reading&&<div className="grade-card-modal"><h2>Дүнгийн хуудас</h2>{[...LETTER_CONFIG.grades,{name:"Хөөрхөн байдал",mark:"A+"},{name:"Намайг санах",mark:"A+"},{name:"Мессежид хариулах хурд",mark:"D"}].map((g,i)=><div className="grade-row" key={i}><span>{g.name}</span><b>{g.mark}</b></div>)}<p>Багшийн тэмдэглэл: хэт хөөрхөн тул анхаарал сарниулж байна.</p><button onClick={()=>setReading(false)}>Хаах</button></div>}{lit&&!got&&<button className="purple-heart" aria-label="Зүрхийг авах" onClick={()=>{setGot(true);onDone()}}>♥</button>}<div className="room-dialog">{line}</div></main>}

function ObservatoryRoom({onBack,onDone}:{onBack:()=>void;onDone:()=>void}){const [z,setZ]=useState(0),[cat,setCat]=useState(false),[catSeen,setCatSeen]=useState(false),[got,setGot]=useState(false);const setZoom=(next:number)=>{if(cat)return;const nz=Math.max(0,Math.min(4,next));if(!catSeen&&nz>=1.5){setZ(1.5);setCat(true);setCatSeen(true);return}setZ(nz)};const K=6,C=[195,330],P=[[272,235],[232,372],[195,352],[195,372]],n=Math.min(Math.floor(z),3),t=z-n;let a=1,bx=0,by=0;for(let i=0;i<n;i++){a*=K;bx=K*(bx-(P[i][0]-C[0]/K));by=K*(by-(P[i][1]-C[1]/K))}const s=Math.pow(K,t),q=[(K*P[n][0]-C[0])/(K-1),(K*P[n][1]-C[1])/(K-1)],cam=`matrix(${s*a} 0 0 ${s*a} ${s*bx+q[0]*(1-s)} ${s*by+q[1]*(1-s)})`;const lines=["Дурангаар хараад ойртуулаарай. Сар руу!","Саран дээр нэг жижигхэн гэрэл анивчиж байна…","Сарны байшин! Цонхоор нь шагайя.","Ширээн дээр цасан бөмбөлөг байна. Дотор нь юу бол?","Оллоо. Энэ бол чи бид хоёр."];const line=cat?"Муур дурангийн өмнө суучихлаа! Дараад хөө.":got?"Гурав дахь зүрх чинийх. Одоо гацуур руу!":lines[Math.floor(z+.05)];let pinch=useRef<number|null>(null);const wheel=(e:React.WheelEvent)=>setZoom(z-e.deltaY/500);const pinchMove=(e:React.TouchEvent)=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(pinch.current!==null)setZoom(z+(d-pinch.current)/140);pinch.current=d}else pinch.current=null};return <main className="village-screen observatory-room" onTouchMove={pinchMove} onTouchEnd={()=>pinch.current=null}><div onWheel={wheel}><Svg html={OBSERVATORY_SVG} values={{cam,catOn:cat?1:0,slider:Math.round(z*100),showHeart:z>3.95&&!got?1:0,line}}/></div><BackButton onBack={onBack}/><h1 className="room-title">Оддын цамхаг</h1>{cat&&<button className="cat-shoo" aria-label="Муурыг хөөх" onClick={()=>setCat(false)}><svg viewBox="0 0 260 260" aria-hidden="true"><path d="M20 260q-10-180 40-240l30 58q40-14 80 0l30-58q50 60 40 240z" fill="#2a2036"/><g fill="#c8f07a"><ellipse cx="95" cy="130" rx="19" ry="24"/><ellipse cx="165" cy="130" rx="19" ry="24"/></g><path d="M95 112v36M165 112v36" stroke="#14142c" strokeWidth="7" strokeLinecap="round"/><path d="M121 168h18l-9 11z" fill="#f2a7b8"/></svg></button>}<div className="zoom-controls"><button aria-label="Холдуулах" onClick={()=>setZoom(Math.max(0,Math.ceil(z-.01)-1))}>−</button><input type="range" min="0" max="400" value={Math.round(z*100)} onChange={e=>setZoom(Number(e.target.value)/100)} aria-label="Zoom"/><button aria-label="Ойртуулах" onClick={()=>setZoom(Math.min(4,Math.floor(z+.01)+1))}>+</button></div>{z>3.95&&!got&&<button className="observatory-heart" onClick={()=>{setGot(true);onDone()}}>♥ Зүрхийг ав</button>}<div className="room-dialog">{line}</div></main>}

function LetterScreen({onBack,envelopes,sessionUser,open,onSend}:{onBack:()=>void;envelopes:Envelope[];sessionUser:string|null;open:boolean;onSend:(body:string)=>Promise<boolean>}){const [view,setView]=useState<"list"|"login"|"write"|"read">(sessionUser?"list":"login"),[draft,setDraft]=useState(""),[selected,setSelected]=useState<Envelope|null>(null),[body,setBody]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState("");useEffect(()=>{if(sessionUser)setView("list")},[sessionUser]);const stamp=(at:string)=>new Intl.DateTimeFormat("mn-MN",{timeZone:"Asia/Ulaanbaatar",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(at));const read=async(e:Envelope)=>{if(e.author!==sessionUser&&!open)return;const {data}=await supabase?.from("letter_bodies").select("body").eq("envelope_id",e.id).maybeSingle();setBody(data?.body||"");setSelected(e);setView("read")};const login=async()=>{if(!supabase)return;await supabase.auth.signInWithPassword({email,password})};const post=async()=>{if(!draft.trim())return;if(await onSend(draft.trim())){setDraft("");setView("list")}};return <main className="village-screen letter-screen"><Svg html={LETTER_SVG}/><BackButton onBack={onBack}/>{view=== "login"&&<div className="login-card"><h1>Гацуурын захиа</h1><input placeholder="Имэйл" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" placeholder="Нууц үг" value={password} onChange={e=>setPassword(e.target.value)}/><button onClick={login}>Нэвтрэх</button></div>}{view=== "list"&&<div className="letter-list"><div className="letter-heading">Гацуурын захианууд</div>{envelopes.length===0&&<p className="empty-letter">Гацуурын доор одоогоор хоосон байна.</p>}<div className="envelope-items">{envelopes.map(e=>{const member=Array.isArray(e.members)?e.members[0]:e.members;const can=e.author===sessionUser||open;return <button className="envelope-row" key={e.id} onClick={()=>read(e)}><span className="letter-heart">♥</span><span className="letter-meta"><b>{member?.name||"Гишүүн"}</b><small>{stamp(e.created_at)}</small></span><span>{can?"Унших":"00:00 хүртэл битүү"}</span></button>})}</div><button className="compose-button" onClick={()=>setView("write")}>Захиа үлдээх</button></div>}{view=== "write"&&<div className="write-card"><textarea value={draft} maxLength={4000} onChange={e=>setDraft(e.target.value)} placeholder="Энд бичээрэй…"/><button onClick={post}>Гацуурын доор үлдээх</button><button className="cancel" onClick={()=>setView("list")}>Болих</button></div>}{view=== "read"&&selected&&<div className="read-card"><h2>{Array.isArray(selected.members)?selected.members[0]?.name:selected.members?.name||"Гишүүн"}</h2><p>{body}</p><button onClick={()=>setView("list")}>Хаах</button></div>}</main>}

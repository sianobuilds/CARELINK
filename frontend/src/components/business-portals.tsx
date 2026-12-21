"use client";

import { useEffect, useState } from "react";
import {
  Users, Heart, CalendarDays, BriefcaseBusiness,
  CreditCard, ArrowRight, CheckCircle2, Clock,
  UserRound, Search, Plus, RefreshCw, ShieldCheck
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"\;

async function api(path: string, method = "GET", body?: object) {
  const r = await fetch(`${API}/api/v2${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.detail || "요청 처리에 실패했습니다.");
  return d;
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight:"100vh", background:"#f5f3ec", color:"#373d32", padding:"36px 22px", fontFamily:"Arial, sans-serif" },
  container: { maxWidth:1100, margin:"auto" },
  header: { background:"#fffdf7", border:"1px solid #e7e2d5", borderRadius:16, padding:24, marginBottom:22 },
  card: { background:"#fffdf8", border:"1px solid #e8e3d8", borderRadius:14, padding:22 },
  button: { background:"#667653", color:"white", border:0, padding:"12px 18px", borderRadius:9, cursor:"pointer", fontWeight:600 },
  input: { width:"100%", boxSizing:"border-box", padding:12, border:"1px solid #dedacc", borderRadius:8, background:"#fff", marginTop:7, marginBottom:15, color:"#373d32" },
  muted: { color:"#898b7c", fontSize:13 },
  grid: { display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:16 },
  title: { fontSize:27, fontWeight:700, margin:"0 0 9px" }
};

function Shell({ title, subtitle, children }: any) {
  return <main style={styles.page}><div style={styles.container}>
    <header style={styles.header}>
      <div style={{fontSize:12,letterSpacing:3,color:"#82906d",fontWeight:700}}>CARELINK · CARE MANAGEMENT PLATFORM</div>
      <h1 style={styles.title}>{title}</h1>
      <div style={styles.muted}>{subtitle}</div>
    </header>
    {children}
    <footer style={{textAlign:"center",padding:30,...styles.muted}}>
      CARELINK · 방문간호 통합 운영 솔루션
    </footer>
  </div></main>;
}

function Field({label,value,onChange,placeholder,type="text"}:any) {
  return <label style={{display:"block",fontSize:13,fontWeight:600}}>
    {label}
    <input style={styles.input} type={type} value={value}
      onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>
  </label>;
}

function Notice({message}:any) {
  return message ? <div style={{background:"#e9eee2",padding:13,borderRadius:8,marginBottom:16,fontSize:13}}>{message}</div> : null;
}

export function GuardianPortal() {
  const [patients,setPatients]=useState<any[]>([]);
  const [patient,setPatient]=useState("");
  const [name,setName]=useState("");
  const [phone,setPhone]=useState("");
  const [specialty,setSpecialty]=useState("재활 간호");
  const [area,setArea]=useState("광주 남구");
  const [time,setTime]=useState("오전");
  const [message,setMessage]=useState("");
  const [notice,setNotice]=useState("");

  useEffect(()=>{api("/patients").then(setPatients).catch(e=>setNotice(e.message));},[]);

  async function submit() {
    try {
      await api("/matching-requests","POST",{
        patient_id:Number(patient),
        guardian_name:name,
        guardian_phone:phone,
        specialty,
        requested_area:area,
        requested_time:time,
        message
      });
      setNotice("방문간호 신청이 접수되었습니다. 센터에서 검토 후 연락드립니다.");
      setMessage("");
    } catch(e:any) { setNotice(e.message); }
  }

  return <Shell title="방문간호 신청" subtitle="보호자가 어르신에게 필요한 전문 방문간호 서비스를 신청합니다.">
    <Notice message={notice}/>
    <div style={styles.grid}>
      <section style={styles.card}>
        <Heart size={23} color="#75845f"/>
        <h3>간호 서비스 신청</h3>
        <p style={styles.muted}>어르신 정보와 희망 서비스를 입력해 주세요.</p>
        <label>대상 어르신</label>
        <select style={styles.input} value={patient} onChange={e=>setPatient(e.target.value)}>
          <option value="">환자를 선택하세요</option>
          {patients.map(p=><option key={p.id} value={p.id}>{p.name} · {p.grade}</option>)}
        </select>
        <Field label="보호자 이름" value={name} onChange={setName}/>
        <Field label="연락처" value={phone} onChange={setPhone} placeholder="010-0000-0000"/>
        <label>전문 간호 분야</label>
        <select style={styles.input} value={specialty} onChange={e=>setSpecialty(e.target.value)}>
          {["재활 간호","만성질환 관리","상처 간호","기본 건강관리","호흡기 간호","치매 간호"].map(x=><option key={x}>{x}</option>)}
        </select>
        <Field label="방문 희망 지역" value={area} onChange={setArea}/>
        <label>희망 방문 시간</label>
        <select style={styles.input} value={time} onChange={e=>setTime(e.target.value)}>
          {["오전","오후","시간 협의"].map(x=><option key={x}>{x}</option>)}
        </select>
        <label>추가 요청사항</label>
        <textarea style={{...styles.input,minHeight:85}} value={message} onChange={e=>setMessage(e.target.value)}/>
        <button style={styles.button} onClick={submit}>방문간호 신청하기 <ArrowRight size={15}/></button>
      </section>
      <section style={styles.card}>
        <ShieldCheck size={24} color="#75845f"/>
        <h3>신청 진행 안내</h3>
        {["신청 정보 접수","센터 담당자 검토","전문 간호사 매칭","방문 일정 협의","서비스 시작"].map((x,i)=>
          <div key={x} style={{display:"flex",gap:13,padding:"17px 0",borderBottom:"1px solid #eee9de"}}>
            <div style={{background:"#e9eee2",borderRadius:30,width:28,height:28,display:"grid",placeItems:"center"}}>{i+1}</div>
            <div><b>{x}</b><div style={styles.muted}>단계 {i+1}</div></div>
          </div>
        )}
      </section>
    </div>
  </Shell>;
}

export function NursePortal() {
  const [form,setForm]=useState({
    nurse_name:"",phone:"",specialty:"재활 간호",experience:5,
    preferred_area:"광주 남구",available_time:"오전",license_number:"",introduction:""
  });
  const [notice,setNotice]=useState("");
  const [applications,setApplications]=useState<any[]>([]);
  const update=(k:string,v:any)=>setForm(p=>({...p,[k]:v}));

  async function load() {
    try { setApplications(await api("/applications")); } catch(e:any) { setNotice(e.message); }
  }
  useEffect(()=>{load();},[]);

  async function submit() {
    try {
      await api("/applications","POST",form);
      setNotice("지원서가 접수되었습니다.");
      await load();
    } catch(e:any) { setNotice(e.message); }
  }

  return <Shell title="간호사 커리어 포털" subtitle="전문 분야와 경력을 등록하고 방문간호 채용 기회를 확인하세요.">
    <Notice message={notice}/>
    <div style={styles.grid}>
      <section style={styles.card}>
        <BriefcaseBusiness size={24}/>
        <h3>간호사 지원서</h3>
        <Field label="이름" value={form.nurse_name} onChange={(v:string)=>update("nurse_name",v)}/>
        <Field label="연락처" value={form.phone} onChange={(v:string)=>update("phone",v)}/>
        <label>전문 분야</label>
        <select style={styles.input} value={form.specialty} onChange={e=>update("specialty",e.target.value)}>
          {["재활 간호","만성질환 관리","상처 간호","기본 건강관리","호흡기 간호","치매 간호"].map(x=><option key={x}>{x}</option>)}
        </select>
        <Field label="경력 연수" type="number" value={String(form.experience)} onChange={(v:string)=>update("experience",Number(v))}/>
        <Field label="희망 근무 지역" value={form.preferred_area} onChange={(v:string)=>update("preferred_area",v)}/>
        <Field label="면허번호" value={form.license_number} onChange={(v:string)=>update("license_number",v)}/>
        <label>근무 가능 시간</label>
        <select style={styles.input} value={form.available_time} onChange={e=>update("available_time",e.target.value)}>
          {["오전","오후","종일","협의 가능"].map(x=><option key={x}>{x}</option>)}
        </select>
        <label>자기소개 및 경력 상세</label>
        <textarea style={{...styles.input,minHeight:100}} value={form.introduction} onChange={e=>update("introduction",e.target.value)}/>
        <button style={styles.button} onClick={submit}>지원서 제출</button>
      </section>
      <section style={styles.card}>
        <h3>지원 현황</h3>
        {applications.map(a=><div key={a.id} style={{padding:14,borderBottom:"1px solid #eee9de"}}>
          <b>{a.specialty}</b><div style={styles.muted}>{a.preferred_area} · 경력 {a.experience}년</div>
          <p style={{fontSize:13}}>상태: {a.status}</p>
        </div>)}
        {!applications.length&&<p style={styles.muted}>등록된 지원서가 없습니다.</p>}
      </section>
    </div>
  </Shell>;
}

export function RecruitmentPortal() {
  const [rows,setRows]=useState<any[]>([]);
  const [notice,setNotice]=useState("");
  async function load(){try{setRows(await api("/applications"));}catch(e:any){setNotice(e.message);}}
  useEffect(()=>{load();},[]);
  async function review(id:number,status:string) {
    try {await api(`/applications/${id}`,"PATCH",{status});setNotice("지원서 상태를 변경했습니다.");await load();}
    catch(e:any){setNotice(e.message);}
  }
  return <Shell title="채용 파이프라인" subtitle="센터장 및 채용 담당자를 위한 간호 인력 지원·검토 관리">
    <Notice message={notice}/>
    <div style={styles.grid}>
      {["submitted","reviewing","approved","rejected"].map(status=>
        <div style={styles.card} key={status}>
          <div style={styles.muted}>{status.toUpperCase()}</div>
          <h2>{rows.filter(x=>x.status===status).length}</h2>
        </div>
      )}
    </div>
    <section style={{...styles.card,marginTop:20,overflowX:"auto"}}>
      <h3>지원자 목록</h3>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
        <thead><tr>{["지원자","전문 분야","경력","희망 지역","상태","처리"].map(x=><th key={x} style={{textAlign:"left",padding:12,borderBottom:"1px solid #ddd"}}>{x}</th>)}</tr></thead>
        <tbody>{rows.map(x=><tr key={x.id}>
          <td style={{padding:12}}>{x.nurse_name}</td>
          <td>{x.specialty}</td><td>{x.experience}년</td><td>{x.preferred_area}</td><td>{x.status}</td>
          <td style={{padding:8}}>
            <button style={styles.button} onClick={()=>review(x.id,"reviewing")}>검토</button>{" "}
            <button style={{...styles.button,background:"#526b4c"}} onClick={()=>review(x.id,"approved")}>승인</button>{" "}
            <button style={{...styles.button,background:"#9a7770"}} onClick={()=>review(x.id,"rejected")}>거절</button>
          </td>
        </tr>)}</tbody>
      </table>
    </section>
  </Shell>;
}

export function SchedulePortal() {
  const [visits,setVisits]=useState<any[]>([]);
  const [patients,setPatients]=useState<any[]>([]);
  const [nurses,setNurses]=useState<any[]>([]);
  const [patient,setPatient]=useState("");
  const [nurse,setNurse]=useState("");
  const [date,setDate]=useState(new Date().toISOString().slice(0,10));
  const [time,setTime]=useState("09:00");
  const [notice,setNotice]=useState("");

  async function load(){
    try {
      const [v,p,n]=await Promise.all([api("/visits"),api("/patients"),api("/nurses")]);
      setVisits(v);setPatients(p);setNurses(n);
    } catch(e:any){setNotice(e.message);}
  }
  useEffect(()=>{load();},[]);

  async function create(){
    try {
      await api("/visits","POST",{
        patient_id:Number(patient),nurse_id:Number(nurse),
        start_at:new Date(`${date}T${time}:00`).toISOString(),
        duration_minutes:60
      });
      setNotice("방문 일정이 등록되었습니다.");
      await load();
    } catch(e:any){setNotice(e.message);}
  }

  async function change(id:number,status:string){
    try{await api(`/visits/${id}?status=${status}`,"PATCH");await load();}
    catch(e:any){setNotice(e.message);}
  }

  return <Shell title="방문 일정 관제" subtitle="방문간호 인력과 수급자 일정을 통합 관리합니다.">
    <Notice message={notice}/>
    <section style={styles.card}>
      <h3><Plus size={19}/> 방문 일정 등록</h3>
      <div style={styles.grid}>
        <label>환자<select style={styles.input} value={patient} onChange={e=>setPatient(e.target.value)}><option value="">선택</option>{patients.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
        <label>간호사<select style={styles.input} value={nurse} onChange={e=>setNurse(e.target.value)}><option value="">선택</option>{nurses.map(n=><option value={n.id} key={n.id}>{n.name} · {n.specialty}</option>)}</select></label>
        <Field label="방문 날짜" type="date" value={date} onChange={setDate}/>
        <Field label="방문 시간" type="time" value={time} onChange={setTime}/>
      </div>
      <button style={styles.button} onClick={create}>일정 배정</button>
    </section>
    <section style={{...styles.card,marginTop:20}}>
      <h3><CalendarDays/> 방문 일정 목록</h3>
      {visits.map(v=><div key={v.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:15,borderBottom:"1px solid #eee9de",flexWrap:"wrap"}}>
        <div><b>{patients.find(p=>p.id===v.patient_id)?.name || `환자 #${v.patient_id}`}</b>
          <div style={styles.muted}>{nurses.find(n=>n.id===v.nurse_id)?.name || `간호사 #${v.nurse_id}`} · {new Date(v.start_at).toLocaleString("ko-KR")}</div></div>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
          <span>{v.status}</span>
          <button style={styles.button} onClick={()=>change(v.id,"in_progress")}>시작</button>
          <button style={styles.button} onClick={()=>change(v.id,"completed")}>완료</button>
          <button style={{...styles.button,background:"#9a7770"}} onClick={()=>change(v.id,"cancelled")}>취소</button>
        </div>
      </div>)}
    </section>
  </Shell>;
}

export function SubscriptionPortal() {
  const [plans,setPlans]=useState<any[]>([]);
  const [subs,setSubs]=useState<any[]>([]);
  const [notice,setNotice]=useState("");
  async function load(){
    try{const [p,s]=await Promise.all([api("/subscriptions/plans"),api("/subscriptions")]);setPlans(p);setSubs(s);}
    catch(e:any){setNotice(e.message);}
  }
  useEffect(()=>{load();},[]);
  async function choose(code:string){
    try{await api("/subscriptions","POST",{plan:code});setNotice("14일 체험 구독이 등록되었습니다. 실제 결제는 진행되지 않았습니다.");await load();}
    catch(e:any){setNotice(e.message);}
  }
  return <Shell title="CARELINK 구독 센터" subtitle="센터 규모와 운영 방식에 맞는 구독 플랜을 선택하세요.">
    <Notice message={notice}/>
    <div style={styles.grid}>
      {plans.map((p,i)=><section key={p.code} style={{...styles.card,border:i===1?"2px solid #82906d":"1px solid #e8e3d8"}}>
        {i===1&&<span style={{background:"#e9eee2",padding:"5px 9px",borderRadius:5,fontSize:11}}>RECOMMENDED</span>}
        <h2>{p.name}</h2>
        <div style={{fontSize:27,fontWeight:700,margin:"20px 0"}}>{p.monthly_price.toLocaleString()}원
          <small style={{fontSize:12,fontWeight:400}}>/월</small>
        </div>
        {["환자 및 보호자 관리","간호 인력 관리","방문 일정 관리","운영 통계 및 이력"].map(x=><p key={x}><CheckCircle2 size={15} color="#75845f"/> {x}</p>)}
        <button style={{...styles.button,width:"100%"}} onClick={()=>choose(p.code)}>14일 체험 시작</button>
      </section>)}
    </div>
    <section style={{...styles.card,marginTop:22}}>
      <h3><CreditCard/> 구독 이력</h3>
      {subs.map(s=><p key={s.id}>{s.plan} · {s.status} · {s.monthly_price.toLocaleString()}원 · {s.payment_status}</p>)}
      {!subs.length&&<p style={styles.muted}>등록된 구독 이력이 없습니다.</p>}
      <p style={styles.muted}>※ 현재는 데모용 구독 상태 관리이며 실제 PG 결제 및 청구는 연결되지 않았습니다.</p>
    </section>
  </Shell>;
}

"use client";

import { useMemo, useState, useEffect } from "react";
import { carelinkApi } from "@/lib/carelink-api";
import {
  LayoutDashboard, Users, UserRound, HeartPulse,
  CalendarDays, ClipboardList, FileText, Building2,
  CreditCard, Settings, Search, Bell, Plus,
  ChevronRight, Activity, MapPin, Clock,
  CheckCircle2, AlertCircle, ArrowUpRight,
  Stethoscope, BriefcaseMedical, Menu, X,
  Filter, Download, MoreHorizontal, ShieldCheck,
  TrendingUp, CalendarCheck, Sparkles
} from "lucide-react";

type Patient = {
  id: number;
  name: string;
  age: number;
  grade: string;
  specialty: string;
  area: string;
  status: string;
};

type Nurse = {
  id: number;
  name: string;
  specialty: string;
  experience: number;
  area: string;
  availability: string;
  status: string;
  workload: number;
  verified: boolean;
};

type Visit = {
  id: number;
  patient: string;
  nurse: string;
  time: string;
  specialty: string;
  status: string;
};

const initialPatients: Patient[] = [
  {id:101,name:"김정숙",age:82,grade:"1등급",specialty:"재활 간호",area:"광주 남구",status:"서비스 중"},
  {id:102,name:"박영희",age:76,grade:"2등급",specialty:"만성질환 관리",area:"광주 서구",status:"매칭 대기"},
  {id:103,name:"이순자",age:88,grade:"1등급",specialty:"상처 간호",area:"광주 북구",status:"서비스 중"},
  {id:104,name:"최명자",age:79,grade:"3등급",specialty:"기본 건강관리",area:"광주 남구",status:"신규 신청"},
  {id:105,name:"정동수",age:84,grade:"2등급",specialty:"재활 간호",area:"광주 광산구",status:"서비스 중"},
];

const initialNurses: Nurse[] = [
  {id:1,name:"정수진",specialty:"재활 간호",experience:12,area:"광주 남구",availability:"오전",status:"활동 중",workload:65,verified:true},
  {id:2,name:"김현아",specialty:"만성질환 관리",experience:9,area:"광주 서구",availability:"오후",status:"활동 중",workload:82,verified:true},
  {id:3,name:"박은정",specialty:"상처 간호",experience:15,area:"광주 북구",availability:"오전",status:"활동 중",workload:45,verified:true},
  {id:4,name:"이수진",specialty:"재활 간호",experience:7,area:"광주 남구",availability:"오전",status:"검증 대기",workload:30,verified:false},
  {id:5,name:"최미경",specialty:"기본 건강관리",experience:11,area:"광주 광산구",availability:"오후",status:"활동 중",workload:90,verified:true},
];

const initialVisits: Visit[] = [
  {id:1,patient:"김정숙",nurse:"정수진",time:"09:00",specialty:"재활 간호",status:"완료"},
  {id:2,patient:"박영희",nurse:"김현아",time:"10:30",specialty:"만성질환 관리",status:"진행 중"},
  {id:3,patient:"이순자",nurse:"박은정",time:"13:00",specialty:"상처 간호",status:"예정"},
  {id:4,patient:"정동수",nurse:"정수진",time:"14:30",specialty:"재활 간호",status:"예정"},
];

const nav = [
  {group:"WORKSPACE",items:[
    ["대시보드","dashboard",LayoutDashboard],
    ["환자 관리","patients",Users],
    ["간호사 관리","nurses",UserRound],
    ["간호사 매칭","matching",Sparkles],
    ["방문 일정","visits",CalendarDays],
    ["간호 기록","records",ClipboardList],
  ]},
  {group:"MANAGEMENT",items:[
    ["문서 관리","documents",FileText],
    ["센터 관리","centers",Building2],
    ["구독 및 결제","billing",CreditCard],
    ["운영 분석","analytics",Activity],
  ]},
  {group:"SYSTEM",items:[
    ["설정 및 권한","settings",Settings],
  ]}
] as const;

export default function CarelinkPage() {
  const [active,setActive] = useState("dashboard");
  const [patients,setPatients] = useState(initialPatients);
  const [nurses,setNurses] = useState(initialNurses);
  const [visits,setVisits] = useState(initialVisits);
  const [search,setSearch] = useState("");
  const [modal,setModal] = useState(false);
  const [notice,setNotice] = useState("");
  const [selectedPatient,setSelectedPatient] = useState("101");
  const [specialty,setSpecialty] = useState("재활 간호");
  const [newName,setNewName] = useState("");
  const [newArea,setNewArea] = useState("광주 남구");
  const [newGrade,setNewGrade] = useState("2등급");

  const [apiStatus, setApiStatus] = useState("connecting");
  const [dashboardData, setDashboardData] = useState<any>(null);

  async function loadDatabase() {
    try {
      const [p, n, v, d] = await Promise.all([
        carelinkApi.patients(),
        carelinkApi.nurses(),
        carelinkApi.visits(),
        carelinkApi.dashboard()
      ]);

      setPatients(p);
      setNurses(n);
      setDashboardData(d);

      const nurseMap = new Map(n.map((x:any) => [x.id, x.name]));
      const patientMap = new Map(p.map((x:any) => [x.id, x.name]));

      setVisits(v.map((x:any) => ({
        id: x.id,
        patient: patientMap.get(x.patient_id) || "환자",
        nurse: nurseMap.get(x.nurse_id) || "간호사",
        time: new Date(x.start_at).toLocaleTimeString("ko-KR", {
          hour: "2-digit", minute: "2-digit", hour12: false
        }),
        specialty: n.find((y:any) => y.id === x.nurse_id)?.specialty || "-",
        status: ({
          scheduled: "예정",
          in_progress: "진행 중",
          completed: "완료",
          cancelled: "취소"
        } as Record<string,string>)[x.status] || x.status,
      })));

      setApiStatus("connected");
    } catch (error) {
      console.error("CARELINK API:", error);
      setApiStatus("error");
    }
  }

  useEffect(() => {
    loadDatabase();
  }, []);


  const patient = patients.find(p=>p.id===Number(selectedPatient));

  const matches = useMemo(()=>{
    if(!patient) return [];
    return nurses.map(n=>{
      const specialtyScore=n.specialty===patient.specialty?30:0;
      const areaScore=n.area===patient.area?20:8;
      const verificationScore=n.verified?20:0;
      const experienceScore=Math.min(n.experience/15,1)*20;
      const workloadScore=Math.max(0,(1-n.workload/100))*10;
      const score=Math.round(specialtyScore+areaScore+verificationScore+experienceScore+workloadScore);
      const eligible=n.verified && n.status==="활동 중" &&
        n.specialty===patient.specialty && n.workload<100;
      return {...n,score,eligible};
    }).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.score-a.score);
  },[patient,nurses]);

  const filteredPatients=patients.filter(p=>
    `${p.name} ${p.area} ${p.specialty}`.includes(search)
  );

  const filteredNurses=nurses.filter(n=>
    `${n.name} ${n.area} ${n.specialty}`.includes(search)
  );

  function addPatient(){
    if(!newName.trim()) return;
    const create = async () => {
      try {
        await carelinkApi.createPatient({
          name: newName,
          age: 80,
          care_level: newGrade,
          specialty,
          area: newArea
        });
        await loadDatabase();
        setNewName("");
        setModal(false);
        setNotice("환자가 데이터베이스에 등록되었습니다.");
      } catch (e) {
        setNotice("환자 등록 실패: " + String(e));
      }
    };
    create();
  }

  function assignNurse(n:Nurse){
    if(!patient || !n.eligible) return;
    const exists=visits.some(v=>v.nurse===n.name && v.status!=="취소");
    if(exists){
      setNotice("기존 방문 일정이 있습니다. 일정 충돌을 확인해 주세요.");
      return;
    }
    const assign = async () => {
      try {
        const start = new Date();
        start.setHours(15, 0, 0, 0);
        await carelinkApi.createVisit({
          patient_id: patient.id,
          nurse_id: n.id,
          start_at: start.toISOString(),
          duration_minutes: 60
        });
        await loadDatabase();
        setNotice(`${n.name} 간호사 방문 일정이 DB에 등록되었습니다.`);
      } catch (e) {
        setNotice("배정 실패: " + String(e));
      }
    };
    assign();
  }

  function updateVisit(id:number,status:string){
    setVisits(prev=>prev.map(v=>v.id===id?{...v,status}:v));
    setNotice("방문 상태가 변경되었습니다.");
  }

  const title=nav.flatMap(g=>g.items).find(i=>i[1]===active)?.[0]??"대시보드";

  const stats=[
    {label:"등록 환자",value:patients.length,unit:"명",change:"전체 관리 환자",icon:Users},
    {label:"활동 간호사",value:nurses.filter(n=>n.status==="활동 중").length,unit:"명",change:"자격 검증 포함",icon:Stethoscope},
    {label:"오늘 방문",value:visits.length,unit:"건",change:"전체 등록 일정",icon:CalendarCheck},
    {label:"매칭 대기",value:patients.filter(p=>p.status==="매칭 대기"||p.status==="신규 신청").length,unit:"건",change:"배정 확인 필요",icon:Activity},
  ];

  return (
    <div className="cl-shell">
      <aside className="cl-sidebar">
        <div className="cl-brand">
          <div className="cl-logo"><HeartPulse size={23}/></div>
          <div><b>CARELINK</b><small>CARE OPERATIONS</small></div>
        </div>
        <div className="cl-center">
          <div className="cl-center-icon"><Building2 size={19}/></div>
          <div><b>늘봄 방문간호센터</b><small>센터 운영 워크스페이스</small></div>
          <ChevronRight size={15}/>
        </div>
        {nav.map(group=><div className="cl-nav-group" key={group.group}>
          <div className="cl-nav-label">{group.group}</div>
          {group.items.map(([label,key,Icon])=><button
            key={key}
            onClick={()=>{setActive(key);setSearch("");}}
            className={`cl-nav-item ${active===key?"active":""}`}>
            <Icon size={18}/><span>{label}</span>
            {key==="matching"&&<span className="cl-new">AI</span>}
          </button>)}
        </div>)}
        <div className="cl-sidebar-bottom">
          <div className="cl-profile">
            <div className="cl-avatar">관</div>
            <div><b>센터 관리자</b><small>Administrator</small></div>
            <MoreHorizontal size={18}/>
          </div>
          <div className="cl-version">CARELINK SaaS · DEMO 1.0</div>
        </div>
      </aside>

      <main className="cl-main">
        <header className="cl-header">
          <div>
            <div className="cl-breadcrumb">WORKSPACE <ChevronRight size={12}/> {title.toUpperCase()}</div>
            <h1>{title}</h1>
          </div>
          <div className="cl-header-right">
            <div className="cl-date">
              <span style={{color:apiStatus==="connected"?"#64804f":"#ad7943"}}>
                {apiStatus==="connected"?"● DATABASE CONNECTED":
                 apiStatus==="error"?"● API CONNECTION ERROR":"● CONNECTING"}
              </span>
            </div>
            <button className="cl-icon-btn" onClick={()=>setNotice("새로운 알림이 없습니다.")}><Bell size={19}/></button>
            <div className="cl-avatar">관</div>
          </div>
        </header>

        {notice&&<div className="cl-notice"><CheckCircle2 size={17}/>{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}

        <div className="cl-content">
          {active==="dashboard"&&<>
            <div className="cl-welcome">
              <div><div className="cl-eyebrow">MONDAY · CENTER OVERVIEW</div><h2>센터 운영 현황을 확인하세요.</h2><p>환자 케어, 간호 인력 및 방문 일정을 통합 관리합니다.</p></div>
              <button className="cl-primary" onClick={()=>{setActive("patients");setModal(true)}}><Plus size={17}/> 환자 등록</button>
            </div>
            <div className="cl-stats">{stats.map(s=><div className="cl-stat" key={s.label}>
              <div className="cl-stat-top"><span>{s.label}</span><s.icon size={19}/></div>
              <div className="cl-stat-value">{dashboardData ? ({"등록 환자":dashboardData.patients,"활동 간호사":dashboardData.active_nurses,"오늘 방문":dashboardData.total_visits,"매칭 대기":dashboardData.pending_matching}[s.label] ?? s.value) : s.value}<small>{s.unit}</small></div>
              <div className="cl-stat-foot">{s.change}</div>
            </div>)}</div>
            <div className="cl-grid-main">
              <section className="cl-panel">
                <div className="cl-panel-head"><div><h3>오늘의 방문 일정</h3><p>간호사별 방문 수행 현황</p></div><button className="cl-text-btn" onClick={()=>setActive("visits")}>전체 일정 <ChevronRight size={15}/></button></div>
                <div className="cl-table-wrap"><table><thead><tr><th>방문 시간</th><th>환자</th><th>담당 간호사</th><th>분야</th><th>상태</th></tr></thead>
                  <tbody>{visits.map(v=><tr key={v.id}><td className="cl-time">{v.time}</td><td>{v.patient}</td><td>{v.nurse}</td><td>{v.specialty}</td><td><span className={`cl-status ${v.status==="완료"?"green":v.status==="진행 중"?"blue":"amber"}`}>{v.status}</span></td></tr>)}</tbody>
                </table></div>
              </section>
              <section className="cl-panel">
                <div className="cl-panel-head"><div><h3>운영 확인 사항</h3><p>센터 관리자가 확인할 항목</p></div><AlertCircle size={19}/></div>
                <div className="cl-alert-list">
                  <div><span className="cl-alert-icon amber"><Clock size={17}/></span><div><b>매칭 확인 필요</b><small>{patients.filter(p=>p.status==="매칭 대기"||p.status==="신규 신청").length}건의 신청이 배정을 기다립니다.</small></div><ChevronRight size={16}/></div>
                  <div><span className="cl-alert-icon green"><ShieldCheck size={17}/></span><div><b>간호사 자격 검증</b><small>{nurses.filter(n=>!n.verified).length}건의 검증 대기 항목이 있습니다.</small></div><ChevronRight size={16}/></div>
                  <div><span className="cl-alert-icon blue"><FileText size={17}/></span><div><b>문서 관리</b><small>방문간호 관련 서류를 확인하세요.</small></div><ChevronRight size={16}/></div>
                </div>
              </section>
            </div>
            <section className="cl-panel">
              <div className="cl-panel-head"><div><h3>간호 인력 현황</h3><p>등록 간호사의 업무 가동률</p></div><button className="cl-text-btn" onClick={()=>setActive("nurses")}>인력 관리 <ChevronRight size={15}/></button></div>
              <div className="cl-workforce">{nurses.slice(0,4).map(n=><div className="cl-workforce-row" key={n.id}><div className="cl-avatar nurse">{n.name[0]}</div><div className="cl-nurse-info"><b>{n.name}</b><small>{n.specialty} · {n.experience}년 경력</small></div><div className="cl-progress"><div><span>업무 가동률</span><b>{n.workload}%</b></div><div className="cl-progress-track"><i style={{width:`${n.workload}%`}}/></div></div><span className={`cl-status ${n.verified?"green":"amber"}`}>{n.verified?"검증 완료":"검증 대기"}</span></div>)}</div>
            </section>
          </>}

          {active==="patients"&&<section className="cl-panel">
            <div className="cl-panel-head"><div><h3>환자 통합 관리</h3><p>환자 기본정보, 장기요양 등급 및 케어 요구사항</p></div><button className="cl-primary" onClick={()=>setModal(true)}><Plus size={16}/> 환자 등록</button></div>
            <div className="cl-toolbar"><div className="cl-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="환자명, 지역, 전문 분야 검색"/></div><button className="cl-secondary"><Filter size={16}/> 필터</button></div>
            <div className="cl-table-wrap"><table><thead><tr><th>환자 ID</th><th>환자명</th><th>연령</th><th>장기요양 등급</th><th>요구 전문 분야</th><th>거주 지역</th><th>서비스 상태</th></tr></thead><tbody>
              {filteredPatients.map(p=><tr key={p.id}><td>#{p.id}</td><td><b>{p.name}</b></td><td>{p.age}세</td><td>{p.grade}</td><td>{p.specialty}</td><td>{p.area}</td><td><span className={`cl-status ${p.status==="서비스 중"?"green":"amber"}`}>{p.status}</span></td></tr>)}
            </tbody></table></div>
          </section>}

          {active==="nurses"&&<section className="cl-panel">
            <div className="cl-panel-head"><div><h3>간호 인력 관리</h3><p>전문 분야, 경력, 활동 지역 및 자격 검증</p></div><button className="cl-primary" onClick={()=>setNotice("간호사 등록 기능은 다음 통합 개발에서 연결됩니다.")}><Plus size={16}/> 간호사 등록</button></div>
            <div className="cl-toolbar"><div className="cl-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="간호사명, 전문 분야 검색"/></div></div>
            <div className="cl-table-wrap"><table><thead><tr><th>간호사</th><th>전문 분야</th><th>경력</th><th>활동 지역</th><th>가동률</th><th>자격 검증</th><th>상태</th></tr></thead><tbody>
              {filteredNurses.map(n=><tr key={n.id}><td><b>{n.name}</b><small className="cl-sub">ID #{n.id}</small></td><td>{n.specialty}</td><td>{n.experience}년</td><td>{n.area}</td><td><div className="cl-mini-progress"><i style={{width:`${n.workload}%`}}/></div>{n.workload}%</td><td><span className={`cl-status ${n.verified?"green":"amber"}`}>{n.verified?"검증 완료":"검증 대기"}</span></td><td>{n.status}</td></tr>)}
            </tbody></table></div>
          </section>}

          {active==="matching"&&<section className="cl-panel">
            <div className="cl-panel-head"><div><h3>Intelligent Matching Engine</h3><p>전문 분야, 지역, 경력 및 업무량 기반 간호사 추천</p></div><span className="cl-ai-tag"><Sparkles size={15}/> MATCHING ENGINE</span></div>
            <div className="cl-match-controls"><label>매칭 대상 환자<select value={selectedPatient} onChange={e=>setSelectedPatient(e.target.value)}>{patients.map(p=><option key={p.id} value={p.id}>{p.name} · {p.specialty}</option>)}</select></label><div className="cl-match-patient">{patient&&<><b>{patient.name}</b><span>{patient.grade} · {patient.area}</span><span>{patient.specialty}</span></>}</div></div>
            <div className="cl-weight-grid">{[["전문 분야",30],["지역 적합성",20],["자격 검증",20],["경력",20],["업무 여유",10]].map(([name,value])=><div key={name}><small>{name}</small><b>{value}%</b></div>)}</div>
            <div className="cl-panel-head"><div><h3>추천 간호사</h3><p>추천 점수는 데모 평가 규칙으로 산출됩니다.</p></div><span className="cl-status green">{matches.filter(m=>m.eligible).length}명 배정 가능</span></div>
            <div className="cl-match-list">{matches.map(n=><div className="cl-match-card" key={n.id}><div className="cl-avatar nurse">{n.name[0]}</div><div className="cl-match-details"><b>{n.name} <span className={`cl-status ${n.verified?"green":"amber"}`}>{n.verified?"자격 검증":"검증 대기"}</span></b><small>{n.specialty} · 경력 {n.experience}년 · {n.area}</small><small>근무 {n.availability} · 업무 가동률 {n.workload}%</small></div><div className="cl-score"><b>{n.score}</b><small>점 / 100</small></div><button className="cl-secondary" disabled={!n.eligible} onClick={()=>assignNurse(n)}>배정 등록</button></div>)}</div>
          </section>}

          {active==="visits"&&<section className="cl-panel">
            <div className="cl-panel-head"><div><h3>방문 일정 관리</h3><p>간호사별 방문 배정 및 수행 상태 관리</p></div><button className="cl-primary" onClick={()=>setNotice("방문 등록은 매칭 화면에서 간호사를 배정해 추가할 수 있습니다.")}><Plus size={16}/> 방문 등록 안내</button></div>
            <div className="cl-stats compact">{[{label:"전체 일정",value:visits.length},{label:"예정",value:visits.filter(v=>v.status==="예정").length},{label:"진행 중",value:visits.filter(v=>v.status==="진행 중").length},{label:"완료",value:visits.filter(v=>v.status==="완료").length}].map(s=><div className="cl-stat" key={s.label}><div className="cl-stat-top">{s.label}</div><div className="cl-stat-value">{s.value}<small>건</small></div></div>)}</div>
            <div className="cl-table-wrap"><table><thead><tr><th>방문 시간</th><th>환자</th><th>담당 간호사</th><th>전문 분야</th><th>진행 상태</th><th>업무 처리</th></tr></thead><tbody>{visits.map(v=><tr key={v.id}><td className="cl-time">{v.time}</td><td><b>{v.patient}</b></td><td>{v.nurse}</td><td>{v.specialty}</td><td><span className={`cl-status ${v.status==="완료"?"green":v.status==="진행 중"?"blue":"amber"}`}>{v.status}</span></td><td><select className="cl-status-select" value={v.status} onChange={e=>updateVisit(v.id,e.target.value)}><option>예정</option><option>진행 중</option><option>완료</option><option>취소</option></select></td></tr>)}</tbody></table></div>
          </section>}

          {active==="records"&&<section className="cl-panel">
            <div className="cl-panel-head"><div><h3>간호 수행 기록</h3><p>방문별 간호 수행 및 상태 기록 관리</p></div><span className="cl-status amber">데모 데이터</span></div>
            <div className="cl-record-grid">{visits.map(v=><div className="cl-record-card" key={v.id}><div className="cl-record-top"><ClipboardList size={20}/><span>{v.time}</span></div><h3>{v.patient}</h3><p>{v.nurse} · {v.specialty}</p><div className="cl-record-foot"><span className={`cl-status ${v.status==="완료"?"green":"amber"}`}>{v.status}</span><button className="cl-text-btn" onClick={()=>setNotice(`${v.patient} 방문 기록 상세 기능을 준비 중입니다.`)}>기록 상세 <ChevronRight size={14}/></button></div></div>)}</div>
          </section>}

          {active==="documents"&&<section className="cl-panel">
            <div className="cl-panel-head"><div><h3>문서 및 자격 관리</h3><p>간호 관련 증빙 및 환자 동의 문서 관리</p></div><button className="cl-primary" onClick={()=>setNotice("파일 업로드 API는 다음 백엔드 통합 단계에서 연결됩니다.")}><Plus size={16}/> 문서 등록</button></div>
            <div className="cl-record-grid">{[["방문간호지시서","환자별 지시서 및 유효기간 관리","환자 문서"],["간호사 면허증","간호 인력 자격 검증","인력 문서"],["개인정보 동의서","보호자 및 환자 동의 이력","동의 문서"],["근로계약서","간호 인력 계약 및 근무 조건","계약 문서"]].map(d=><div className="cl-record-card" key={d[0]}><FileText size={23}/><h3>{d[0]}</h3><p>{d[1]}</p><span className="cl-status amber">{d[2]}</span></div>)}</div>
          </section>}

          {active==="centers"&&<section className="cl-panel"><div className="cl-panel-head"><div><h3>멀티센터 관리</h3><p>센터별 운영 현황과 기관 정보</p></div><span className="cl-status green">SaaS DEMO</span></div><div className="cl-record-grid">{[["늘봄 방문간호센터","광주 남구","현재 워크스페이스"],["새봄 방문간호센터","광주 서구","체험 센터"],["온누리 방문간호센터","광주 북구","체험 센터"]].map(c=><div className="cl-record-card" key={c[0]}><Building2 size={23}/><h3>{c[0]}</h3><p>{c[1]}</p><span className="cl-status green">{c[2]}</span></div>)}</div></section>}

          {active==="billing"&&<section className="cl-panel"><div className="cl-panel-head"><div><h3>센터 구독 및 결제</h3><p>구독형 서비스 요금제 관리 화면</p></div><span className="cl-status amber">결제 미연동</span></div><div className="cl-record-grid">{[["STARTER","단일 센터 기본 운영","환자 및 간호사 관리"],["PROFESSIONAL","인력 매칭 및 분석","운영 분석 및 업무 자동화"],["ENTERPRISE","멀티센터 통합 관리","다기관 및 관리자 콘솔"]].map((p,i)=><div className="cl-record-card" key={p[0]}><CreditCard size={23}/><h3>{p[0]}</h3><p>{p[1]}</p><small>{p[2]}</small><span className={`cl-status ${i===1?"green":"amber"}`}>{i===1?"추천 요금제":"플랜 예시"}</span></div>)}</div></section>}

          {active==="analytics"&&<section className="cl-panel"><div className="cl-panel-head"><div><h3>운영 분석</h3><p>센터 운영 데이터 요약</p></div><TrendingUp size={21}/></div><div className="cl-stats">{[{label:"등록 환자",value:patients.length,unit:"명"},{label:"활동 간호사",value:nurses.filter(n=>n.status==="활동 중").length,unit:"명"},{label:"방문 완료",value:visits.filter(v=>v.status==="완료").length,unit:"건"},{label:"방문 완료율",value:visits.length?Math.round(visits.filter(v=>v.status==="완료").length/visits.length*100):0,unit:"%"}].map(s=><div className="cl-stat" key={s.label}><div className="cl-stat-top">{s.label}</div><div className="cl-stat-value">{s.value}<small>{s.unit}</small></div></div>)}</div><p className="cl-muted">현재 통계는 이 화면의 데모 데이터 기준이며 실제 센터 실적을 의미하지 않습니다.</p></section>}

          {active==="settings"&&<section className="cl-panel"><div className="cl-panel-head"><div><h3>센터 환경 설정</h3><p>서비스 운영 및 접근 권한 정책</p></div><Settings size={21}/></div><div className="cl-settings-list">{["센터 기본정보","사용자 및 역할별 접근 권한","간호사 자격 검증 정책","방문 일정 운영 정책","개인정보 및 동의 관리","감사 로그 및 보안 정책"].map((x,i)=><div key={x}><div><b>{x}</b><small>CARELINK 운영 정책 및 설정 관리</small></div><ChevronRight size={18}/></div>)}</div></section>}
        </div>
        <footer className="cl-footer">CARELINK · Integrated Home Nursing Operations Platform <span>DEMO ENVIRONMENT · FICTIONAL DATA</span></footer>
      </main>

      {modal&&<div className="cl-modal-backdrop" onClick={()=>setModal(false)}><div className="cl-modal" onClick={e=>e.stopPropagation()}>
        <div className="cl-modal-head"><div><h2>신규 환자 등록</h2><p>환자 기본 정보 및 케어 요구사항</p></div><button onClick={()=>setModal(false)}><X/></button></div>
        <label>환자 이름<input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="환자 이름"/></label>
        <label>장기요양 등급<select value={newGrade} onChange={e=>setNewGrade(e.target.value)}><option>1등급</option><option>2등급</option><option>3등급</option><option>4등급</option><option>5등급</option></select></label>
        <label>전문 분야<select value={specialty} onChange={e=>setSpecialty(e.target.value)}>{["재활 간호","만성질환 관리","상처 간호","기본 건강관리"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>거주 지역<select value={newArea} onChange={e=>setNewArea(e.target.value)}>{["광주 남구","광주 서구","광주 북구","광주 광산구","광주 동구"].map(x=><option key={x}>{x}</option>)}</select></label>
        <div className="cl-modal-actions"><button className="cl-secondary" onClick={()=>setModal(false)}>취소</button><button className="cl-primary" onClick={addPatient}>환자 등록</button></div>
      </div></div>}

      <style jsx global>{`
        *{box-sizing:border-box}
        body{margin:0;background:#f4f1e9;color:#34382e;font-family:Arial,"Apple SD Gothic Neo",sans-serif}
        button,input,select{font:inherit}
        button{cursor:pointer}
        button:disabled{opacity:.4;cursor:not-allowed}
        .cl-shell{min-height:100vh;display:flex;background:#f5f2eb}
        .cl-sidebar{width:254px;background:#343a30;color:#f4f0e5;position:fixed;inset:0 auto 0 0;padding:27px 17px;display:flex;flex-direction:column;z-index:10}
        .cl-brand{display:flex;align-items:center;gap:12px;padding:0 7px 27px}
        .cl-logo{width:40px;height:40px;border-radius:12px;background:#d8d5bc;color:#45503d;display:grid;place-items:center}
        .cl-brand b{font-size:18px;letter-spacing:2px}.cl-brand small{display:block;color:#b7b9a9;font-size:9px;letter-spacing:1.4px;margin-top:4px}
        .cl-center{background:#444b3e;border:1px solid #59604e;border-radius:10px;padding:12px;display:flex;align-items:center;gap:9px;margin-bottom:30px}
        .cl-center-icon{width:31px;height:31px;background:#5b6550;border-radius:8px;display:grid;place-items:center}
        .cl-center b{font-size:11px}.cl-center small{display:block;color:#c1c4b7;font-size:9px;margin-top:5px}.cl-center>svg:last-child{margin-left:auto}
        .cl-nav-group{margin-bottom:26px}.cl-nav-label{font-size:9px;letter-spacing:1.5px;color:#9da393;font-weight:700;padding:0 10px 10px}
        .cl-nav-item{width:100%;height:43px;border:0;background:transparent;color:#d3d5ca;border-radius:8px;display:flex;align-items:center;gap:12px;padding:0 11px;font-size:12px;text-align:left;margin:3px 0}
        .cl-nav-item.active{background:#e5e2d4;color:#424a38;font-weight:700}
        .cl-nav-item:hover:not(.active){background:#444b40}
        .cl-nav-item span:nth-child(2){flex:1}
        .cl-new{font-size:9px;color:#e5d6a9;background:#59624d;padding:3px 5px;border-radius:4px}
        .cl-sidebar-bottom{margin-top:auto}.cl-profile{border-top:1px solid #59604f;padding:18px 3px 12px;display:flex;align-items:center;gap:10px}
        .cl-profile b{font-size:11px}.cl-profile small{display:block;font-size:9px;color:#b8beae;margin-top:4px}.cl-profile>svg{margin-left:auto}
        .cl-avatar{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#dddcc8;color:#4a5140;font-weight:700;font-size:12px;flex-shrink:0}
        .cl-version{font-size:9px;color:#9da393;padding-left:3px}
        .cl-main{margin-left:254px;width:calc(100% - 254px);min-height:100vh}
        .cl-header{height:91px;background:#fffefa;border-bottom:1px solid #e9e5da;padding:0 36px;display:flex;align-items:center;justify-content:space-between}
        .cl-breadcrumb{font-size:9px;letter-spacing:1.1px;color:#9a9b8e;display:flex;align-items:center;gap:7px}
        .cl-header h1{font-size:21px;margin:7px 0 0;font-weight:700}
        .cl-header-right{display:flex;align-items:center;gap:19px}.cl-date{font-size:11px;color:#676b5d}.cl-date span{color:#a3a394;margin-left:5px;font-size:9px}
        .cl-icon-btn{width:36px;height:36px;border:1px solid #e8e5db;background:white;border-radius:9px;color:#666d5a;display:grid;place-items:center}
        .cl-content{padding:30px 36px 55px;max-width:1550px;margin:auto}
        .cl-welcome{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
        .cl-eyebrow{font-size:9px;letter-spacing:1.6px;color:#858a71;font-weight:700}
        .cl-welcome h2{font-size:23px;margin:10px 0 7px;letter-spacing:-.6px}.cl-welcome p,.cl-panel-head p{font-size:11px;color:#909185;margin:0}
        .cl-primary{height:38px;padding:0 15px;border:0;border-radius:7px;background:#59664b;color:white;display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:11px;font-weight:600}
        .cl-primary:hover{background:#414d39}
        .cl-secondary{height:34px;padding:0 12px;background:#fffefa;border:1px solid #e5e2d8;border-radius:7px;color:#5c6153;display:inline-flex;align-items:center;gap:6px;font-size:11px}
        .cl-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px;margin-bottom:19px}
        .cl-stat{background:#fffefa;border:1px solid #e9e5db;border-radius:10px;padding:19px 20px;min-width:0}
        .cl-stat-top{display:flex;justify-content:space-between;align-items:center;color:#838678;font-size:11px}.cl-stat-top svg{color:#788166}
        .cl-stat-value{font-size:29px;font-weight:700;margin:15px 0 8px;letter-spacing:-1px}.cl-stat-value small{font-size:12px;color:#888b7f;margin-left:5px;font-weight:400}
        .cl-stat-foot{font-size:10px;color:#9a9b90}
        .cl-grid-main{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:16px;margin-bottom:17px}
        .cl-panel{background:#fffefa;border:1px solid #e8e5db;border-radius:10px;padding:21px;margin-bottom:17px;min-width:0}
        .cl-panel-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:19px}
        .cl-panel-head h3{font-size:14px;margin:0 0 6px}.cl-panel-head>svg{color:#788166}
        .cl-text-btn{background:transparent;border:0;color:#777e63;font-size:10px;display:inline-flex;align-items:center;gap:3px}
        .cl-table-wrap{width:100%;overflow-x:auto}
        table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}
        th{font-size:9px;color:#98998e;background:#f8f7f1;padding:12px 11px;font-weight:600}
        td{font-size:10px;color:#565b50;padding:14px 11px;border-bottom:1px solid #efede5}
        td small.cl-sub{display:block;color:#9b9c90;margin-top:4px}
        .cl-time{font-weight:700;color:#687352}
        .cl-status{font-size:9px;font-weight:600;border-radius:20px;padding:5px 9px;display:inline-block;white-space:nowrap}
        .cl-status.green{background:#e9f0e5;color:#58704e}.cl-status.amber{background:#f6efdf;color:#9b7b40}.cl-status.blue{background:#e9eff1;color:#627e8b}
        .cl-alert-list>div{display:flex;align-items:center;gap:10px;padding:15px 0;border-bottom:1px solid #efede5}
        .cl-alert-list>div:last-child{border:0}
        .cl-alert-icon{width:33px;height:33px;border-radius:9px;display:grid;place-items:center;flex-shrink:0}
        .cl-alert-icon.amber{background:#f5efdf;color:#a1844b}.cl-alert-icon.green{background:#eaf0e5;color:#708461}.cl-alert-icon.blue{background:#edf0ed;color:#687d77}
        .cl-alert-list>div>div{flex:1}.cl-alert-list b{font-size:10px}.cl-alert-list small{display:block;font-size:9px;color:#96978b;margin-top:5px}
        .cl-workforce-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #efede5}
        .cl-avatar.nurse{background:#eae9dc;color:#647052}
        .cl-nurse-info{width:145px}.cl-nurse-info b{font-size:11px}.cl-nurse-info small{display:block;color:#98998d;font-size:9px;margin-top:5px}
        .cl-progress{flex:1;max-width:300px}.cl-progress>div:first-child{display:flex;justify-content:space-between;font-size:9px;color:#939489;margin-bottom:6px}.cl-progress b{color:#626a55}
        .cl-progress-track,.cl-mini-progress{height:5px;background:#eeece3;border-radius:5px;overflow:hidden}
        .cl-progress-track i,.cl-mini-progress i{height:100%;display:block;background:#8a9673;border-radius:5px}
        .cl-footer{border-top:1px solid #e6e3d9;padding:17px 36px;color:#999a8e;font-size:9px;display:flex;justify-content:space-between;gap:12px}
        .cl-footer span{letter-spacing:1px}
        .cl-toolbar{display:flex;gap:10px;margin-bottom:18px}
        .cl-search{height:37px;max-width:390px;flex:1;border:1px solid #e6e3d9;border-radius:7px;display:flex;align-items:center;gap:9px;padding:0 11px;color:#919386;background:white}
        .cl-search input{border:0;outline:0;background:transparent;width:100%;font-size:11px;color:#444}
        .cl-match-controls{background:#f7f6ef;border:1px solid #eae7dc;border-radius:9px;padding:17px;display:flex;align-items:center;gap:18px;margin-bottom:15px}
        .cl-match-controls label,.cl-modal label{font-size:10px;color:#777b6b;display:flex;flex-direction:column;gap:8px}
        .cl-match-controls select,.cl-modal select,.cl-modal input{height:37px;min-width:190px;border:1px solid #e4e1d7;border-radius:6px;background:white;padding:0 10px;color:#454a3d;font-size:11px}
        .cl-match-patient{display:flex;align-items:center;gap:14px;font-size:10px}.cl-match-patient span{color:#898b80}
        .cl-weight-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:9px;margin-bottom:22px}
        .cl-weight-grid>div{background:#f7f6f0;padding:12px;border-radius:7px}
        .cl-weight-grid small{display:block;color:#858778;font-size:9px;margin-bottom:7px}.cl-weight-grid b{font-size:15px}
        .cl-ai-tag{display:flex;gap:6px;align-items:center;background:#edf0e6;color:#697653;border-radius:20px;padding:7px 10px;font-size:9px;font-weight:700}
        .cl-match-list{display:flex;flex-direction:column;gap:9px}
        .cl-match-card{display:flex;align-items:center;gap:13px;border:1px solid #eae7de;border-radius:8px;padding:13px}
        .cl-match-details{flex:1;min-width:0}.cl-match-details>b{font-size:11px;display:flex;align-items:center;gap:7px}
        .cl-match-details small{display:block;font-size:9px;color:#929388;margin-top:6px}
        .cl-score{text-align:center;padding:0 12px}.cl-score b{font-size:23px;color:#657452}.cl-score small{display:block;font-size:8px;color:#929388}
        .cl-record-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .cl-record-card{padding:18px;border:1px solid #eae7de;border-radius:9px;display:flex;flex-direction:column;align-items:flex-start;gap:10px;color:#788269}
        .cl-record-card h3{font-size:13px;color:#44493e;margin:0}.cl-record-card p{font-size:10px;color:#929388;margin:0}
        .cl-record-top{display:flex;justify-content:space-between;width:100%}.cl-record-top span{font-size:10px}
        .cl-record-foot{width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:8px}
        .cl-mini-progress{width:55px;display:inline-block;vertical-align:middle;margin-right:6px}
        .cl-status-select{border:1px solid #e5e2d8;background:white;padding:6px;border-radius:5px;font-size:10px}
        .cl-settings-list>div{display:flex;justify-content:space-between;padding:17px 5px;border-bottom:1px solid #efede5;align-items:center}
        .cl-settings-list b{font-size:11px}.cl-settings-list small{display:block;color:#96978b;font-size:9px;margin-top:5px}
        .cl-muted{font-size:10px;color:#96978b;margin-top:20px}
        .cl-notice{margin:15px 36px 0;background:#edf2e8;border:1px solid #dce5d4;color:#5e704f;border-radius:8px;padding:12px 14px;display:flex;align-items:center;gap:9px;font-size:11px}
        .cl-notice button{margin-left:auto;border:0;background:transparent;color:inherit}
        .cl-modal-backdrop{position:fixed;inset:0;background:#242a2277;z-index:30;display:grid;place-items:center;padding:20px}
        .cl-modal{width:min(440px,100%);background:#fffefa;border-radius:13px;padding:25px;display:flex;flex-direction:column;gap:15px;box-shadow:0 20px 60px #0002}
        .cl-modal-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:5px}
        .cl-modal-head h2{font-size:17px;margin:0 0 6px}.cl-modal-head p{font-size:10px;color:#929388;margin:0}
        .cl-modal-head button{background:transparent;border:0;color:#777}
        .cl-modal label input,.cl-modal label select{width:100%}
        .cl-modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}
        @media(max-width:1000px){.cl-sidebar{width:210px}.cl-main{margin-left:210px;width:calc(100% - 210px)}.cl-content{padding:24px 20px}.cl-header{padding:0 20px}.cl-grid-main{grid-template-columns:1fr}.cl-stats{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:650px){.cl-sidebar{width:64px;padding:18px 8px}.cl-brand{padding:0 3px 25px}.cl-brand>div:last-child,.cl-center,.cl-nav-label,.cl-nav-item span,.cl-sidebar-bottom{display:none}.cl-nav-item{justify-content:center;padding:0}.cl-main{margin-left:64px;width:calc(100% - 64px)}.cl-content{padding:18px 12px}.cl-header{height:75px;padding:0 12px}.cl-header h1{font-size:17px}.cl-date{display:none}.cl-welcome{align-items:flex-start;gap:10px;flex-direction:column}.cl-welcome h2{font-size:18px}.cl-stats{gap:8px}.cl-stat{padding:13px}.cl-stat-value{font-size:23px}.cl-panel{padding:13px}.cl-record-grid{grid-template-columns:1fr}.cl-match-controls{align-items:flex-start;flex-direction:column}.cl-weight-grid{grid-template-columns:repeat(3,1fr)}.cl-match-card{flex-wrap:wrap}.cl-footer{padding:12px;font-size:8px;flex-direction:column}.cl-workforce-row{flex-wrap:wrap}.cl-progress{min-width:100px}}
      `}</style>
    </div>
  );
}

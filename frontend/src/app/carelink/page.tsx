"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowRight, Bell, BriefcaseBusiness, CalendarDays, Check,
  ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, ClipboardList,
  Clock3, FileText, Heart, HeartPulse, Home, Image as ImageIcon,
  MapPin, MessageCircle, Search, ShieldCheck, Stethoscope, UserRound,
  Users, Wallet, Building2, Upload, Plus, Filter, CheckCircle2, Menu,
  Settings, LogOut, Star, Phone, Paperclip, CircleAlert, CalendarCheck,
  BadgeCheck, ChartNoAxesCombined, Send, X
} from "lucide-react";

type Role = "center" | "nurse" | "family";
const patients = [
 {id:"P-101",name:"김정숙",age:82,grade:"장기요양 1등급",area:"광주 남구 봉선동",condition:"뇌졸중 후유증 · 보행 기능 저하",specialty:"재활 간호",nurse:"정수진",next:"오늘 09:00",status:"서비스 이용 중"},
 {id:"P-102",name:"박영희",age:76,grade:"장기요양 2등급",area:"광주 서구 화정동",condition:"당뇨 · 고혈압",specialty:"만성질환 관리",nurse:"김현아",next:"오늘 10:30",status:"서비스 이용 중"},
 {id:"P-103",name:"이순자",age:88,grade:"장기요양 1등급",area:"광주 북구 운암동",condition:"욕창 위험 · 피부 손상",specialty:"상처 간호",nurse:"박은정",next:"오늘 13:00",status:"서비스 이용 중"},
 {id:"P-104",name:"최명자",age:79,grade:"장기요양 3등급",area:"광주 남구 주월동",condition:"퇴행성 관절염",specialty:"기본 건강관리",nurse:"미배정",next:"배정 대기",status:"매칭 대기"},
 {id:"P-105",name:"정동수",age:84,grade:"장기요양 2등급",area:"광주 광산구 수완동",condition:"고관절 수술 후 회복",specialty:"재활 간호",nurse:"정수진",next:"오늘 15:00",status:"서비스 이용 중"},
];
const nurses = [
 {id:"N-01",name:"정수진",specialty:"재활 간호",career:12,patients:2,visits:2,load:78,verify:"검증 완료",area:"광주 남구·서구"},
 {id:"N-02",name:"김현아",specialty:"만성질환 관리",career:9,patients:1,visits:1,load:46,verify:"검증 완료",area:"광주 서구·북구"},
 {id:"N-03",name:"박은정",specialty:"상처 간호",career:15,patients:1,visits:1,load:62,verify:"검증 완료",area:"광주 북구"},
 {id:"N-04",name:"이수진",specialty:"재활 간호",career:7,patients:0,visits:0,load:25,verify:"자격 확인 중",area:"광주 남구·광산구"},
];
const visits = [
 {time:"09:00",patient:"김정숙",nurse:"정수진",type:"재활 간호",status:"방문 완료",duration:"50분"},
 {time:"10:30",patient:"박영희",nurse:"김현아",type:"만성질환 관리",status:"방문 중",duration:"예정 40분"},
 {time:"13:00",patient:"이순자",nurse:"박은정",type:"상처 간호",status:"방문 예정",duration:"예정 60분"},
 {time:"15:00",patient:"정동수",nurse:"정수진",type:"재활 간호",status:"방문 예정",duration:"예정 50분"},
];
const jobs = [
 {id:"JOB-2401",title:"방문간호사 모집 · 재활 간호",center:"늘봄 방문간호센터",area:"광주 남구·서구",pay:"방문 건별 협의",career:"경력 3년 이상",schedule:"주 3일 / 협의 가능",posted:"오늘 등록",tags:["재활 간호","방문간호","파트타임"]},
 {id:"JOB-2398",title:"상처·욕창 전문 방문간호사",center:"햇살 재가간호센터",area:"광주 북구",pay:"건별 45,000원부터",career:"상처 간호 경력 우대",schedule:"평일 오전 중심",posted:"1일 전",tags:["상처 간호","욕창 관리"]},
 {id:"JOB-2392",title:"만성질환 관리 방문간호사",center:"온유 방문간호센터",area:"광주 서구",pay:"면접 후 결정",career:"경력 2년 이상",schedule:"주 2~4일",posted:"2일 전",tags:["만성질환","혈압·혈당"]},
];
const record = {
 date:"2026년 12월 22일 (월)",time:"09:00–09:50",nurse:"정수진 간호사",patient:"김정숙 어르신",
 summary:"하지 근력 저하 및 보행 불안정 상태 확인. 계획된 하지 관절 가동범위 운동과 기립·균형 훈련을 시행함.",
 vitals:[["혈압","138/82 mmHg"],["맥박","76회/분"],["체온","36.5℃"],["산소포화도","97%"]],
 actions:["하지 관절 가동범위 운동 10회 × 2세트","침상에서 앉기 및 기립 훈련","보행 보조기 사용 상태 및 낙상 위험 확인","운동 후 어지럼증·통증 여부 재평가"],
 advice:"운동 직후 피로감이 있어 무리한 단독 보행을 피하도록 안내함. 이동 시 보호자 부축 및 보행 보조기 사용을 재교육함.",
 next:"12월 24일(수) 09:00 · 하지 근력 및 보행 안정성 재평가"
};
function Pill({children,tone="sage"}:{children:React.ReactNode;tone?:string}){return <span className={`pill ${tone}`}>{children}</span>}
function Metric({label,value,sub,icon:Icon}:{label:string;value:string;sub:string;icon:any}){return <article className="metric"><div className="metric-top"><span>{String(label)}</span><i><Icon size={18}/></i></div><strong>{value}</strong><small>{sub}</small></article>}
export default function CarelinkPage(){
 const [role,setRole]=useState<Role>("center");
 const [tab,setTab]=useState("home");
 const [notice,setNotice]=useState("");
 const [search,setSearch]=useState("");
 const [selectedDate,setSelectedDate]=useState(22);
 const [month,setMonth]=useState(12);
 const [applied,setApplied]=useState<string[]>([]);
 const [expanded,setExpanded]=useState("record");
 const [mobileMenu,setMobileMenu]=useState(false);
 const menus = useMemo(()=> role==="center" ? [
  ["홈","home",Home],["환자·보호자","patients",Users],["간호 인력","staff",Stethoscope],["채용·지원자","recruit",BriefcaseBusiness],["방문 일정","calendar",CalendarDays],["간호 기록","records",ClipboardList],["문서 보관함","documents",FileText],["센터 구독","billing",Wallet],["운영 리포트","reports",ChartNoAxesCombined]
 ] : role==="nurse" ? [
  ["내 홈","home",Home],["채용공고 찾기","jobs",Search],["지원 현황","applications",ClipboardCheck],["내 프로필·자격","profile",BadgeCheck],["내 환자","my-patients",Users],["방문 일정","calendar",CalendarDays],["간호 기록","records",ClipboardList],["방문 실적·정산","income",Wallet]
 ] : [
  ["홈","home",Home],["간호사 찾기","find-nurse",Search],["방문 신청·일정","calendar",CalendarDays],["방문 간호 기록","records",ClipboardList],["건강 정보","health",HeartPulse],["상담·문의","messages",MessageCircle]
 ],[role]);
 const notify=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(""),2800)};
 const switchRole=(r:Role)=>{setRole(r);setTab("home");setMobileMenu(false);setNotice(r==="center"?"센터 관리자 화면으로 전환했습니다.":r==="nurse"?"간호사 전용 서비스로 전환했습니다.":"보호자 전용 서비스로 전환했습니다.")};
 const heading: string = String(menus.find(m=>m[1]===tab)?.[0] ?? "홈");
 const filteredJobs=jobs.filter(j=>(j.title+j.area+j.tags.join(" ")).toLowerCase().includes(search.toLowerCase()));
 const todayVisits=visits.filter(v=>role==="nurse"?v.nurse==="정수진":true);
 const dateVisits=selectedDate===22?todayVisits:[];
 const days=Array.from({length:31},(_,i)=>i+1);
 return <main className="app">
  <aside className={`sidebar ${mobileMenu?"open":""}`}>
   <button style={{background:"transparent",border:0,color:"inherit",cursor:"pointer",textAlign:"left"}} className="brand" type="button" aria-label="현재 계정 홈으로 이동" onClick={()=>{setTab("home");setNotice("");setSearch("");setMobileMenu(false);}}><span className="brandmark"><HeartPulse size={22}/></span><span><b>CARELINK</b><small>{role==="center"?"CARE CENTER":role==="nurse"?"CARE NURSE":"CARE FAMILY"}</small></span></button>
   <div className="rolebox"><small>현재 이용 공간</small><b>{role==="center"?"늘봄 방문간호센터":role==="nurse"?"정수진 간호사":"김정숙 어르신 가족"}</b><span>{role==="center"?"센터 관리자":role==="nurse"?"방문간호사 · 재활 전문":"보호자 계정"}</span></div>
   <div className="navlabel">SERVICE MENU</div>
   <nav>{menus.map(([label,key,Icon]:any)=><button key={key} className={tab===key?"active":""} onClick={()=>{setTab(key);setMobileMenu(false)}}><Icon size={17}/><span>{String(label)}</span>{key==="jobs"&&<em>NEW</em>}</button>)}</nav>
   <div className="sidebar-bottom"><button onClick={()=>notify("계정 설정은 데모 화면입니다.")}><Settings size={16}/> 계정 설정</button><div className="user"><div className="avatar">{role==="center"?"관":role==="nurse"?"정":"김"}</div><span><b>{role==="center"?"센터 관리자":role==="nurse"?"정수진 간호사":"김정숙 어르신 보호자"}</b><small>DEMO ACCOUNT</small></span></div></div>
  </aside>
  <section className="content">
   <header className="topbar"><button className="mobile-toggle" onClick={()=>setMobileMenu(!mobileMenu)}><Menu/></button><div className="crumb">CARELINK <ChevronRight size={13}/> {heading}</div><div className="top-actions"><span className="secure"><ShieldCheck size={14}/> DEMO WORKSPACE</span><button className="iconbtn" onClick={()=>notify("새 알림이 없습니다.")}><Bell size={17}/></button><div className="role-switch"><span>미리보기 역할</span><select value={role} onChange={e=>switchRole(e.target.value as Role)}><option value="center">센터 관리자</option><option value="nurse">방문간호사</option><option value="family">환자·보호자</option></select></div></div></header>
   <div className="page">
    {role==="center"&&tab==="home"&&<><div className="pagehead"><div><span className="eyebrow">CENTER OPERATIONS · 2026.12.22</span><h1>센터 운영 현황을 확인하세요.</h1><p>환자 케어, 간호 인력, 방문 일정과 채용 업무를 통합 관리합니다.</p></div><button className="primary" onClick={()=>setTab("patients")}><Plus size={16}/> 환자 등록</button></div>
     <div className="metrics"><Metric label="등록 환자" value="5명" sub="센터 관리 환자" icon={Users}/><Metric label="활동 간호사" value="4명" sub="자격 검증 완료 3명" icon={Stethoscope}/><Metric label="오늘 방문" value="4건" sub="완료 1 · 진행 1 · 예정 2" icon={CalendarCheck}/><Metric label="채용 지원" value="8건" sub="검토 대기 3건" icon={BriefcaseBusiness}/></div>
     <div className="twocol"><section className="panel"><div className="panelhead"><div><h2>오늘 방문 일정</h2><p>담당 간호사별 방문 수행 현황</p></div><button className="textbtn" onClick={()=>setTab("calendar")}>전체 일정 <ArrowRight size={14}/></button></div><VisitTable data={visits}/></section><section className="panel"><div className="panelhead"><div><h2>센터 운영 확인</h2><p>관리자 확인이 필요한 업무</p></div><CircleAlert size={18}/></div><div className="todo" onClick={()=>setTab("recruit")}><BriefcaseBusiness/><span><b>채용 지원자 검토</b><small>신규 지원 3건의 이력서를 확인하세요.</small></span><ChevronRight/></div><div className="todo" onClick={()=>setTab("staff")}><ShieldCheck/><span><b>간호사 자격 검증</b><small>자격 확인 중인 인력 1명</small></span><ChevronRight/></div><div className="todo" onClick={()=>setTab("documents")}><FileText/><span><b>문서 관리</b><small>지시서·동의서 만료 여부 확인</small></span><ChevronRight/></div></section></div>
     <section className="panel"><div className="panelhead"><div><h2>간호 인력 및 담당 환자 현황</h2><p>간호사별 배정 환자 수와 일정 부하를 확인합니다.</p></div><button className="textbtn" onClick={()=>setTab("staff")}>인력 관리 <ArrowRight size={14}/></button></div><StaffTable/></section>
    </>}
    {role==="center"&&tab==="patients"&&<><PageHead eyebrow="PATIENT & FAMILY MANAGEMENT" title="환자·보호자 관리" desc="센터에 등록된 수급자와 보호자, 서비스 계약 및 급여 관련 문서를 관리합니다."/><div className="toolbar"><div className="search"><Search size={16}/><input placeholder="환자명, 주소, 전문 분야 검색" value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="secondary" onClick={()=>notify("환자 등록 양식을 열었습니다.")}><Plus size={15}/> 환자 등록</button></div><div className="patientgrid">{patients.filter(p=>(p.name+p.area+p.specialty).includes(search)).map(p=><article className="patientcard" key={p.id}><div className="patienttop"><div className="avatar large">{p.name[0]}</div><Pill tone={p.status.includes("대기")?"amber":"sage"}>{p.status}</Pill></div><h3>{p.name} 어르신 <small>{p.age}세 · {p.grade}</small></h3><p>{p.condition}</p><div className="patientmeta"><span><MapPin size={13}/>{p.area}</span><span><Stethoscope size={13}/>{p.specialty}</span></div><div className="patientfoot"><span>담당 간호사 <b>{p.nurse}</b></span><button className="textbtn" onClick={()=>{setSelectedDate(22);setTab("records")}}>상세 보기 <ArrowRight size={13}/></button></div></article>)}</div></>}
    {role==="center"&&tab==="staff"&&<><PageHead eyebrow="NURSING WORKFORCE" title="간호 인력 관리" desc="간호사별 자격 검증, 전문 분야, 담당 환자와 방문 업무량을 관리합니다."/><div className="metrics compact"><Metric label="등록 간호사" value="4명" sub="활동 3명 · 검증 대기 1명" icon={Users}/><Metric label="담당 환자" value="4명" sub="간호사별 배정 현황" icon={Heart}/><Metric label="오늘 방문 배정" value="4건" sub="중복 일정 확인 완료" icon={CalendarDays}/></div><section className="panel"><StaffTable detailed/></section></>}
    {role==="center"&&tab==="recruit"&&<><PageHead eyebrow="RECRUITMENT MANAGEMENT" title="채용 및 지원자 관리" desc="센터가 게시한 구인공고와 지원자의 자격·경력·희망 근무 조건을 검토합니다."/><div className="metrics compact"><Metric label="게시 중 공고" value="3건" sub="모집 중 2 · 마감 예정 1" icon={BriefcaseBusiness}/><Metric label="신규 지원" value="8명" sub="미열람 3명" icon={Users}/><Metric label="면접 제안" value="2건" sub="응답 대기" icon={MessageCircle}/></div><section className="panel"><div className="panelhead"><div><h2>최근 지원자</h2><p>지원자의 이력과 자격 검증 상태</p></div><button className="primary" onClick={()=>notify("새 구인공고 작성 화면을 준비했습니다.")}><Plus size={15}/> 공고 등록</button></div>{["윤서영 · 재활 간호 · 경력 8년","한지민 · 상처 간호 · 경력 11년","김다은 · 만성질환 관리 · 경력 6년"].map((v,i)=><div className="applicant" key={v}><div className="avatar">{v[0]}</div><div><b>{v}</b><small>희망 지역: 광주 남구 · 자격 서류 제출 완료</small></div><Pill tone={i===0?"amber":"sage"}>{i===0?"검토 대기":"서류 확인"}</Pill><button className="secondary" onClick={()=>openApplicantResume(i)}>이력서 보기</button></div>)}</section></>}
    {role==="center"&&tab==="calendar"&&<CalendarPanel selected={selectedDate} setSelected={setSelectedDate} month={month} setMonth={setMonth} data={visits}/>}
    {role==="center"&&tab==="records"&&<RecordsPanel/>}
    {role==="center"&&tab==="documents"&&<DocumentsPanel notify={notify}/>}
    {role==="center"&&tab==="billing"&&<BillingPanel notify={notify}/>}
    {role==="center"&&tab==="reports"&&<ReportsPanel/>}

    {role==="nurse"&&tab==="home"&&<><div className="pagehead"><div><span className="eyebrow">NURSE WORKSPACE · PERSONAL</span><h1>정수진 간호사님, 오늘 일정입니다.</h1><p>나의 채용 활동, 담당 환자와 방문 업무를 한곳에서 확인하세요.</p></div><button className="primary" onClick={()=>setTab("jobs")}><Search size={16}/> 구인공고 찾기</button></div><div className="metrics"><Metric label="담당 환자" value="2명" sub="현재 배정된 환자" icon={Heart}/><Metric label="오늘 방문" value="2건" sub="완료 1 · 예정 1" icon={CalendarDays}/><Metric label="지원 현황" value="3건" sub="검토 중 2 · 면접 1" icon={ClipboardCheck}/><Metric label="이번 달 방문 실적" value="26건" sub="전월 대비 +4건" icon={ChartNoAxesCombined}/></div><div className="twocol"><section className="panel"><div className="panelhead"><div><h2>오늘 나의 방문 일정</h2><p>내게 배정된 환자만 표시됩니다.</p></div><button className="textbtn" onClick={()=>setTab("calendar")}>일정 전체 <ArrowRight size={14}/></button></div><VisitTable data={visits.filter(v=>v.nurse==="정수진")}/></section><section className="panel"><div className="panelhead"><div><h2>나에게 맞는 채용공고</h2><p>전문 분야·지역·경력 기준 추천</p></div><Pill>추천 3건</Pill></div>{jobs.slice(0,2).map(j=><div className="jobmini" key={j.id}><b>{j.title}</b><small>{j.center} · {j.area}</small><span>{j.pay}</span><button className="textbtn" onClick={()=>setTab("jobs")}>공고 확인 <ArrowRight size={13}/></button></div>)}</section></div><section className="panel"><div className="panelhead"><div><h2>나의 담당 환자</h2><p>배정된 환자의 방문 및 간호 기록에 접근할 수 있습니다.</p></div><button className="textbtn" onClick={()=>setTab("my-patients")}>전체 보기 <ArrowRight size={14}/></button></div><PatientTable data={patients.filter(p=>p.nurse==="정수진")}/></section></>}
    {role==="nurse"&&tab==="jobs"&&<><PageHead eyebrow="NURSE CAREER MARKET" title="방문간호 구인공고" desc="전문 분야, 활동 지역, 근무 일정과 보상 조건을 비교하고 나에게 맞는 공고에 지원하세요."/><div className="toolbar"><div className="search"><Search size={16}/><input placeholder="전문 분야, 지역, 센터명 검색" value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="secondary" onClick={()=>notify("전문 분야와 지역 필터를 적용할 수 있습니다.")}><Filter size={15}/> 필터</button></div><div className="joblist">{filteredJobs.map(j=><article className="jobcard" key={j.id}><div className="jobhead"><div><span className="eyebrow">{j.id} · {j.posted}</span><h2>{j.title}</h2><p>{j.center}</p></div><Pill tone="sage">모집 중</Pill></div><div className="jobfacts"><span><MapPin size={14}/>{j.area}</span><span><Clock3 size={14}/>{j.schedule}</span><span><BadgeCheck size={14}/>{j.career}</span></div><div className="jobpay"><b>{j.pay}</b><div>{j.tags.map(t=><Pill key={t}>{t}</Pill>)}</div></div><div className="jobfoot"><small>센터 상세 및 근무 조건 확인 후 지원할 수 있습니다.</small><button className={applied.includes(j.id)?"secondary":"primary"} onClick={()=>{setApplied(a=>a.includes(j.id)?a.filter(x=>x!==j.id):[...a,j.id]);notify(applied.includes(j.id)?"지원 취소 처리했습니다.":"지원서가 제출되었습니다. 데모 데이터입니다.")}}>{applied.includes(j.id)?"지원 취소":"지원하기"} <ArrowRight size={14}/></button></div></article>)}</div></>}
    {role==="nurse"&&tab==="applications"&&<><PageHead eyebrow="MY APPLICATIONS" title="지원 현황" desc="내가 지원한 공고의 검토·면접·채용 상태를 확인합니다."/><section className="panel">{[...jobs.slice(0,2)].map((j,i)=><div className="applicant" key={j.id}><div className="avatar"><BriefcaseBusiness size={17}/></div><div><b>{j.title}</b><small>{j.center} · 지원일 2026.12.{20-i}</small></div><Pill tone={i===0?"amber":"sage"}>{i===0?"서류 검토 중":"면접 제안"}</Pill><button className="secondary" onClick={()=>notify("지원 상세 내역입니다.")}>상세</button></div>)}</section></>}
    {role==="nurse"&&tab==="profile"&&<><PageHead eyebrow="PROFESSIONAL PROFILE" title="내 전문 프로필 및 자격" desc="센터가 확인할 수 있는 경력·전문 분야·자격 정보를 관리합니다."/><section className="panel profile"><div className="profilehero"><div className="avatar huge">정</div><div><h2>정수진 간호사</h2><p>방문간호사 · 재활 간호 전문 · 경력 12년</p><Pill>자격 검증 완료</Pill></div><button className="secondary" onClick={()=>notify("프로필 수정 모드입니다.")}>프로필 수정</button></div><div className="detailgrid"><Info label="면허 종류" value="간호사 면허"/><Info label="전문 분야" value="재활 간호 · 노인 간호"/><Info label="활동 지역" value="광주 남구·서구"/><Info label="희망 근무" value="주 3~4일 · 협의 가능"/><Info label="총 경력" value="12년 4개월"/><Info label="희망 보상" value="방문 건별 협의"/></div><h3>제출 서류</h3><DocRow name="간호사 면허증" status="검증 완료"/><DocRow name="경력 증명서" status="검증 완료"/><DocRow name="교육 이수 확인서" status="확인 대기"/></section></>}
    {role==="nurse"&&tab==="my-patients"&&<><PageHead eyebrow="MY ASSIGNED PATIENTS" title="담당 환자" desc="본인에게 배정된 환자만 조회할 수 있습니다. 다른 간호사의 환자 정보는 표시되지 않습니다."/><PatientTable data={patients.filter(p=>p.nurse==="정수진")}/></>}
    {role==="nurse"&&tab==="calendar"&&<CalendarPanel selected={selectedDate} setSelected={setSelectedDate} month={month} setMonth={setMonth} data={visits.filter(v=>v.nurse==="정수진")}/>}
    {role==="nurse"&&tab==="records"&&<RecordsPanel nurseMode/>}
    {role==="nurse"&&tab==="income"&&<><PageHead eyebrow="VISIT PERFORMANCE & PAY" title="방문 실적 및 정산" desc="완료된 방문 건수와 센터별 정산 내역을 확인합니다."/><div className="metrics"><Metric label="이번 달 완료 방문" value="26건" sub="12월 1일–22일" icon={CheckCircle2}/><Metric label="정산 예정 금액" value="1,170,000원" sub="확정 전 시연 금액" icon={Wallet}/><Metric label="정산 예정일" value="12월 31일" sub="센터 정책에 따라 변경 가능" icon={CalendarDays}/></div><section className="panel"><h2>최근 방문 정산 내역</h2><VisitTable data={visits.filter(v=>v.nurse==="정수진")}/><p className="muted">표시 금액은 데모 예시이며 실제 급여·세금 계산 및 송금과 연결되지 않습니다.</p></section></>}

    {role==="family"&&tab==="home"&&<><div className="familyhero"><span className="eyebrow">MY FAMILY CARE</span><h1>김정숙 어르신 보호자님,<br/>오늘의 돌봄 현황입니다.</h1><p>보호자 계정은 연결된 어르신 한 분의 정보만 확인할 수 있습니다.</p><div className="familyactions"><button className="primary" onClick={()=>setTab("calendar")}><CalendarDays size={16}/> 방문 일정 확인</button><button className="secondary" onClick={()=>setTab("find-nurse")}><Search size={16}/> 간호사 찾기</button></div></div><div className="metrics"><Metric label="최근 방문" value="오늘 09:00" sub="정수진 간호사 · 방문 완료" icon={CheckCircle2}/><Metric label="다음 방문" value="12월 24일" sub="수요일 오전 09:00" icon={CalendarDays}/><Metric label="최근 간호 기록" value="1건" sub="오늘 기록 등록 완료" icon={ClipboardList}/></div><div className="twocol"><section className="panel"><div className="panelhead"><div><h2>오늘 방문 결과</h2><p>2026년 12월 22일 · 정수진 간호사</p></div><Pill>방문 완료</Pill></div><div className="visit-result"><div className="result-icon"><HeartPulse size={23}/></div><div><b>재활 간호 방문이 완료되었습니다.</b><p>하지 근력 및 보행 안정성을 확인하고 재활 운동을 진행했습니다.</p><button className="textbtn" onClick={()=>setTab("records")}>상세 간호 기록 보기 <ArrowRight size={14}/></button></div></div></section><section className="panel"><h2>어르신 건강 요약</h2><div className="healthline"><span>장기요양 등급</span><b>1등급</b></div><div className="healthline"><span>주요 관리 항목</span><b>재활·보행 기능</b></div><div className="healthline"><span>담당 간호사</span><b>정수진 간호사</b></div><div className="healthline"><span>다음 방문</span><b>12.24 (수) 09:00</b></div></section></div><section className="panel"><div className="panelhead"><div><h2>최근 간호 기록</h2><p>방문 후 간호사가 등록한 기록과 조치 사항</p></div><button className="textbtn" onClick={()=>setTab("records")}>전체 기록 <ArrowRight size={14}/></button></div><RecordSummary/></section></>}
    {role==="family"&&tab==="find-nurse"&&<><PageHead eyebrow="FIND A NURSE" title="방문간호사 찾기" desc="어르신의 건강 관리 분야와 거주 지역에 맞는 간호사를 확인하고 상담을 신청하세요."/><div className="joblist">{nurses.slice(0,3).map(n=><article className="jobcard" key={n.id}><div className="jobhead"><div><h2>{n.name} 간호사</h2><p>{n.specialty} · 경력 {n.career}년</p></div><Pill>자격 검증 완료</Pill></div><div className="jobfacts"><span><MapPin size={14}/>{n.area}</span><span><Star size={14}/>전문 분야 인증 정보 확인</span></div><div className="jobfoot"><small>상담 후 방문 가능 일정과 서비스 범위를 확정합니다.</small><button className="primary" onClick={()=>notify(`${n.name} 간호사 상담 신청이 접수되었습니다. (데모)`)}>상담 신청 <ArrowRight size={14}/></button></div></article>)}</div></>}
    {role==="family"&&tab==="calendar"&&<CalendarPanel selected={selectedDate} setSelected={setSelectedDate} month={month} setMonth={setMonth} data={visits.filter(v=>v.patient==="김정숙")}/>}
    {role==="family"&&tab==="records"&&<RecordsPanel familyMode/>}
    {role==="family"&&tab==="health"&&<><PageHead eyebrow="HEALTH SUMMARY" title="김정숙 어르신 건강 정보" desc="보호 대상 어르신 한 분의 건강 및 방문간호 관련 정보를 확인합니다."/><section className="panel"><div className="detailgrid"><Info label="성함" value="김정숙 어르신"/><Info label="연령" value="82세"/><Info label="장기요양 등급" value="1등급"/><Info label="주요 관리 분야" value="재활 간호"/><Info label="담당 간호사" value="정수진 간호사"/><Info label="보호자 관계" value="딸"/></div><h3>최근 건강 상태</h3><p className="muted">뇌졸중 후유증으로 하지 근력 저하가 있어 보행 기능과 낙상 위험을 지속적으로 관찰하고 있습니다.</p></section></>}
    {role==="family"&&tab==="messages"&&<><PageHead eyebrow="CARE SUPPORT" title="상담 및 문의" desc="센터에 방문 일정이나 돌봄 서비스 관련 문의를 남길 수 있습니다."/><section className="panel"><textarea className="messagebox" placeholder="센터에 전달할 문의 내용을 입력하세요."/><button className="primary" onClick={()=>notify("문의가 접수되었습니다. (데모)") }><Send size={15}/> 문의 보내기</button></section></>}
    <footer>CARELINK · VISITING NURSING CARE PLATFORM <span>시연용 데이터이며 실제 의료 판단 및 급여 청구에 사용되지 않습니다.</span></footer>
   </div>
  </section>
  {notice&&<div className="toast"><CheckCircle2 size={16}/>{notice}</div>}
  <style jsx global>{`
   *{box-sizing:border-box}body{margin:0;background:#f5f3eb;color:#343b31;font-family:Arial,"Noto Sans KR",sans-serif}.app{min-height:100vh;display:flex}.sidebar{width:244px;position:fixed;inset:0 auto 0 0;background:#30392f;color:#e9eadf;padding:22px 15px;display:flex;flex-direction:column;z-index:20}.brand{display:flex;align-items:center;gap:11px;background:none;border:0;color:#fff;text-align:left;padding:3px 7px 23px;cursor:pointer}.brandmark{width:40px;height:40px;background:#e9eadb;color:#647153;border-radius:12px;display:grid;place-items:center}.brand b{font-size:19px;letter-spacing:1.3px;display:block}.brand small{display:block;font-size:9px;letter-spacing:1.6px;color:#b6bba8;margin-top:4px}.rolebox{background:#424b3e;border:1px solid #56604d;border-radius:10px;padding:13px;margin:2px 0 27px}.rolebox small,.rolebox b,.rolebox span{display:block}.rolebox small{font-size:9px;color:#b8bea9;margin-bottom:8px}.rolebox b{font-size:12px}.rolebox span{font-size:10px;color:#c3c7b8;margin-top:5px}.navlabel{font-size:9px;letter-spacing:1.5px;color:#aab19e;margin:0 8px 10px}.sidebar nav{display:grid;gap:4px}.sidebar nav button,.sidebar-bottom>button{display:flex;align-items:center;gap:12px;padding:11px 10px;background:transparent;border:0;color:#d2d7ca;border-radius:7px;text-align:left;font-size:12px;cursor:pointer}.sidebar nav button.active{background:#e8e8d9;color:#3e4937;font-weight:700}.sidebar nav button em{font-size:8px;font-style:normal;background:#89946f;color:white;padding:3px 5px;border-radius:4px;margin-left:auto}.sidebar-bottom{margin-top:auto;border-top:1px solid #515a4d;padding-top:14px}.user{display:flex;align-items:center;gap:9px;margin-top:13px;padding:4px}.user b,.user small{display:block}.user b{font-size:11px}.user small{font-size:9px;color:#b8bea9;margin-top:4px}.avatar{width:34px;height:34px;border-radius:50%;background:#e9eadc;color:#697655;display:grid;place-items:center;font-weight:700;flex:none}.content{margin-left:244px;width:calc(100% - 244px);min-height:100vh}.topbar{height:66px;background:#fffefa;border-bottom:1px solid #e8e5db;display:flex;align-items:center;justify-content:space-between;padding:0 34px;position:sticky;top:0;z-index:10}.crumb{font-size:11px;color:#78806e;display:flex;align-items:center;gap:9px}.top-actions{display:flex;align-items:center;gap:15px}.secure{font-size:9px;color:#71805f;display:flex;gap:5px;align-items:center}.iconbtn,.mobile-toggle{border:1px solid #e8e6dd;background:#fffefa;border-radius:8px;padding:8px;color:#59654b}.role-switch{display:flex;align-items:center;gap:8px;font-size:9px;color:#858b7a}.role-switch select{border:1px solid #dedfd3;border-radius:7px;background:#fffefa;padding:8px;color:#46513e;font-size:11px}.mobile-toggle{display:none}.page{max-width:1500px;margin:0 auto;padding:30px 34px}.pagehead{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:23px}.eyebrow{font-size:9px;letter-spacing:1.6px;color:#8a9278;font-weight:700}.pagehead h1,.familyhero h1{font-size:26px;letter-spacing:-.8px;margin:9px 0;color:#353e31}.pagehead p,.familyhero p{font-size:12px;color:#858a7b;margin:0;line-height:1.7}.primary,.secondary{border-radius:7px;padding:10px 14px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:7px;cursor:pointer}.primary{background:#657451;border:1px solid #657451;color:white}.secondary{background:#fffefa;border:1px solid #dedfd3;color:#59654b}.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:18px}.metrics.compact{grid-template-columns:repeat(3,minmax(0,1fr))}.metric{background:#fffefa;border:1px solid #e7e4d9;border-radius:10px;padding:17px 18px;min-height:116px}.metric-top{display:flex;justify-content:space-between;align-items:center;color:#858b7a;font-size:10px}.metric-top i{font-style:normal;color:#778466}.metric strong{display:block;font-size:25px;margin:9px 0 4px;color:#3d4638}.metric small{font-size:9px;color:#929687}.twocol{display:grid;grid-template-columns:1.35fr .9fr;gap:15px;margin-bottom:17px}.panel{background:#fffefa;border:1px solid #e7e4d9;border-radius:10px;padding:19px;margin-bottom:17px;min-width:0}.panel h2{font-size:14px;margin:0;color:#414a3b}.panel>h3,.panel h3{font-size:13px;color:#4b5542}.panelhead{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:17px}.panelhead p{font-size:10px;color:#929687;margin:5px 0 0}.textbtn{display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;color:#687654;font-size:10px;font-weight:700;cursor:pointer}.visit-table{width:100%;border-collapse:collapse}.visit-table th{text-align:left;background:#f6f5ef;color:#929687;font-size:9px;padding:10px}.visit-table td{border-bottom:1px solid #eeece4;padding:12px 10px;font-size:10px;color:#58604f}.visit-table td:first-child{font-weight:700;color:#59684a}.pill{display:inline-flex;border-radius:20px;padding:5px 8px;background:#edf0e6;color:#667650;font-size:9px;white-space:nowrap}.pill.amber{background:#f5eee0;color:#9b7b46}.pill.sage{background:#e9efe8;color:#657c68}.pill.blue{background:#e8eef0;color:#637d88}.todo{display:flex;align-items:center;gap:12px;padding:14px 3px;border-bottom:1px solid #efede6;cursor:pointer;color:#788469}.todo span{flex:1}.todo b,.todo small{display:block}.todo b{font-size:11px;color:#4b5542}.todo small{font-size:9px;color:#929687;margin-top:5px}.staffrow,.applicant{display:grid;grid-template-columns:35px 1.4fr .7fr .7fr 1.2fr auto;align-items:center;gap:12px;padding:13px 4px;border-bottom:1px solid #efede6}.staffrow b,.staffrow small,.applicant b,.applicant small{display:block}.staffrow b,.applicant b{font-size:11px}.staffrow small,.applicant small{font-size:9px;color:#929687;margin-top:4px}.staffbar{height:6px;background:#eceee5;border-radius:9px;overflow:hidden}.staffbar i{display:block;height:100%;background:#879575;border-radius:9px}.patientgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.patientcard{background:#fffefa;border:1px solid #e7e4d9;border-radius:10px;padding:17px}.patienttop{display:flex;align-items:center;justify-content:space-between}.avatar.large{width:42px;height:42px}.patientcard h3{font-size:14px;margin:13px 0 5px}.patientcard h3 small{font-size:10px;color:#929687;font-weight:400}.patientcard p{font-size:10px;color:#7e8574}.patientmeta{display:grid;gap:7px;margin:14px 0;color:#7b846d;font-size:10px}.patientmeta span,.jobfacts span{display:flex;align-items:center;gap:6px}.patientfoot{border-top:1px solid #efede6;padding-top:12px;display:flex;justify-content:space-between;font-size:9px;color:#8b907f}.patientfoot b{color:#59654b}.toolbar{display:flex;gap:10px;margin-bottom:17px}.search{height:38px;max-width:420px;flex:1;display:flex;align-items:center;gap:8px;background:#fffefa;border:1px solid #e5e3d9;border-radius:7px;padding:0 11px;color:#8a9278}.search input{border:0;outline:0;background:transparent;width:100%;font-size:11px}.joblist{display:grid;gap:13px}.jobcard{background:#fffefa;border:1px solid #e6e4da;border-radius:10px;padding:19px}.jobhead{display:flex;justify-content:space-between;gap:15px}.jobhead h2{font-size:15px;margin:7px 0}.jobhead p{font-size:10px;color:#8b907f;margin:0}.jobfacts{display:flex;flex-wrap:wrap;gap:22px;margin:17px 0;color:#737d68;font-size:10px}.jobpay{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #efede6;padding-top:13px}.jobpay>b{font-size:12px;color:#4b5542}.jobpay>div{display:flex;gap:5px}.jobfoot{display:flex;align-items:center;justify-content:space-between;margin-top:15px}.jobfoot small{font-size:9px;color:#929687}.jobmini{padding:13px 0;border-bottom:1px solid #efede6}.jobmini b,.jobmini small,.jobmini span{display:block}.jobmini b{font-size:11px}.jobmini small,.jobmini span{font-size:9px;color:#8a907f;margin-top:5px}.jobmini .textbtn{margin-top:7px;padding:0}.applicant{grid-template-columns:35px 1fr auto auto}.calendarwrap{display:grid;grid-template-columns:1.1fr .9fr;gap:15px}.calgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.calday{min-height:78px;background:#faf9f4;border:1px solid #efede5;border-radius:6px;padding:7px;text-align:left;cursor:pointer;color:#535e48}.calday.selected{border:2px solid #879575;background:#f0f2e9}.calday small{display:block;font-size:9px}.calday em{display:block;font-style:normal;font-size:8px;color:#879575;margin-top:8px}.calhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}.calhead button{border:1px solid #e5e3d9;background:#fff;border-radius:6px;padding:6px;color:#687654}.agenda{border-bottom:1px solid #efede6;padding:14px 0;display:grid;grid-template-columns:55px 1fr auto;gap:10px;align-items:center}.agenda b{font-size:11px}.agenda small{display:block;font-size:9px;color:#929687;margin-top:4px}.recordhero{display:flex;justify-content:space-between;align-items:flex-start;gap:15px}.recordhero h2{font-size:17px}.vitals{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:17px 0}.vital{background:#f6f5ef;border-radius:8px;padding:12px}.vital small,.vital b{display:block}.vital small{font-size:9px;color:#8d9383}.vital b{font-size:16px;margin-top:7px;color:#4e5b43}.recordsection{border-top:1px solid #efede6;padding:15px 0}.recordsection h3{font-size:12px;margin:0 0 9px}.recordsection p,.recordsection li{font-size:11px;line-height:1.8;color:#68715e}.recordsection ul{padding-left:18px}.photo-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.photo{height:130px;border-radius:8px;background:linear-gradient(145deg,#e5e9dc,#f5e9d9);display:flex;flex-direction:column;justify-content:center;align-items:center;color:#7a876b;gap:7px;font-size:10px;border:1px solid #e4e4d9}.photo:nth-child(2){background:linear-gradient(145deg,#e9e6d9,#dfe8e2)}.photo:nth-child(3){background:linear-gradient(145deg,#e5e8e0,#eee2d7)}.docrow{display:flex;align-items:center;gap:10px;padding:13px 0;border-bottom:1px solid #efede6}.docrow span{flex:1;font-size:11px}.docrow small{font-size:9px;color:#8c927f}.billingplans{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.plan{border:1px solid #e4e4d9;border-radius:9px;padding:16px}.plan h3{font-size:13px}.plan strong{display:block;font-size:20px;margin:12px 0}.plan p{font-size:10px;color:#858c7a;line-height:1.7}.familyhero{background:linear-gradient(115deg,#e9ecdf,#f4eee3);border:1px solid #e0e3d6;border-radius:12px;padding:27px;margin-bottom:17px}.familyhero h1{font-size:27px;line-height:1.5}.familyactions{display:flex;gap:9px;margin-top:20px}.visit-result{display:flex;gap:14px;align-items:flex-start;padding:14px 0}.result-icon{width:43px;height:43px;border-radius:10px;background:#edf0e6;color:#778666;display:grid;place-items:center;flex:none}.visit-result b{font-size:12px}.visit-result p{font-size:10px;line-height:1.7;color:#858c7a}.healthline{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #efede6;font-size:10px;color:#8a907f}.healthline b{color:#505b45}.profilehero{display:flex;align-items:center;gap:15px;border-bottom:1px solid #efede6;padding-bottom:18px}.avatar.huge{width:62px;height:62px;font-size:21px}.profilehero h2{margin:0 0 6px}.profilehero p{font-size:10px;color:#858c7a}.profilehero button{margin-left:auto}.detailgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;padding:18px 0}.detailgrid>div{background:#f7f6f0;border-radius:7px;padding:12px}.detailgrid small,.detailgrid b{display:block}.detailgrid small{font-size:9px;color:#929687}.detailgrid b{font-size:11px;margin-top:6px}.messagebox{width:100%;height:130px;border:1px solid #e5e3d9;border-radius:8px;padding:12px;margin-bottom:12px;font:inherit;font-size:11px}.muted{font-size:10px;color:#929687;line-height:1.7}.toast{position:fixed;bottom:24px;right:24px;background:#344032;color:white;border-radius:8px;padding:13px 17px;display:flex;align-items:center;gap:9px;font-size:11px;box-shadow:0 8px 30px #0002;z-index:40}footer{padding:20px 0;color:#9a9d90;font-size:9px;letter-spacing:1px}footer span{display:block;letter-spacing:0;margin-top:6px}.mobile-toggle{display:none}
   @media(max-width:1050px){.sidebar{width:215px}.content{margin-left:215px;width:calc(100% - 215px)}.page{padding:24px 20px}.metrics{grid-template-columns:repeat(2,1fr)}.twocol,.calendarwrap{grid-template-columns:1fr}}
   @media(max-width:700px){.sidebar{transform:translateX(-100%);transition:transform .2s}.sidebar.open{transform:translateX(0)}.content{margin-left:0;width:100%}.topbar{padding:0 13px}.mobile-toggle{display:inline-flex}.crumb{display:none}.top-actions{gap:7px}.secure,.role-switch>span{display:none}.role-switch select{max-width:110px}.page{padding:20px 13px}.pagehead{align-items:flex-start;flex-direction:column}.pagehead h1{font-size:22px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.metric{padding:13px;min-height:105px}.metric strong{font-size:21px}.patientgrid,.billingplans{grid-template-columns:1fr}.staffrow{grid-template-columns:34px 1fr auto}.staffrow>*:nth-child(n+4){display:none}.applicant{grid-template-columns:35px 1fr}.applicant .pill,.applicant button{grid-column:2}.jobfacts{gap:10px;flex-direction:column}.jobpay,.jobfoot{align-items:flex-start;flex-direction:column;gap:10px}.vitals{grid-template-columns:repeat(2,1fr)}.detailgrid{grid-template-columns:repeat(2,1fr)}.calday{min-height:55px;padding:5px}.calday em{display:none}.familyhero{padding:20px}.familyhero h1{font-size:22px}.visit-table{min-width:520px}.panel{overflow:auto}.photo-grid{grid-template-columns:1fr 1fr}.profilehero{flex-wrap:wrap}}
  `}</style>
 </main>
}
function PageHead({eyebrow,title,desc}:{eyebrow:string;title:string;desc:string}){return <div className="pagehead"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div></div>}
function VisitTable({data}:{data:any[]}){return <div style={{overflowX:"auto"}}><table className="visit-table"><thead><tr><th>방문 시간</th><th>환자</th><th>담당 간호사</th><th>전문 분야</th><th>상태</th></tr></thead><tbody>{data.map((v,i)=><tr key={i}><td>{v.time}</td><td>{v.patient} 어르신</td><td>{v.nurse}</td><td>{v.type}</td><td><Pill tone={v.status==="방문 완료"?"sage":v.status==="방문 중"?"blue":"amber"}>{v.status}</Pill></td></tr>)}</tbody></table></div>}
function StaffTable({detailed=false}:{detailed?:boolean}){return <>{[{n:"정수진",sp:"재활 간호 · 12년",p:2,v:2,l:78},{n:"김현아",sp:"만성질환 관리 · 9년",p:1,v:1,l:46},{n:"박은정",sp:"상처 간호 · 15년",p:1,v:1,l:62},{n:"이수진",sp:"재활 간호 · 7년",p:0,v:0,l:25}].map(x=><div className="staffrow" key={x.n}><div className="avatar">{x.n[0]}</div><div><b>{x.n} 간호사</b><small>{x.sp}</small></div><div><b>{x.p}명</b><small>담당 환자</small></div><div><b>{x.v}건</b><small>오늘 방문</small></div><div><div className="staffbar"><i style={{width:x.l+"%"}}/></div><small>업무 가동률 {x.l}%</small></div><Pill tone={x.n==="이수진"?"amber":"sage"}>{x.n==="이수진"?"검증 대기":"검증 완료"}</Pill></div>)}</>}
function PatientTable({data}:{data:any[]}){return <div style={{overflowX:"auto"}}><table className="visit-table"><thead><tr><th>환자</th><th>전문 분야</th><th>거주 지역</th><th>다음 방문</th><th>상태</th></tr></thead><tbody>{data.map(p=><tr key={p.id}><td>{p.name} 어르신</td><td>{p.specialty}</td><td>{p.area}</td><td>{p.next}</td><td><Pill>{p.status}</Pill></td></tr>)}</tbody></table></div>}
function CalendarPanel({selected,setSelected,month,setMonth,data}:{selected:number;setSelected:(n:number)=>void;month:number;setMonth:(n:number)=>void;data:any[]}){let selectedVisits=selected===22?data:[];return <><PageHead eyebrow="VISIT SCHEDULING" title="방문 일정" desc="월간 일정에서 날짜를 선택하면 해당 날짜의 정확한 방문 시간과 담당자를 확인할 수 있습니다."/><div className="calendarwrap"><section className="panel"><div className="calhead"><button onClick={()=>setMonth(month===1?12:month-1)}><ChevronLeft size={16}/></button><b>2026년 {month}월</b><button onClick={()=>setMonth(month===12?1:month+1)}><ChevronRight size={16}/></button></div><div className="calgrid">{["일","월","화","수","목","금","토"].map(d=><small key={d} style={{textAlign:"center",padding:7,color:"#929687"}}>{d}</small>)}{Array.from({length:1},(_,i)=><div key={"blank"+i}/>) }{Array.from({length:31},(_,i)=>i+1).map(d=><button key={d} className={`calday ${selected===d?"selected":""}`} onClick={()=>setSelected(d)}><small>{d}</small>{d===22&&month===12&&<em>{data.length}건 방문</em>}</button>)}</div></section><section className="panel"><div className="panelhead"><div><h2>{month}월 {selected}일 방문 일정</h2><p>선택한 날짜의 상세 일정</p></div><Pill>{selectedVisits.length}건</Pill></div>{selectedVisits.length?selectedVisits.map((v,i)=><div className="agenda" key={i}><b>{v.time}</b><div><b>{v.patient} 어르신</b><small>{v.nurse} 간호사 · {v.type} · {v.duration}</small></div><Pill tone={v.status==="방문 완료"?"sage":"amber"}>{v.status}</Pill></div>):<div className="muted" style={{padding:"30px 5px"}}>선택한 날짜에 등록된 방문 일정이 없습니다.</div>}</section></div></>}
function RecordsPanel({familyMode=false,nurseMode=false}:{familyMode?:boolean;nurseMode?:boolean}){return <><PageHead eyebrow="NURSING DOCUMENTATION" title={familyMode?"김정숙 어르신 방문간호 기록":nurseMode?"내 간호 기록":"방문간호 기록"} desc={familyMode?"보호 대상 어르신의 방문 결과, 간호 내용과 후속 조치를 확인합니다.":nurseMode?"본인이 수행한 방문 기록을 확인하고 작성합니다.":"센터의 방문간호 수행 내역과 증빙을 확인합니다."}/><section className="panel"><div className="recordhero"><div><span className="eyebrow">VISIT RECORD · REC-20261222-001</span><h2>{record.patient} · {record.date}</h2><p className="muted">{record.time} · {record.nurse} · 재활 간호</p></div><Pill>서명 및 기록 완료</Pill></div><div className="vitals">{record.vitals.map(v=><div className="vital" key={v[0]}><small>{v[0]}</small><b>{v[1]}</b></div>)}</div><div className="recordsection"><h3>1. 방문 상태 및 간호 평가</h3><p>{record.summary}</p></div><div className="recordsection"><h3>2. 수행한 간호 및 처치</h3><ul>{record.actions.map(a=><li key={a}>{a}</li>)}</ul></div><div className="recordsection"><h3>3. 방문 증빙 이미지</h3><div className="photo-grid"><div className="photo"><ImageIcon size={25}/>방문 전 상태 확인 사진<small>09:08 · DEMO IMAGE</small></div><div className="photo"><ImageIcon size={25}/>재활 운동 수행 사진<small>09:26 · DEMO IMAGE</small></div><div className="photo"><ImageIcon size={25}/>방문 후 상태 사진<small>09:44 · DEMO IMAGE</small></div></div><p className="muted">위 이미지는 실제 환자 사진이 아닌 시연용 이미지 자리 표시자입니다.</p></div><div className="recordsection"><h3>4. 조치 사항 및 보호자 안내</h3><p>{record.advice}</p></div><div className="recordsection"><h3>5. 다음 방문 계획</h3><p>{record.next}</p></div></section></>}
function DocumentsPanel({notify}:{notify:(s:string)=>void}){return <><PageHead eyebrow="CENTER DOCUMENT VAULT" title="문서 보관함" desc="환자별 장기요양·방문간호 관련 문서를 안전하게 분류하고 유효기간을 관리합니다."/><section className="panel"><div className="panelhead"><div><h2>문서 목록</h2><p>데모용 문서 메타데이터 및 샘플 문서</p></div><button className="primary" onClick={()=>notify("문서 업로드 창은 데모입니다.")}><Upload size={15}/> 문서 업로드</button></div>{["김정숙 · 방문간호지시서 · 2027.03.31까지","김정숙 · 개인정보 수집·이용 동의서 · 확인 완료","박영희 · 방문간호 서비스 계약서 · 서명 완료","이순자 · 장기요양 인정서 · 확인 완료","정동수 · 보호자 연락 및 응급 동의서 · 확인 완료"].map((x,i)=><DocRow key={x} name={x} status={i===0?"유효":"확인 완료"}/>)}</section></>}
function DocRow({name,status}:{name:string;status:string}){return <div className="docrow"><FileText size={18} color="#82906f"/><span>{name}</span><small>{status}</small><button className="textbtn" onClick={()=>alert("시연용 문서 미리보기입니다. 실제 원본 파일은 연결되어 있지 않습니다.")}>미리보기</button></div>}
function BillingPanel({notify}:{notify:(s:string)=>void}){return <><PageHead eyebrow="SUBSCRIPTION & BILLING" title="센터 구독 및 결제" desc="센터 규모와 필요한 기능에 맞는 구독 플랜을 선택합니다. 결제 단계는 시연용입니다."/><section className="panel"><div className="billingplans">{[{n:"Starter",p:"월 49,000원",d:"소규모 센터 · 사용자 5명 · 기본 일정 및 환자 관리"},{n:"Professional",p:"월 99,000원",d:"성장 센터 · 사용자 20명 · 채용·간호 기록·분석",best:true},{n:"Business",p:"월 199,000원",d:"다중 지점 · 사용자 50명 · 고급 권한 및 운영 리포트"}].map(x=><div className="plan" key={x.n}>{x.best&&<Pill>추천 플랜</Pill>}<h3>{x.n}</h3><strong>{x.p}</strong><p>{x.d}</p><button className={x.best?"primary":"secondary"} onClick={()=>notify(`${x.n} 플랜 선택. 실제 결제는 연결되지 않았습니다.`)}>플랜 선택</button></div>)}</div><p className="muted">표시 요금은 예시이며 실제 판매 가격·세금·자동 갱신·결제 게이트웨이는 미확정입니다.</p></section></>}
function ReportsPanel(){return <><PageHead eyebrow="CENTER ANALYTICS" title="운영 리포트" desc="방문 수행, 인력 가동률 및 매칭 현황을 요약합니다."/><div className="metrics"><Metric label="이번 달 방문" value="68건" sub="완료 61건" icon={CalendarCheck}/><Metric label="평균 방문 수행률" value="94.1%" sub="센터 전체 기준" icon={Activity}/><Metric label="평균 간호사 가동률" value="63%" sub="배정 업무 기준" icon={ChartNoAxesCombined}/><Metric label="매칭 완료율" value="82%" sub="최근 30일" icon={CheckCircle2}/></div><section className="panel"><h2>운영 지표 설명</h2><p className="muted">이 화면의 지표는 시연용 샘플입니다. 실제 운영 리포트에는 방문 완료 처리, 간호사 근무시간, 매칭 신청·취소 이력 등 검증된 데이터가 연결되어야 합니다.</p></section></>}
function Info({label,value}:{label:string;value:string}){return <div><small>{label}</small><b>{value}</b></div>}
function RecordSummary(){return <div className="agenda"><b>09:00</b><div><b>재활 간호 방문 완료</b><small>하지 근력 및 보행 안정성 평가 · 정수진 간호사</small></div><Pill>기록 완료</Pill></div>}


function openApplicantResume(index:number){
  const applicants = [
    {
      name:"윤서영",
      field:"재활 간호",
      career:"8년",
      school:"가상대학교 간호학과",
      education:"2014.03 ~ 2018.02",
      hospital:"가상 재활의학병원",
      hospitalPeriod:"2018.03 ~ 2022.02",
      center:"가상 방문재활간호센터",
      centerPeriod:"2022.03 ~ 2026.12",
      tasks:["뇌졸중 환자 재활 간호","관절 가동 범위 및 보행 상태 평가","낙상 예방 및 보호자 교육"],
      skills:["재활 간호","노인 간호","보행 훈련","활력징후 측정"],
      cert:"간호사 면허 · 재활 간호 교육 수료"
    },
    {
      name:"한지민",
      field:"상처 및 욕창 간호",
      career:"11년",
      school:"가상대학교 간호학과",
      education:"2011.03 ~ 2015.02",
      hospital:"가상 종합병원 외과병동",
      hospitalPeriod:"2015.03 ~ 2021.02",
      center:"가상 재택방문간호센터",
      centerPeriod:"2021.03 ~ 2026.12",
      tasks:["욕창 및 피부 상태 평가","상처 드레싱 및 감염 예방","수술 후 환자 방문 관리"],
      skills:["욕창 관리","상처 드레싱","감염 관리","피부 상태 평가"],
      cert:"간호사 면허 · 상처 관리 교육 수료"
    },
    {
      name:"김다은",
      field:"만성질환 관리",
      career:"6년",
      school:"가상대학교 간호학과",
      education:"2016.03 ~ 2020.02",
      hospital:"가상 종합병원 내과병동",
      hospitalPeriod:"2020.03 ~ 2023.02",
      center:"가상 지역방문간호센터",
      centerPeriod:"2023.03 ~ 2026.12",
      tasks:["당뇨 및 고혈압 환자 관리","혈당과 혈압 측정 및 기록","복약 확인 및 보호자 교육"],
      skills:["만성질환 관리","혈당 측정","복약 관리","건강 상담"],
      cert:"간호사 면허 · 만성질환 관리 교육 수료"
    }
  ];

  const a = applicants[index];
  if(!a) return;

  document.getElementById("applicant-resume-overlay")?.remove();

  const overlay = document.createElement("div");
  overlay.id = "applicant-resume-overlay";
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:99999;
    background:rgba(20,28,20,.55);
    display:flex;align-items:center;
    justify-content:center;padding:24px;
  `;

  overlay.innerHTML = `
    <div style="width:850px;max-width:96vw;max-height:94vh;
      background:#fff;border-radius:14px;overflow:auto;
      box-shadow:0 20px 70px #0003;color:#222;">

      <div style="position:sticky;top:0;background:#fff;
        border-bottom:1px solid #ddd;padding:18px 24px;
        display:flex;align-items:center;gap:12px;z-index:2;">
        <b style="flex:1;font-size:18px;">지원자 이력서 상세</b>
        <button id="resume-print" style="padding:10px 16px;
          border:1px solid #ddd;border-radius:7px;
          background:white;cursor:pointer;">인쇄 / PDF 저장</button>
        <button id="resume-close" style="padding:10px 16px;
          border:0;border-radius:7px;background:#40543b;
          color:white;cursor:pointer;">닫기 ✕</button>
      </div>

      <article id="applicant-resume-paper"
        style="background:white;padding:42px;
        font-family:Arial,sans-serif;font-size:14px;
        line-height:1.9;color:#222;">

        <div style="display:flex;justify-content:space-between;gap:24px;">
          <div>
            <h1 style="font-size:36px;margin:0;">${a.name}</h1>
            <h3 style="color:#417b9b;margin:6px 0 20px;">
              지원 직무 : 방문간호사
            </h3>
            <div><b>전문 분야</b>　${a.field}</div>
            <div><b>총 경력</b>　${a.career}</div>
            <div><b>희망 지역</b>　광주광역시 남구</div>
            <div><b>연락처</b>　센터를 통해 확인</div>
          </div>
          <img src="/images/nurse-profile.webp"
            alt="시연용 증명사진"
            style="width:112px;height:145px;object-fit:cover;">
        </div>

        <hr style="border:0;border-top:2px solid #222;margin:26px 0;">

        <h3 style="border-bottom:1px solid #222;padding-bottom:8px;">
          학력 사항
        </h3>
        <div style="display:flex;justify-content:space-between;
          border-bottom:1px solid #ccc;padding:12px 0;">
          <span>${a.education}</span>
          <b>${a.school}</b>
          <span>졸업</span>
        </div>

        <h3 style="border-bottom:1px solid #222;
          padding-bottom:8px;margin-top:30px;">경력 사항</h3>

        <div style="display:flex;justify-content:space-between;">
          <b>${a.center} | 방문간호사</b>
          <small>${a.centerPeriod}</small>
        </div>
        <div style="border-left:2px solid #aaa;padding-left:16px;">
          <b>[주요 업무 : ${a.field}]</b>
          ${a.tasks.map(t=>`<div>• ${t}</div>`).join("")}
        </div>

        <div style="display:flex;justify-content:space-between;margin-top:24px;">
          <b>${a.hospital} | 병동 간호사</b>
          <small>${a.hospitalPeriod}</small>
        </div>
        <div style="border-left:2px solid #aaa;padding-left:16px;">
          <div>• 입원 환자 상태 관찰 및 간호 수행</div>
          <div>• 간호 기록 작성 및 의료진 협업</div>
          <div>• 환자 및 보호자 건강관리 교육</div>
        </div>

        <h3 style="border-bottom:1px solid #222;
          padding-bottom:8px;margin-top:30px;">
          보유 기술 및 자격증
        </h3>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">
          <div>
            <b>전문 간호 역량</b>
            ${a.skills.map(t=>`<div style="background:#f4f4f4;
              padding:8px 12px;margin-top:6px;">${t}</div>`).join("")}
          </div>
          <div>
            <b>면허 및 교육 이력</b>
            <div style="background:#f4f4f4;padding:12px;margin-top:6px;">
              ${a.cert}
            </div>
            <div style="background:#f4f4f4;padding:12px;margin-top:6px;">
              자격 서류 제출 완료 (시연)
            </div>
          </div>
        </div>

        <div style="text-align:center;margin-top:40px;">
          <small style="color:#888;">
            CARELINK 데모용 가상 이력서입니다.
          </small>
          <h3>지원자 ${a.name}</h3>
        </div>
      </article>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector("#resume-close")?.addEventListener(
    "click",()=>overlay.remove()
  );

  overlay.addEventListener("click",(e)=>{
    if(e.target===overlay) overlay.remove();
  });

  overlay.querySelector("#resume-print")?.addEventListener("click",()=>{
    const paper = overlay.querySelector("#applicant-resume-paper");
    const w = window.open("","_blank");
    if(!w||!paper) return;
    w.document.write(
      '<html><head><title>'+a.name+' 이력서</title>'+
      '<style>@page{size:A4;margin:12mm}body{margin:0}</style>'+
      '</head><body>'+paper.outerHTML+'</body></html>'
    );
    w.document.close();
    setTimeout(()=>w.print(),700);
  });
}

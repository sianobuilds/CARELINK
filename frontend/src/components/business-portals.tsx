"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowRight, Bell, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardList, Clock3, FileCheck2, FileText, Heart,
  LayoutDashboard, MapPin, MessageCircle, Plus, Search, ShieldCheck,
  Stethoscope, UserRound, Users, Wallet, X, BriefcaseBusiness, Building2,
  BadgeCheck, Eye, Filter, Upload, Sparkles, ChevronLeft, ChevronRight,
  Phone, Camera, HeartPulse, Download
} from "lucide-react";

type Role = "guardian" | "nurse" | "recruitment" | "schedule" | "subscription" | "admin";
type Item = {id:string;name:string;sub:string;category:string;status:string;detail:string;date:string};

const seed:Record<string,Item[]> = {
  patients:[
    {id:"PT-1024",name:"김정숙 어르신",sub:"82세 · 1등급 · 광주 남구 봉선동",category:"재활 간호",status:"서비스 이용 중",detail:"보행 재활 및 낙상 예방 관리. 보호자 김민지(딸), 방문 선호 오전",date:"2026.12.18"},
    {id:"PT-1025",name:"박영숙 어르신",sub:"76세 · 2등급 · 광주 서구 화정동",category:"만성질환 관리",status:"매칭 검토 중",detail:"혈압·혈당 모니터링, 복약 확인. 보호자 박준호(아들)",date:"2026.12.20"},
    {id:"PT-1026",name:"이순자 어르신",sub:"88세 · 1등급 · 광주 북구 문흥동",category:"상처 간호",status:"방문 일정 확정",detail:"욕창 위험 부위 관찰 및 드레싱 관리. 보호자 이현정(딸)",date:"2026.12.21"},
  ],
  nurses:[
    {id:"RN-031",name:"정수진 간호사",sub:"간호사 면허 확인 · 경력 12년 · 광주 남구",category:"재활 간호",status:"활동 중",detail:"노인 재활·보행 훈련·낙상 예방. 월 방문 가능 42건, 현재 배정 28건",date:"2026.11.02"},
    {id:"RN-032",name:"김현아 간호사",sub:"간호사 면허 확인 · 경력 9년 · 광주 서구",category:"만성질환 관리",status:"활동 중",detail:"당뇨·고혈압·복약 지도. 월 방문 가능 40건, 현재 배정 31건",date:"2026.10.18"},
    {id:"RN-033",name:"박은정 간호사",sub:"간호사 면허 확인 · 경력 15년 · 광주 북구",category:"상처 간호",status:"검증 대기",detail:"상처·욕창 간호 전문. 면허 증빙 서류 최종 확인 필요",date:"2026.12.21"},
  ],
  visits:[
    {id:"VS-2401",name:"김정숙 어르신",sub:"09:00–10:00 · 광주 남구 봉선동",category:"정수진 · 재활 간호",status:"방문 완료",detail:"활력징후 확인 및 보행 재활. 방문기록 작성 완료, 보호자 확인 대기",date:"2026.12.22"},
    {id:"VS-2402",name:"박영숙 어르신",sub:"10:30–11:30 · 광주 서구 화정동",category:"김현아 · 만성질환",status:"방문 예정",detail:"혈압·혈당 측정, 복약 상태 확인",date:"2026.12.22"},
    {id:"VS-2403",name:"이순자 어르신",sub:"13:00–14:00 · 광주 북구 문흥동",category:"박은정 · 상처 간호",status:"간호사 확인 필요",detail:"상처 상태 확인 및 드레싱. 지시서 유효기간 확인 필요",date:"2026.12.22"},
  ],
  documents:[
    {id:"DOC-2026-118",name:"방문간호지시서",sub:"김정숙 어르신 · 발급기관 온유의원",category:"의료 지시 문서",status:"유효",detail:"발급일 2026.11.30 / 유효기간 2027.02.28 / 지시 내용: 재활 간호 및 활력징후 관찰",date:"2026.11.30"},
    {id:"DOC-2026-119",name:"장기요양급여 이용 계약서",sub:"김정숙 어르신 · 보호자 김민지",category:"서비스 계약",status:"서명 완료",detail:"서비스 시작일 2026.12.01 / 제공기관 온유 방문간호센터 / 전자서명 완료",date:"2026.12.01"},
    {id:"DOC-2026-120",name:"개인정보 수집·이용 동의서",sub:"박영숙 어르신 · 보호자 박준호",category:"개인정보 동의",status:"확인 필요",detail:"민감정보 처리 동의 및 보호자 대리 동의 범위 확인 필요",date:"2026.12.20"},
    {id:"DOC-2026-121",name:"간호사 면허 증빙",sub:"박은정 간호사 · 면허번호 RN-****-4821",category:"자격 증빙",status:"검증 대기",detail:"면허 사본 등록 완료. 관리자 원본 대조 및 검증 이력 입력 필요",date:"2026.12.21"},
  ],
  applications:[
    {id:"AP-208",name:"최은지 간호사",sub:"경력 8년 · 광주 광산구 · 주 3일",category:"재활 간호",status:"신규 지원",detail:"노인 재활병동 및 방문간호 경험. 오전 근무 선호",date:"2026.12.21"},
    {id:"AP-209",name:"오지현 간호사",sub:"경력 11년 · 광주 남구 · 주 5일",category:"상처 간호",status:"서류 검토",detail:"욕창·당뇨발 상처 관리 경험. 관련 교육 이수 증빙 첨부",date:"2026.12.20"},
    {id:"AP-210",name:"한서윤 간호사",sub:"경력 5년 · 광주 서구 · 협의 가능",category:"만성질환 관리",status:"면접 제안",detail:"내과 병동 경력 및 만성질환 교육 경험",date:"2026.12.19"},
  ],
  requests:[
    {id:"MR-501",name:"김정숙 어르신",sub:"보호자 김민지 · 광주 남구 · 오전 희망",category:"재활 간호",status:"간호사 배정 완료",detail:"전문 분야 일치, 이동거리 2.1km, 방문 가능 시간 확인 완료",date:"2026.12.20"},
    {id:"MR-502",name:"박영숙 어르신",sub:"보호자 박준호 · 광주 서구 · 오후 희망",category:"만성질환 관리",status:"센터 검토 중",detail:"간호사 가용 시간 및 동일 시간대 중복 방문 확인 필요",date:"2026.12.21"},
  ],
  jobs:[
    {id:"JOB-2401",name:"방문간호사 모집 · 재활 간호",sub:"늘봄 방문간호센터 · 광주 남구·서구 · 주 3일",category:"재활 간호",status:"모집 중",detail:"급여: 방문 건별 협의 / 경력 3년 이상 / 오전 근무 우대 / 담당 업무: 노인 재활, 보행 훈련, 낙상 예방",date:"2026.12.22"},
    {id:"JOB-2398",name:"상처·욕창 전문 방문간호사",sub:"햇살 재가간호센터 · 광주 북구 · 평일 오전",category:"상처 간호",status:"모집 중",detail:"급여: 건별 45,000원부터 / 상처·욕창 간호 경력 우대 / 방문 일정 협의 가능",date:"2026.12.21"},
    {id:"JOB-2392",name:"만성질환 관리 방문간호사",sub:"온유 방문간호센터 · 광주 서구 · 주 2~4일",category:"만성질환 관리",status:"모집 중",detail:"급여 면접 후 결정 / 경력 2년 이상 / 혈압·혈당 관리 및 복약 지도",date:"2026.12.20"}
  ],
  notices:[
    {id:"NT-018",name:"2027년 방문간호 운영 일정 안내",sub:"전체 보호자 · 2026.12.20 게시",category:"운영 공지",status:"게시 중",detail:"연말 방문 일정 변경 및 긴급 연락 절차를 안내합니다.",date:"2026.12.20"},
    {id:"NT-019",name:"간호 기록 작성 기준 업데이트",sub:"간호사 전체 · 2026.12.21 게시",category:"업무 안내",status:"게시 중",detail:"방문 시작·종료 시각, 활력징후, 간호 수행 및 보호자 확인을 기록해 주세요.",date:"2026.12.21"},
  ]
};

const roleConfig:Record<Role,{name:string;sub:string;title:string;welcome:string;nav:[string,string,string][];metrics:[string,string,string][];accent:string}>={
  guardian:{name:"가족 케어",sub:"환자 · 보호자 서비스",title:"우리 가족의 방문간호",welcome:"어르신의 건강한 일상을 CARELINK가 함께 연결합니다.",nav:[["overview","홈 대시보드","dashboard"],["profile","어르신 정보","patient"],["nurses","간호사 찾기","nurse"],["requests","간호 신청 현황","request"],["visits","방문 일정","calendar"],["records","방문 리포트","record"],["documents","계약·동의 문서","document"],["support","상담 및 문의","message"]],metrics:[["등록 어르신","1명","가족 프로필"],["진행 중 신청","1건","센터 검토"],["이번 달 방문","8회","예정 포함"],["확인할 문서","1건","동의 확인"]],accent:"clay"},
  nurse:{name:"간호사 포털",sub:"간호 인력 · 구직자 서비스",title:"간호 전문성을 연결하는 커리어",welcome:"나의 전문 분야와 근무 가능 일정을 관리하세요.",nav:[["overview","내 활동 대시보드","dashboard"],["profile","전문 프로필","patient"],["jobs","채용 공고","jobs"],["applications","지원 현황","application"],["assignments","방문 배정","calendar"],["records","간호 기록","record"],["documents","자격·교육 증빙","document"],["worklog","활동 실적","chart"]],metrics:[["경력","12년","방문간호 경력"],["이번 주 배정","14건","확정 일정"],["지원 진행","2건","채용 파이프라인"],["자격 검증","완료","면허 확인"]],accent:"blue"},
  recruitment:{name:"센터 채용 관리",sub:"센터 관리자 · 채용 담당자",title:"간호 인력 채용 파이프라인",welcome:"지원서부터 자격 확인, 면접, 채용 확정까지 관리합니다.",nav:[["overview","채용 대시보드","dashboard"],["jobs","채용 공고","jobs"],["applications","지원자 관리","application"],["talent","인재 풀","nurse"],["documents","자격 증빙 검토","document"]],metrics:[["게시 공고","4건","모집 중"],["신규 지원","12건","최근 30일"],["서류 검토","5건","처리 대기"],["채용 확정","3명","이번 분기"]],accent:"olive"},
  schedule:{name:"방문 일정 관리",sub:"센터 운영 · 현장 배정",title:"방문 일정 및 현장 운영",welcome:"환자와 간호사의 일정, 이동 및 방문 상태를 한 곳에서 관리합니다.",nav:[["overview","일정 대시보드","dashboard"],["calendar","주간 캘린더","calendar"],["visits","방문 배정 목록","visit"],["conflicts","일정 충돌 검토","alert"],["records","방문 결과 기록","record"],["documents","방문 관련 문서","document"]],metrics:[["오늘 방문","18건","전체 배정"],["방문 완료","11건","완료 처리"],["진행 중","3건","현장 수행"],["확인 필요","2건","일정 조정"]],accent:"olive"},
  subscription:{name:"센터 구독 관리",sub:"센터장 · 구독 관리자",title:"센터 구독 및 이용 관리",welcome:"센터 운영 규모에 맞는 플랜과 이용 현황을 확인합니다.",nav:[["overview","구독 대시보드","dashboard"],["plans","요금제 비교","plan"],["billing","결제 및 청구","wallet"],["usage","사용량 분석","chart"],["documents","계약·세금계산서","document"]],metrics:[["현재 플랜","PRO","월간 구독"],["월 구독료","199,000원","VAT 별도"],["등록 직원","18 / 30명","사용량 60%"],["다음 결제일","2027.01.01","자동 갱신"]],accent:"olive"},
  admin:{name:"플랫폼 운영 콘솔",sub:"CARELINK 슈퍼 관리자",title:"플랫폼 통합 운영 관제",welcome:"전체 센터, 구독, 사용자 및 서비스 운영 현황을 관리합니다.",nav:[["overview","플랫폼 대시보드","dashboard"],["centers","가입 센터 관리","building"],["users","사용자·권한","users"],["subscriptions","구독·결제 관리","wallet"],["verification","자격 검증 관리","shield"],["audit","감사 로그","record"],["support","고객 문의","message"]],metrics:[["가입 센터","48개","전체 등록"],["활성 구독","41개","유료 플랜"],["전체 사용자","1,284명","누적 가입"],["검토 대기","7건","센터·자격"]],accent:"violet"}
};

const img=(name:string)=>`/images/${name}.webp`;
const initialDocs=seed.documents;

function Portal({role}: {role:Role}) {
  const cfg=roleConfig[role];
  const [active,setActive]=useState<string>(role==="nurse" ? "jobs" : "overview");
  const [search,setSearch]=useState("");
  const [modal,setModal]=useState<"create"|"document"|"detail"|null>(null);
  const [selected,setSelected]=useState<Item|null>(null);
  const [toast,setToast]=useState("");
  const [custom,setCustom]=useState<Item[]>([]);
  const [docFilter,setDocFilter]=useState("전체");
  const [newName,setNewName]=useState("");
  const [newDetail,setNewDetail]=useState("");
  const [roleTab,setRoleTab]=useState("전체");
  const listKey=active==="jobs"?"jobs":active==="applications"?"applications":active==="requests"?"requests":active==="visits"||active==="assignments"||active==="calendar"||active==="conflicts"?"visits":active==="documents"?"documents":active==="nurses"||active==="talent"?"nurses":active==="records"?"visits":active==="notices"?"notices":active==="centers"?"patients":active==="users"||active==="verification"?"nurses":active==="subscriptions"||active==="billing"?"documents":"patients";
  const rows=useMemo(()=>{
    let source=[...(seed[listKey]||[]),...custom.filter(x=>x.category===listKey)];
    // Role-level demo data isolation: family sees only the linked elder; a nurse sees only her own caseload and shifts.
    if(role==="guardian") source=source.filter(x=>["PT-1024","MR-501","VS-2401","DOC-2026-118","DOC-2026-119"].includes(x.id));
    if(role==="nurse") {
      if(listKey==="patients") source=source.filter(x=>x.id==="PT-1024");
      if(listKey==="visits") source=source.filter(x=>x.id==="VS-2401");
      if(listKey==="applications") source=[
        {id:"MY-APP-01",name:"재활 간호 방문간호사 지원",sub:"늘봄 방문간호센터 · 2026.12.21 지원",category:"재활 간호",status:"서류 검토",detail:"지원서와 경력기술서가 접수되어 센터 검토 중입니다.",date:"2026.12.21"},
        {id:"MY-APP-02",name:"상처 간호 전문인력 지원",sub:"햇살 재가간호센터 · 2026.12.19 지원",category:"상처 간호",status:"면접 제안",detail:"센터에서 온라인 면접을 제안했습니다. 가능한 시간을 회신해 주세요.",date:"2026.12.19"}
      ];
    }
    return source;
  },[listKey,custom,role]);
  const filtered=rows.filter(x=>[x.id,x.name,x.sub,x.category,x.detail,x.status].join(" ").toLowerCase().includes(search.toLowerCase())&&(docFilter==="전체"||x.status===docFilter));
  const title=cfg.nav.find(x=>x[0]===active)?.[1]||cfg.title;
  const isDocs=active==="documents";
  const docs=isDocs?seed.documents:[];
  function notify(s:string){setToast(s);setTimeout(()=>setToast(""),2800);}
  function addRecord(){if(!newName.trim()){notify("이름 또는 제목을 입력해 주세요.");return;}const x={id:`DEMO-${Date.now().toString().slice(-5)}`,name:newName,sub:"데모 데이터 · 직접 등록",category:listKey,status:"신규 등록",detail:newDetail||"시연을 위해 추가한 샘플 데이터입니다.",date:"2026.12.22"};setCustom(p=>[x,...p]);setNewName("");setNewDetail("");setModal(null);notify("샘플 데이터가 등록되었습니다.");}
  function openDetail(x:Item){setSelected(x);setModal("detail");}
  const docItems=docs.filter(x=>docFilter==="전체"||x.status===docFilter);
  return <div className="cl-shell role-shell">
    <aside className="cl-sidebar">
      <button type="button" className="cl-brand" aria-label="홈으로 이동" style={{width:"100%",background:"transparent",borderTop:0,borderLeft:0,borderRight:0,color:"inherit",textAlign:"left",cursor:"pointer"}} onClick={()=>{setActive("overview");setSearch("");setModal(null);setToast("");}}><span className="brand-mark"><Heart size={22}/></span><span><b>carelink<span>.</span></b><small>VISITING CARE PLATFORM</small></span></button>
      <div className="cl-center"><span className="center-icon"><Building2 size={18}/></span><span><b>{role==="guardian"?"우리 가족 케어":role==="nurse"?"간호사 개인 계정":role==="admin"?"CARELINK 운영본부":"온유 방문간호센터"}</b><small>{cfg.sub}</small></span><ChevronDown size={15}/></div>
      <nav className="cl-nav"><div className="nav-group"><p>WORKSPACE</p>{cfg.nav.map(([id,label])=><button key={id} className={`nav-link ${active===id?"active":""}`} onClick={()=>{setActive(id);setSearch("");}}><span className="nav-symbol">{id==="overview"?<LayoutDashboard size={17}/>:id.includes("document")?<FileText size={17}/>:id.includes("visit")||id.includes("calendar")||id.includes("assignment")?<CalendarDays size={17}/>:id.includes("application")||id.includes("talent")?<BriefcaseBusiness size={17}/>:id.includes("support")?<MessageCircle size={17}/>:id.includes("wallet")||id.includes("billing")||id.includes("subscription")?<Wallet size={17}/>:id.includes("nurse")||id.includes("profile")?<Stethoscope size={17}/>:<Users size={17}/>}</span><span>{label}</span></button>)}</div></nav>
      <div className="cl-help"><MessageCircle size={18}/><b>도움이 필요하신가요?</b><span>CARELINK 운영팀이 도와드립니다.</span><button onClick={()=>notify("상담 요청이 데모 접수함에 등록되었습니다.")}>문의하기 <ArrowRight size={13}/></button></div>
      <div className="cl-profile"><span className="avatar">{role==="guardian"?"김":role==="nurse"?"정":"윤"}</span><span><b>{role==="guardian"?"김민지 보호자님":role==="nurse"?"정수진 간호사":"윤서연 센터장"}</b><small>{cfg.sub}</small></span></div>
    </aside>
    <main className="cl-main"><header className="cl-topbar"><div className="breadcrumbs">CARELINK <span>›</span> <b>{title}</b></div><div className="top-actions"><label className="global-search"><Search size={15}/><input placeholder={role==="guardian"?"김정숙 어르신 정보 검색":role==="nurse"?"채용공고·내 일정 검색":"환자·간호사·문서 검색"} value={search} onChange={e=>setSearch(e.target.value)}/></label><button className="icon-button" onClick={()=>notify("새로운 알림 3건이 있습니다.")}><Bell size={18}/><i/></button><span className="top-avatar">{role==="guardian"?"김":role==="nurse"?"정":"윤"}</span></div></header>
      <div className="cl-content">
        {toast&&<div className="toast"><CheckCircle2 size={16}/>{toast}<button onClick={()=>setToast("")}><X size={14}/></button></div>}
        {active==="overview"?<>
          <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={13}/> CARELINK WORKSPACE / {role.toUpperCase()}</div><h1>{role==="guardian"?"김민지 보호자님, 김정숙 어르신의 돌봄 현황입니다.":cfg.title}</h1><p>{role==="guardian"?"연결된 어르신: 김정숙 어르신 · 82세 · 장기요양 1등급 · 보호자 관계: 딸":cfg.welcome}</p></div><button className="primary-button" onClick={()=>{setNewName("");setNewDetail("");setModal("create");}}><Plus size={16}/> {role==="guardian"?"간호 서비스 신청":role==="nurse"?"프로필 업데이트":"새 항목 등록"}</button></div>
          {role==="guardian"&&<section className="panel" style={{marginBottom:16}}><div className="panel-heading"><div><h3>연결된 어르신 정보</h3><p>보호자 계정에 연결된 어르신 한 분의 정보만 표시합니다.</p></div><span className="status-badge">본인 연결</span></div><div className="detail-grid" style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:14}}><div><small>어르신</small><b>김정숙 어르신</b></div><div><small>연령 / 등급</small><b>82세 · 1등급</b></div><div><small>거주 지역</small><b>광주 남구 봉선동</b></div><div><small>담당 간호사</small><b>정수진 간호사</b></div></div><p style={{marginTop:14,color:"#77796d",fontSize:12}}>오늘 방문 09:00 완료 · 재활 간호 · 방문 기록과 후속 조치 확인 가능</p></section>}
          <div className="metric-grid">{cfg.metrics.map(([a,b,c],i)=><div className="metric-card" key={a}><span>{a}</span><strong>{b}</strong><small>{c}</small><i>{[<Users key="u"/>,<CalendarDays key="c"/>,<Activity key="a"/>,<FileCheck2 key="f"/>][i]}</i></div>)}</div>
          <div className="role-hero"><div><span className="eyebrow">CARE AT HOME · CONNECTED CARE</span><h2>{role==="guardian"?"가족의 돌봄 여정, 한 곳에서":role==="nurse"?"전문 간호 역량을 더 넓은 현장으로":"사람과 일정, 기록을 하나의 흐름으로"}</h2><p>{role==="guardian"?"검증된 간호 인력의 전문 분야와 방문 일정을 확인하고, 필요한 서비스를 신청하세요.":role==="nurse"?"전문 분야, 근무 가능 지역과 시간을 등록해 적합한 방문간호 기회를 확인하세요.":"매칭부터 현장 방문, 문서와 운영 이력까지 끊김 없이 관리합니다."}</p><button onClick={()=>setActive(cfg.nav[1]?.[0]||"documents")}>업무 살펴보기 <ArrowRight size={15}/></button></div><img src={img(role==="guardian"?"home-visit":role==="nurse"?"nurse-profile":"nursing-team")} alt="CARELINK 방문간호 서비스"/></div>
          <div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h3>{role==="guardian"?"최근 신청 및 진행 현황":role==="nurse"?"나의 최근 배정 및 지원":"최근 업무 현황"}</h3><p>데모 데이터 · 2026년 12월 22일 기준</p></div><button className="text-action" onClick={()=>setActive(cfg.nav[1]?.[0]||"documents")}>전체 보기 <ArrowRight size={14}/></button></div><div className="table-wrap"><table><thead><tr><th>항목</th><th>분야</th><th>상태</th><th>기준일</th></tr></thead><tbody>{rows.slice(0,3).map(x=><tr key={x.id} onClick={()=>openDetail(x)}><td><b>{x.name}</b><small>{x.sub}</small></td><td>{x.category}</td><td><span className="status warning">{x.status}</span></td><td>{x.date}</td></tr>)}</tbody></table></div></section><section className="panel"><div className="panel-heading"><div><h3>서비스 안내</h3><p>진행 단계 및 확인 사항</p></div><ShieldCheck size={20}/></div>{["신청 및 정보 확인","센터 담당자 검토","전문 간호사 매칭","방문 일정 확정","방문 및 기록 완료"].map((x,i)=><div className="schedule-item" key={x}><time>0{i+1}</time><i/><div><b>{x}</b><span>{i<2?"진행 또는 확인 단계":"다음 처리 단계"}</span></div></div>)}</section></div>
          <section className="panel image-feature"><img src={img("care-document")} alt="방문간호 문서"/><div><span className="eyebrow">DOCUMENT CENTER</span><h3>중요 문서를 안전하게 관리하세요</h3><p>방문간호지시서, 서비스 계약서, 개인정보 동의서, 자격 증빙 등 업무 문서의 상태와 유효기간을 확인할 수 있습니다.</p><button className="secondary-button" onClick={()=>setActive("documents")}>문서함 열기 <ArrowRight size={14}/></button></div></section>
        </>:role==="nurse"&&active==="jobs"?<NurseJobsBoard onNotify={notify} />:isDocs?<>
          <div className="page-heading"><div><div className="eyebrow">CARELINK / DOCUMENT CENTER</div><h1>{title}</h1><p>실제 운영 흐름을 가정한 문서 샘플입니다. 문서를 선택하면 상세 미리보기를 확인할 수 있습니다.</p></div><button className="primary-button" onClick={()=>setModal("create")}><Upload size={15}/> 문서 등록</button></div>
          <div className="document-grid">{docItems.map((d,i)=><button className="document-card" key={d.id} onClick={()=>{setSelected(d);setModal("document");}}><div className="doc-thumb"><img src={img("care-document")} alt="문서 미리보기"/><span>{d.category}</span></div><div className="doc-card-body"><div className="doc-meta">{d.id} · {d.date}</div><h3>{d.name}</h3><p>{d.sub}</p><div className="doc-bottom"><span className={`status ${d.status==="유효"||d.status==="서명 완료"?"success":"warning"}`}>{d.status}</span><Eye size={15}/></div></div></button>)}</div>
          <section className="panel" style={{marginTop:18}}><div className="panel-heading"><div><h3>문서 처리 체크리스트</h3><p>시연용 업무 기준</p></div><FileCheck2 size={19}/></div><div className="checklist">{["방문간호지시서 유효기간 확인","장기요양 등급 및 수급자 정보 대조","서비스 계약 및 보호자 동의 확인","간호사 면허·자격 증빙 검증","문서 열람·수정 이력 보관"].map((x,i)=><label key={x}><input type="checkbox" defaultChecked={i<2}/><span>{x}</span></label>)}</div></section>
        </>:<>
          <div className="page-heading"><div><div className="eyebrow">CARELINK WORKSPACE / {role.toUpperCase()}</div><h1>{title}</h1><p>{cfg.welcome}</p></div><button className="primary-button" onClick={()=>setModal("create")}><Plus size={15}/> {active==="applications"?"지원서 등록":active==="visits"||active==="calendar"?"일정 등록":"새 항목 등록"}</button></div>
          <div className="module-stats"><div><span>전체 항목</span><b>{filtered.length+8}</b></div><div><span>처리 대기</span><b>{filtered.filter(x=>x.status.includes("대기")||x.status.includes("검토")).length+2}</b></div><div><span>최근 업데이트</span><b>오늘</b></div></div>
          {(active==="nurses"||active==="talent")&&<div className="profile-feature"><img src={img("nurse-profile")} alt="간호사 프로필"/><div><b>검증된 전문 간호 인력</b><p>면허 상태, 전문 분야, 경력, 활동 지역, 근무 가능 시간과 배정 현황을 함께 확인합니다.</p></div><BadgeCheck size={23}/></div>}
          {(active==="visits"||active==="calendar"||active==="assignments"||active==="conflicts")&&<div className="schedule-board"><div className="panel-heading"><div><h3>2026년 12월 22일 화요일</h3><p>센터 방문 일정 · 시간순 정렬</p></div><button className="secondary-button" onClick={()=>notify("주간 일정 보기로 전환했습니다.")}>주간 보기</button></div><div className="timeline">{seed.visits.map(x=><div className="timeline-row" key={x.id}><time>{x.sub.split("–")[0]}</time><div><b>{x.name}</b><span>{x.category} · {x.sub.split("·").slice(-1)[0]}</span></div><span className="status warning">{x.status}</span><button onClick={()=>openDetail(x)}>상세</button></div>)}</div></div>}
          <section className="panel module-panel"><div className="toolbar"><label className="module-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="이름, 지역, 분야, 상태 검색"/></label><label className="filter-select"><Filter size={14}/><select value={docFilter} onChange={e=>setDocFilter(e.target.value)}><option>전체</option>{[...new Set(rows.map(x=>x.status))].map(x=><option key={x}>{x}</option>)}</select></label><span className="result-count">검색 결과 <b>{filtered.length}</b>건</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>관리 번호</th><th>대상 / 이름</th><th>세부 정보</th><th>분야</th><th>상태</th><th>관리</th></tr></thead><tbody>{filtered.map(x=><tr key={x.id}><td>{x.id}</td><td><b>{x.name}</b><small>{x.date}</small></td><td>{x.sub}</td><td>{x.category}</td><td><button className="status status-button warning" onClick={()=>notify(`${x.id} 상태 변경 메뉴: 검토 중 / 승인 / 보류`)}>{x.status} <ChevronDown size={12}/></button></td><td><div className="row-actions"><button onClick={()=>openDetail(x)} title="상세 보기"><Eye size={15}/></button><button onClick={()=>{setSelected(x);setModal("create");setNewName(x.name);setNewDetail(x.detail);}} title="수정"><FileText size={15}/></button></div></td></tr>)}</tbody></table></div><div className="table-footer"><span>시연용 가상 데이터 · 실제 환자 정보가 아닙니다.</span><span>1–{filtered.length} / {filtered.length}건</span></div></section>
          <section className="panel" style={{marginTop:18}}><div className="panel-heading"><div><h3>관련 업무 자료</h3><p>업무 수행에 필요한 참고 문서와 안내</p></div><FileText size={18}/></div><div className="resource-row"><img src={img("care-document")} alt="관련 문서"/><div><b>{active.includes("application")?"간호사 채용 및 자격 검토 체크리스트":"방문간호 업무 처리 가이드"}</b><span>CARELINK 운영 문서 · 데모 버전 1.0</span></div><button onClick={()=>{setSelected(seed.documents[0]);setModal("document");}}>미리보기 <ArrowRight size={13}/></button></div></section>
        </>}
      </div>
    </main>
    {modal&&<div className="modal-backdrop" onClick={()=>setModal(null)}><div className="edit-modal demo-modal" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">CARELINK DEMO</span><h2>{modal==="document"?selected?.name:modal==="detail"?selected?.name:"새 항목 등록"}</h2></div><button onClick={()=>setModal(null)}><X size={17}/></button></div>
      {modal==="document"&&selected?<><div className="document-preview"><div className="preview-top"><span>CARELINK · DOCUMENT PREVIEW</span><span>{selected.id}</span></div><div className="preview-paper"><div className="paper-brand">CARELINK <small>VISITING NURSING CARE</small></div><h3>{selected.name}</h3><p className="paper-sub">방문간호 서비스 관련 업무 문서 · 시연용 샘플</p><div className="paper-line"/><p><b>대상자</b>　{selected.sub}</p><p><b>문서 유형</b>　{selected.category}</p><p><b>등록일</b>　{selected.date}</p><p><b>문서 상태</b>　{selected.status}</p><div className="paper-line"/><p className="paper-detail">{selected.detail}</p><div className="paper-stamp">DEMO COPY</div><div className="paper-sign">확인 담당자 __________________</div></div></div><div className="modal-actions"><button className="secondary-button" onClick={()=>notify("시연용 문서 다운로드를 준비했습니다.")}><ArrowDownToLine size={14}/> 다운로드</button><button className="primary-button" onClick={()=>setModal(null)}>확인</button></div></>:modal==="detail"&&selected&&
      (selected.id.startsWith("RN-")||selected.id.startsWith("AP-"))?
      <NurseResume person={selected} privateView={role==="guardian"}/>:
      modal==="detail"&&selected?<><div className="detail-summary"><div className="detail-id">{selected.id} · {selected.date}</div><span className="status warning">{selected.status}</span></div><div className="detail-block"><label>대상 및 기본 정보</label><p>{selected.sub}</p></div><div className="detail-block"><label>전문 분야 / 분류</label><p>{selected.category}</p></div><div className="detail-block"><label>상세 내용</label><p>{selected.detail}</p></div><div className="modal-actions"><button className="secondary-button" onClick={()=>{setModal("document");}}>관련 문서 보기</button><button className="primary-button" onClick={()=>setModal(null)}>닫기</button></div></>:<><label className="form-field">이름 또는 제목<input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="예: 신규 방문간호 신청"/></label><label className="form-field">상세 내용<textarea value={newDetail} onChange={e=>setNewDetail(e.target.value)} placeholder="대상자, 분야, 요청 사항 등을 입력하세요." rows={4}/></label><div className="modal-actions"><button className="secondary-button" onClick={()=>setModal(null)}>취소</button><button className="primary-button" onClick={addRecord}><CheckCircle2 size={14}/> 등록하기</button></div></>}
    </div></div>}
  </div>;
}



function NurseJobsBoard({onNotify}:{onNotify:(message:string)=>void}) {
  const jobs=[
    {id:"CARE-2701",hospital:"서울바른세상병원",title:"간호·간병 통합서비스 병동 간호사",tags:["병동 간호","통합서비스"],region:"서울",area:"강남구",pay:"월 4,200~5,000만원",career:"경력 1년 이상",type:"정규직",shift:"3교대",deadline:"D-12",logo:"바른세상병원",featured:true},
    {id:"CARE-2702",hospital:"대림성모병원",title:"병동 경력간호사 모집 (3교대)",tags:["병동","유방센터"],region:"서울",area:"영등포구",pay:"월 4,000~4,800만원",career:"경력 2년 이상",type:"정규직",shift:"3교대",deadline:"D-18",logo:"대림성모병원"},
    {id:"CARE-2703",hospital:"목동현대요양병원",title:"재활 전문 간호사 채용",tags:["재활 간호","노인 간호"],region:"서울",area:"양천구",pay:"협의 후 결정",career:"경력 무관",type:"정규직",shift:"주간",deadline:"D-20",logo:"목동현대요양병원"},
    {id:"CARE-2704",hospital:"은평연세병원",title:"건강검진센터 간호팀장 모집",tags:["건강검진","팀장"],region:"서울",area:"은평구",pay:"월 4,500~5,300만원",career:"경력 10년 이상",type:"정규직",shift:"주간",deadline:"D-7",logo:"은평연세병원"},
    {id:"CARE-2705",hospital:"러스큘서울병원",title:"재활병동 및 통합병동 간호사",tags:["재활","통합병동"],region:"서울",area:"송파구",pay:"면접 후 결정",career:"경력 무관",type:"정규직",shift:"3교대",deadline:"D-25",logo:"러스큘서울병원"},
    {id:"CARE-2706",hospital:"나은병원",title:"QPS실 / CRM 간호사 모집",tags:["QPS","환자안전"],region:"인천",area:"부평구",pay:"면접 후 결정",career:"경력 2년 이상",type:"정규직",shift:"주간",deadline:"상시",logo:"나은병원"},
    {id:"CARE-2707",hospital:"마디세상병원",title:"재활 전문 간호사 (간호 1등급)",tags:["재활","전문간호"],region:"서울",area:"강서구",pay:"월 4,300~5,200만원",career:"경력 3년 이상",type:"정규직",shift:"협의",deadline:"D-15",logo:"마디세상병원"},
    {id:"CARE-2708",hospital:"강동스마일요양병원",title:"요양병원 병동 간호사",tags:["요양병원","노인 간호"],region:"경기",area:"하남시",pay:"월 3,800~4,600만원",career:"경력 무관",type:"정규직",shift:"2교대",deadline:"D-9",logo:"강동스마일요양병원"},
    {id:"CARE-2709",hospital:"화성디에스병원",title:"중환자실·일반병동 간호사",tags:["중환자실","병동"],region:"경기",area:"화성시",pay:"월 4,000~4,900만원",career:"경력 1년 이상",type:"정규직",shift:"3교대",deadline:"D-11",logo:"화성디에스병원"},
    {id:"CARE-2710",hospital:"강남세브란스병원",title:"계약직 간호사 채용",tags:["외래","전문센터"],region:"서울",area:"강남구",pay:"내규에 따름",career:"경력 무관",type:"계약직",shift:"주간",deadline:"D-5",logo:"강남세브란스병원"},
  ];
  const [query,setQuery]=useState("");
  const [region,setRegion]=useState("전체 지역");
  const [specialty,setSpecialty]=useState("전체 분야");
  const [selected,setSelected]=useState<(typeof jobs)[number]|null>(null);
  const [applied,setApplied]=useState<string[]>([]);
  const [saved,setSaved]=useState<string[]>([]);
  const list=jobs.filter(j=>(region==="전체 지역"||j.region===region)&&(specialty==="전체 분야"||j.tags.some(t=>t.includes(specialty)))&&[j.hospital,j.title,j.tags.join(" "),j.area].join(" ").toLowerCase().includes(query.toLowerCase()));
  const apply=(id:string)=>{if(applied.includes(id)){onNotify("이미 지원한 공고입니다.");return;}setApplied(v=>[...v,id]);onNotify("지원서가 접수되었습니다. 내 지원 현황에서 확인할 수 있습니다.");setSelected(null);};
  return <div>
    <div className="page-heading"><div><div className="eyebrow">NURSE CAREER · RECRUITMENT</div><h1>간호사 채용정보</h1><p>병원과 방문간호센터의 채용 기회를 확인하고 나의 경력에 맞는 공고에 지원하세요.</p></div><button className="secondary-button" onClick={()=>onNotify("이력서 관리 화면은 내 프로필에서 확인할 수 있습니다.")}>내 이력서 관리 <UserRound size={14}/></button></div>
    <section style={{background:"#eef0f7",border:"1px solid #e0e3ed",borderRadius:14,padding:20,marginBottom:24}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}><div><b style={{fontSize:17}}>너스케입 프로매칭</b><span style={{marginLeft:8,fontSize:11,color:"#85899a"}}>경력·전문분야 기반 추천</span></div><span style={{fontSize:12,color:"#356fbd"}}>추천 공고</span></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(205px,1fr))",gap:10}}>
        {jobs.filter(j=>j.featured||["CARE-2703","CARE-2707","CARE-2709"].includes(j.id)).slice(0,4).map(j=><button key={j.id} onClick={()=>setSelected(j)} style={{textAlign:"left",background:"#fff",border:"1px solid #e3e5eb",borderRadius:10,padding:14,minHeight:150,color:"#333"}}><b style={{display:"block",fontSize:13,lineHeight:1.5,minHeight:40}}>{j.title}</b><small style={{display:"block",color:"#8b8d96",margin:"8px 0"}}>{j.hospital} · {j.region}</small><b style={{color:"#df626b",fontSize:12}}>{j.pay}</b><span style={{display:"block",marginTop:12,color:"#426f9d",fontSize:11}}>공고 자세히 보기 →</span></button>)}
      </div>
    </section>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:12,flexWrap:"wrap",marginBottom:13}}><div><h2 style={{fontSize:20,margin:"0 0 5px"}}>병원·센터 채용공고</h2><p style={{margin:0,color:"#8c8d83",fontSize:11}}>근무 조건과 전문 분야를 비교하고 바로 지원할 수 있습니다.</p></div><b style={{fontSize:12,color:"#777c5c"}}>{list.length}개 공고</b></div>
    <div className="panel" style={{padding:14,display:"flex",gap:9,flexWrap:"wrap",marginBottom:14}}>
      <label className="module-search" style={{flex:"1 1 240px"}}><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="병원명, 직무, 전문 분야 검색"/></label>
      <select className="filter-select" value={region} onChange={e=>setRegion(e.target.value)} style={{height:38,border:"1px solid #e8e4d9",borderRadius:8,padding:"0 12px"}}><option>전체 지역</option><option>서울</option><option>경기</option><option>인천</option></select>
      <select className="filter-select" value={specialty} onChange={e=>setSpecialty(e.target.value)} style={{height:38,border:"1px solid #e8e4d9",borderRadius:8,padding:"0 12px"}}><option>전체 분야</option><option>재활</option><option>병동</option><option>노인</option><option>상처</option><option>중환자실</option></select>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(245px,1fr))",gap:12}}>
      {list.map(j=><article key={j.id} style={{background:"#fff",border:"1px solid #e1e5ee",borderRadius:11,padding:16,display:"flex",flexDirection:"column",minHeight:222}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"start"}}><div style={{width:42,height:42,borderRadius:9,background:"#f1f3f6",display:"grid",placeItems:"center",color:"#54739a",fontWeight:800,fontSize:11}}>{j.logo.slice(0,2)}</div><button onClick={()=>setSaved(v=>v.includes(j.id)?v.filter(x=>x!==j.id):[...v,j.id])} aria-label="관심 공고 저장" style={{border:0,background:"transparent",fontSize:20,color:saved.includes(j.id)?"#d6a74c":"#b4b6bc"}}>{saved.includes(j.id)?"★":"☆"}</button></div>
        <b style={{fontSize:14,marginTop:11,lineHeight:1.5}}>{j.hospital}</b><p style={{fontSize:12,lineHeight:1.55,minHeight:38,margin:"5px 0 9px",color:"#555"}}>{j.title}</p>
        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{j.tags.map(t=><span key={t} style={{fontSize:10,background:"#f1f3f7",padding:"4px 7px",borderRadius:5,color:"#65758a"}}>#{t}</span>)}</div>
        <div style={{marginTop:"auto",paddingTop:13,display:"flex",justifyContent:"space-between",gap:8,fontSize:11,color:"#858585"}}><span>{j.region} · {j.area}</span><span>{j.career}</span></div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:8}}><b style={{fontSize:12,color:"#df626b"}}>{j.pay}</b><small style={{color:"#d46b72"}}>{j.deadline}</small></div>
        <div style={{display:"flex",gap:7,marginTop:12}}><button className="secondary-button" style={{flex:1,justifyContent:"center"}} onClick={()=>setSelected(j)}>자세히 보기</button><button className="primary-button" style={{flex:1,justifyContent:"center"}} onClick={()=>apply(j.id)} disabled={applied.includes(j.id)}>{applied.includes(j.id)?"지원 완료":"지원하기"}</button></div>
      </article>)}
    </div>
    {list.length===0&&<div className="empty-state"><Search size={25}/><b>검색 조건에 맞는 공고가 없습니다.</b><span>지역이나 전문 분야 필터를 변경해 보세요.</span></div>}
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="edit-modal" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">JOB DETAIL · {selected.id}</span><h2>{selected.hospital}</h2></div><button onClick={()=>setSelected(null)}><X size={17}/></button></div><h3 style={{fontSize:16}}>{selected.title}</h3><p style={{color:"#777",lineHeight:1.7}}>{selected.region} {selected.area} · {selected.type} · {selected.shift}</p><div className="detail-block"><label>급여 조건</label><p>{selected.pay}</p></div><div className="detail-block"><label>경력 조건</label><p>{selected.career}</p></div><div className="detail-block"><label>전문 분야</label><p>{selected.tags.join(" · ")}</p></div><div className="detail-block"><label>채용 마감</label><p>{selected.deadline}</p></div><div className="modal-actions"><button className="secondary-button" onClick={()=>setSelected(null)}>닫기</button><button className="primary-button" onClick={()=>apply(selected.id)}>{applied.includes(selected.id)?"지원 완료":"지원하기"}</button></div></div></div>}
  </div>;
}


export function GuardianPortal(){
  const [section,setSection]=useState("home");
  const [month,setMonth]=useState(new Date(2026,11,1));
  const [selectedDay,setSelectedDay]=useState(22);
  const [detail,setDetail]=useState<"visit"|"nurse"|"request"|"document"|null>(null);
  const [notice,setNotice]=useState("");
  const [requestType,setRequestType]=useState("정기 방문간호");
  const [requestMemo,setRequestMemo]=useState("");
  const [message,setMessage]=useState("");
  const [messages,setMessages]=useState(["안녕하세요. 김정숙 어르신의 다음 방문은 12월 24일 오전 9시로 예정되어 있습니다."]);
  const elder={name:"김정숙",age:82,grade:"장기요양 1등급",address:"광주광역시 남구 봉선동",relation:"딸 · 김민지 보호자님"};
  const visits=[
    {day:2,time:"09:00",status:"방문 완료",kind:"정기 방문간호",nurse:"정수진 간호사",summary:"활력징후 확인 및 보행 재활",bp:"128/78 mmHg",pulse:"72회/분",temp:"36.5℃",sugar:"공복 혈당 112 mg/dL",action:"기립 시 어지럼 여부 확인. 보행 보조기를 이용해 실내 보행 훈련 10분 진행. 하지 근력 운동과 낙상 예방 교육 실시.",memo:"운동 후 피로감은 경미하며 휴식 후 회복함. 수분 섭취를 안내함.",image:"/images/home-visit.webp"},
    {day:9,time:"09:30",status:"방문 완료",kind:"재활 간호",nurse:"정수진 간호사",summary:"하지 근력 및 보행 상태 확인",bp:"126/76 mmHg",pulse:"74회/분",temp:"36.4℃",sugar:"-",action:"하지 관절 가동 범위 확인, 의자에서 일어서기 5회 반복, 실내 보행 시 균형 상태 관찰. 피부 압박 부위 이상 없음.",memo:"지난 방문 대비 보행 안정성이 유지됨. 미끄럼 방지 환경 점검을 권고함.",image:"/images/home-interior.webp"},
    {day:16,time:"09:00",status:"방문 완료",kind:"정기 방문간호",nurse:"정수진 간호사",summary:"건강 상태 및 복약 여부 확인",bp:"130/80 mmHg",pulse:"76회/분",temp:"36.6℃",sugar:"식후 혈당 148 mg/dL",action:"혈압·맥박·체온 측정. 복약 누락 여부 확인. 하지 부종 및 피부 상태 관찰. 보호자에게 복약 달력 사용법 안내.",memo:"혈압은 평소 범위 내이며, 저녁 약 복용 시간을 다시 안내함.",image:"/images/care-document.webp"},
    {day:22,time:"09:00",status:"방문 완료",kind:"재활 간호",nurse:"정수진 간호사",summary:"활력징후 확인 및 보행 재활",bp:"129/78 mmHg",pulse:"73회/분",temp:"36.5℃",sugar:"-",action:"① 혈압·맥박·체온 측정 ② 하지 근력 및 관절 움직임 확인 ③ 보행 보조기를 사용한 실내 왕복 보행 3회 ④ 낙상 위험 환경 확인 ⑤ 보호자에게 운동 시 부축 방법 안내.",memo:"방문 중 특이 응급 상황은 관찰되지 않음. 보행 시 방향 전환에서 약간의 불안정성이 있어 반드시 옆에서 부축하도록 안내함. 다음 방문에서도 보행 균형을 재평가할 예정.",image:"/images/home-visit.webp"},
    {day:24,time:"09:00",status:"방문 예정",kind:"정기 방문간호",nurse:"정수진 간호사",summary:"재활 상태 확인 및 정기 간호",bp:"방문 후 기록",pulse:"방문 후 기록",temp:"방문 후 기록",sugar:"방문 후 기록",action:"방문 후 간호 수행 내용과 측정 결과가 기록됩니다.",memo:"방문 예정입니다.",image:"/images/home-interior.webp"},
    {day:29,time:"09:30",status:"방문 예정",kind:"정기 방문간호",nurse:"정수진 간호사",summary:"연말 건강 상태 점검",bp:"방문 후 기록",pulse:"방문 후 기록",temp:"방문 후 기록",sugar:"방문 후 기록",action:"방문 후 기록 예정",memo:"방문 예정입니다.",image:"/images/home-interior.webp"}
  ];
  const nurses=[{name:"정수진",specialty:"노인 재활 · 방문간호",career:"경력 12년",region:"광주 남구",verified:true,phone:"센터를 통해 연결",photo:"/images/nurse-profile.webp"}];
  const docs=[["방문간호지시서","2026.11.30 발급 · 2027.02.28까지 유효","유효"],["장기요양급여 이용 계약서","2026.12.01 서비스 시작","서명 완료"],["개인정보 수집·이용 동의서","보호자 대리 동의 내역","확인 완료"]];
  const year=month.getFullYear(), mon=month.getMonth(), days=new Date(year,mon+1,0).getDate(), offset=new Date(year,mon,1).getDay();
  const dayVisits=visits.filter(v=>v.day===selectedDay);
  const monthLabel=`${year}년 ${mon+1}월`;
  const changeMonth=(n:number)=>setMonth(new Date(year,mon+n,1));
  const notify=(t:string)=>{setNotice(t);setTimeout(()=>setNotice(""),2600)};
  const nav=[["home","홈"],["calendar","방문 일정"],["reports","간호 리포트"],["nurse","담당 간호사"],["documents","문서함"],["support","센터 문의"]];
  return <div className="guardian-app" style={{minHeight:"100vh",background:"#f6f4ed",color:"#353a31",display:"flex",fontFamily:"inherit"}}>
    <aside style={{width:224,background:"#30392f",color:"#f7f6ee",padding:"22px 14px",display:"flex",flexDirection:"column",gap:18}}>
      <div role="button" tabIndex={0} aria-label="보호자 홈으로 이동" onClick={()=>{setSection("home");setDetail(null);setNotice("");}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSection("home");setDetail(null);setNotice("");}}} style={{fontSize:21,fontWeight:800,letterSpacing:1,padding:"4px 10px",cursor:"pointer"}}>♡ CARELINK<small style={{display:"block",fontSize:9,letterSpacing:2,opacity:.65}}>FAMILY CARE</small></div>
      <div style={{background:"#414b3e",borderRadius:12,padding:14}}><small style={{opacity:.7}}>보호자 계정</small><b style={{display:"block",marginTop:6}}>김민지 보호자님</b><small>김정숙 어르신의 가족</small></div>
      <small style={{letterSpacing:2,opacity:.55,padding:"0 8px"}}>MY FAMILY CARE</small>
      {nav.map(([id,label])=><button key={id} onClick={()=>setSection(id)} style={{border:0,borderRadius:9,padding:"12px 13px",textAlign:"left",background:section===id?"#e9eadb":"transparent",color:section===id?"#30392f":"#e7e9df",fontWeight:section===id?700:500,cursor:"pointer"}}>{label}</button>)}
      <div style={{marginTop:"auto",fontSize:11,opacity:.65,lineHeight:1.7}}>CARELINK 가족 케어<br/>연결된 어르신 1명</div>
    </aside>
    <main style={{flex:1,minWidth:0}}>
      <header style={{height:58,background:"#fff",borderBottom:"1px solid #e9e5da",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 30px"}}><b>CARELINK　›　{nav.find(x=>x[0]===section)?.[1]}</b><span style={{fontSize:12,color:"#777"}}>보호자 김민지님　<button onClick={()=>notify("새로운 알림이 없습니다.")} style={{marginLeft:12,border:"1px solid #e6e2d8",background:"#fff",borderRadius:8,padding:8}}>알림 ♧</button></span></header>
      <div style={{padding:"28px clamp(18px,3vw,42px)",maxWidth:1450,margin:"auto"}}>
        {section==="home"&&<>
          <div style={{fontSize:10,letterSpacing:2,color:"#8a9078",fontWeight:700}}>FAMILY CARE OVERVIEW · DECEMBER 2026</div>
          <h1 style={{fontSize:27,margin:"9px 0"}}>김민지 보호자님, 안녕하세요.</h1><p style={{color:"#77796f",marginTop:0}}>김정숙 어르신의 방문간호와 건강 상태를 확인하세요.</p>
          <section style={{display:"grid",gridTemplateColumns:"minmax(0,1.5fr) minmax(260px,1fr)",gap:16,marginTop:22}}>
            <article style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:16,padding:20,display:"flex",gap:18,alignItems:"center"}}><img src="/images/senior-profile.webp" style={{width:104,height:112,objectFit:"cover",borderRadius:12}}/><div><small style={{color:"#888"}}>연결된 어르신 · 보호자 관계: 딸</small><h2 style={{margin:"6px 0"}}>김정숙 어르신</h2><div style={{fontSize:13,color:"#777"}}>82세　·　장기요양 1등급</div><div style={{fontSize:12,color:"#777",marginTop:8}}>광주 남구 봉선동</div></div></article>
            <article style={{background:"#e9ecdf",borderRadius:16,padding:20}}><small>다음 방문 일정</small><h2 style={{fontSize:24,margin:"8px 0"}}>12월 24일 (목)</h2><b>오전 9:00 · 정수진 간호사</b><p style={{fontSize:12,color:"#69705e"}}>재활 상태 확인 및 정기 간호</p><button onClick={()=>{setSection("calendar");setSelectedDay(24)}} style={{border:0,background:"#657452",color:"white",borderRadius:8,padding:"9px 13px"}}>방문 일정 확인 →</button></article>
          </section>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:13,margin:"16px 0"}}>{[["이번 달 방문","6회","완료 4회 · 예정 2회"],["최근 간호 기록","12월 22일","방문 결과 확인 가능"],["담당 간호사","정수진 간호사","노인 재활 · 경력 12년"]].map(x=><div key={x[0]} style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:13,padding:17}}><small style={{color:"#888"}}>{x[0]}</small><h2 style={{margin:"7px 0"}}>{x[1]}</h2><small style={{color:"#777"}}>{x[2]}</small></div>)}</div>
          <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.4fr) minmax(260px,1fr)",gap:16}}>
            <section style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:14,padding:20}}><h3>최근 방문 리포트</h3><p style={{fontSize:12,color:"#888"}}>12월 22일 방문 · 정수진 간호사</p><b>활력징후 확인 및 보행 재활</b><p style={{fontSize:13,lineHeight:1.7,color:"#666"}}>혈압 129/78, 맥박 73회/분, 체온 36.5℃. 보행 보조기를 이용한 실내 보행 훈련과 낙상 예방 교육을 진행했습니다.</p><button onClick={()=>setSection("reports")} style={{border:0,background:"transparent",color:"#657452",fontWeight:700,padding:0}}>상세 간호 리포트 보기 →</button></section>
            <section style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:14,padding:20}}><h3>보호자 확인 사항</h3><p style={{fontSize:13,color:"#666",lineHeight:1.8}}>• 다음 방문: 12월 24일 오전 9시<br/>• 방문 후 간호 기록 확인<br/>• 방문간호지시서 유효기간: 2027년 2월 28일</p><button onClick={()=>setSection("documents")} style={{border:0,background:"transparent",color:"#657452",fontWeight:700,padding:0}}>문서 확인 →</button></section>
          </div>
        </>}
        {section==="calendar"&&<><div className="eyebrow">VISIT CALENDAR</div><h1>김정숙 어르신 방문 일정</h1><p style={{color:"#777"}}>이 보호자 계정에 연결된 김정숙 어르신의 일정만 표시합니다.</p>
          <section style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:15,padding:20,marginTop:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}><div style={{display:"flex",alignItems:"center",gap:14}}><button onClick={()=>changeMonth(-1)} aria-label="이전 달">‹</button><h2 style={{margin:0}}>{monthLabel}</h2><button onClick={()=>changeMonth(1)} aria-label="다음 달">›</button></div><small style={{color:"#888"}}>날짜를 선택하면 해당 일자의 방문 정보가 표시됩니다.</small></div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",gap:5}}>{["일","월","화","수","목","금","토"].map(d=><b key={d} style={{textAlign:"center",padding:9,color:"#858879"}}>{d}</b>)}{Array.from({length:offset},(_,i)=><div key={"e"+i}/>)}{Array.from({length:days},(_,i)=>{const d=i+1,vs=visits.filter(v=>v.day===d);return <button key={d} onClick={()=>setSelectedDay(d)} style={{minHeight:78,border: selectedDay===d?"2px solid #788565":"1px solid #eeeae1",borderRadius:9,background:selectedDay===d?"#f0f2e9":"#fff",textAlign:"left",padding:8,cursor:"pointer"}}><b>{d}</b>{vs.map(v=><small key={v.time} style={{display:"block",fontSize:9,marginTop:5,color:v.status==="방문 완료"?"#58734c":"#a17b3e",whiteSpace:"nowrap"}}>● {v.time} {v.status==="방문 완료"?"완료":"예정"}</small>)}</button>})}</div>
          </section>
          <section style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:15,padding:20,marginTop:15}}><h3>{month.getMonth() + 1}월 {selectedDay}일 방문 내역</h3>{dayVisits.length?dayVisits.map(v=><div key={v.time} style={{padding:"14px 0",borderTop:"1px solid #eee"}}><b>{v.time} · {v.kind}</b><span style={{float:"right",fontSize:12,color:v.status==="방문 완료"?"#58734c":"#a17b3e"}}>{v.status}</span><p style={{fontSize:13,color:"#666"}}>{v.nurse} · {v.summary}</p>{v.status==="방문 완료"&&<button onClick={()=>{setSelectedDay(selectedDay);setDetail("visit")}} className="primary-button">방문 리포트 보기</button>}</div>):<p style={{color:"#888"}}>선택한 날짜에는 등록된 방문 일정이 없습니다.</p>}</section>
        </>}
        {section==="reports"&&<><h1>간호 리포트</h1><p style={{color:"#777"}}>김정숙 어르신에게 실제로 등록된 방문 간호 기록을 확인하세요.</p>{visits.filter(v=>v.status==="방문 완료").slice().reverse().map(v=><article key={v.day} style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:14,padding:18,marginTop:13,display:"grid",gridTemplateColumns:"180px 1fr",gap:18}}><img src={v.image} style={{width:"100%",height:145,objectFit:"cover",borderRadius:10}}/><div><small style={{color:"#858879"}}>2026년 12월 {v.day}일 · {v.time} · {v.nurse}</small><h3 style={{margin:"7px 0"}}>{v.summary}</h3><p style={{fontSize:13,color:"#666"}}>혈압 {v.bp}　·　맥박 {v.pulse}　·　체온 {v.temp}</p><p style={{fontSize:13,lineHeight:1.7}}>{v.action}</p><button onClick={()=>setDetail("visit")} style={{border:0,background:"transparent",color:"#657452",fontWeight:700,padding:0}}>기록 전체 보기 →</button></div></article>)}</>}
        {section==="nurse"&&<><h1>담당 간호사</h1><p style={{color:"#777"}}>현재 김정숙 어르신의 방문간호를 담당하는 간호사입니다.</p>{nurses.map(n=><article key={n.name} style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:15,padding:20,display:"flex",gap:18,alignItems:"center",marginTop:18}}><img src={n.photo} style={{width:100,height:110,objectFit:"cover",borderRadius:12}}/><div style={{flex:1}}><h2>{n.name} 간호사 <span style={{fontSize:12,color:"#657452"}}>✓ 자격 확인</span></h2><p>{n.specialty} · {n.career} · {n.region}</p><small style={{color:"#888"}}>담당 어르신: 김정숙 어르신</small></div><button onClick={()=>notify("센터 문의를 통해 담당 간호사에게 전달됩니다.")} className="primary-button">문의 전달</button></article>)}</>}
        {section==="documents"&&<><h1>계약 및 문서함</h1><p style={{color:"#777"}}>김정숙 어르신의 서비스 이용과 관련된 문서만 표시합니다.</p><section style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:14,padding:10,marginTop:18}}>{docs.map(d=><div key={d[0]} style={{display:"flex",alignItems:"center",gap:14,padding:17,borderBottom:"1px solid #eee"}}><FileText/><div style={{flex:1}}><b>{d[0]}</b><small style={{display:"block",color:"#888",marginTop:5}}>{d[1]}</small></div><span style={{fontSize:12,color:"#657452"}}>{d[2]}</span><button onClick={()=>setDetail("document")}>보기</button></div>)}</section></>}
        {section==="support"&&<><h1>센터 문의</h1><p style={{color:"#777"}}>김정숙 어르신의 서비스에 관해 센터에 문의할 수 있습니다.</p><section style={{background:"#fff",border:"1px solid #e8e3d8",borderRadius:14,padding:20,marginTop:18}}><b>온유 방문간호센터</b><p style={{fontSize:13,color:"#777"}}>평일 09:00–18:00 · 대표 문의</p><div style={{background:"#f7f6f1",borderRadius:10,padding:14,minHeight:100}}>{messages.map((m,i)=><p key={i} style={{fontSize:13}}>{m}</p>)}</div><div style={{display:"flex",gap:8,marginTop:12}}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="문의 내용을 입력하세요" style={{flex:1,border:"1px solid #ddd",borderRadius:8,padding:12}}/><button onClick={()=>{if(message.trim()){setMessages(v=>[...v,message]);setMessage("");notify("문의가 접수되었습니다. (데모)");}}} className="primary-button">보내기</button></div></section></>}
      </div>
    </main>
    {detail&&<div onClick={()=>setDetail(null)} style={{position:"fixed",inset:0,background:"#0007",display:"grid",placeItems:"center",zIndex:50,padding:20}}><div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:16,padding:24,maxWidth:680,width:"100%",maxHeight:"90vh",overflow:"auto"}}><div style={{display:"flex",justifyContent:"space-between"}}><h2>{detail==="visit"?"방문 간호 상세 기록":detail==="nurse"?"담당 간호사":"문서 상세"}</h2><button onClick={()=>setDetail(null)}>닫기 ✕</button></div>{detail==="visit"?(()=>{const v=visits.find(x=>x.day===22)!;return <><img src={v.image} style={{width:"100%",height:190,objectFit:"cover",borderRadius:10}}/><h3>{v.summary}</h3><p>방문 일시: 2026.12.22 {v.time} · 담당: {v.nurse}</p><p>혈압 {v.bp} · 맥박 {v.pulse} · 체온 {v.temp}</p><h4>간호 수행 및 조치 사항</h4><p style={{lineHeight:1.8}}>{v.action}</p><h4>간호사 관찰 및 보호자 안내</h4><p style={{lineHeight:1.8}}>{v.memo}</p><small>※ 시연용 예시 데이터이며 실제 진료·간호 기록이 아닙니다.</small></>})():<p>김정숙 어르신에게 연결된 문서입니다. 실제 원본 파일 연동 전 시연용 정보입니다.</p>}</div></div>}
    {notice&&<div style={{position:"fixed",right:24,bottom:24,background:"#30392f",color:"#fff",padding:"13px 18px",borderRadius:10,zIndex:60}}>{notice}</div>}
  </div>;
}

export function NursePortal(){return <Portal role="nurse"/>;}
export function RecruitmentPortal(){return <Portal role="recruitment"/>;}
export function SchedulePortal(){return <Portal role="schedule"/>;}
export function SubscriptionPortal(){return <Portal role="subscription"/>;}
export function AdminPortal(){return <Portal role="admin"/>;}
\n
function NurseResume({person,privateView=false}:{
  person:{name:string;sub:string;category:string;detail:string;status:string;id:string};
  privateView?:boolean
}){
  const career = person.sub.match(/경력\s*(\d+)년/)?.[1] || "";
  const name = person.name.replace(" 간호사","");
  const printResume = () => {
    const node = document.getElementById("carelink-resume-paper");
    if(!node) return;
    const w = window.open("","_blank");
    if(!w) return;
    w.document.write('<html><head><title>간호사 이력서</title></head><body>'+node.outerHTML+'</body></html>');
    w.document.close();
    w.onload = () => w.print();
    setTimeout(()=>w.print(),500);
  };
  return <div style={{background:"#eeefec",padding:16}}>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:14}}>
      <button type="button" onClick={printResume}
        style={{padding:"10px 16px",background:"#40563c",color:"#fff",border:0,borderRadius:7,cursor:"pointer"}}>
        인쇄 / PDF 저장
      </button>
    </div>
    <article id="carelink-resume-paper" style={{
      background:"#fff",color:"#171717",padding:"36px 30px",
      width:"100%",boxSizing:"border-box",fontFamily:"Arial,sans-serif",
      fontSize:13,lineHeight:1.8
    }}>
      <div style={{display:"flex",justifyContent:"space-between",gap:20}}>
        <div>
          <small style={{color:"#888"}}>CARELINK · 시연용 이력서</small>
          <h1 style={{fontSize:32,margin:"6px 0"}}>{name}</h1>
          <h3 style={{color:"#417c9d",margin:"0 0 16px"}}>지원 직무 : 방문간호사</h3>
          <div><b>전문 분야</b>　{person.category}</div>
          <div><b>경력</b>　{career ? career+"년" : "상세 확인 필요"}</div>
          <div><b>기본 정보</b>　{person.sub}</div>
          {!privateView&&<div><b>연락처</b>　센터를 통해 확인</div>}
        </div>
        <img src="/images/nurse-profile.webp"
          alt="시연용 프로필 사진"
          style={{width:95,height:125,objectFit:"cover"}}/>
      </div>

      <hr style={{border:0,borderTop:"2px solid #222",margin:"24px 0"}}/>

      <h3 style={{borderBottom:"1px solid #222",paddingBottom:7}}>학력 사항</h3>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
        <tbody>
          <tr style={{borderBottom:"1px solid #ccc"}}>
            <td style={{padding:10}}>학력</td>
            <td>간호학과</td>
            <td>졸업 (시연용)</td>
          </tr>
        </tbody>
      </table>

      <h3 style={{borderBottom:"1px solid #222",paddingBottom:7,marginTop:30}}>경력 사항</h3>
      <b>방문간호 및 임상 간호 경력</b>
      <p>{person.sub}</p>
      <div style={{borderLeft:"2px solid #aaa",paddingLeft:14}}>
        <b>[주요 업무 : {person.category}]</b>
        <p>{person.detail}</p>
        <ul>
          <li>대상자 건강 상태 및 활력징후 확인</li>
          <li>방문간호 수행 및 간호 기록 작성</li>
          <li>보호자 교육 및 센터 업무 협업</li>
        </ul>
      </div>

      <h3 style={{borderBottom:"1px solid #222",paddingBottom:7,marginTop:30}}>보유 기술 및 자격증</h3>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div>
          <b>전문 간호 역량</b>
          {[person.category,"방문간호 기록","환자 상태 관찰","보호자 상담"].map(x=>
            <div key={x} style={{background:"#f5f5f5",padding:9,marginTop:6}}>{x}</div>
          )}
        </div>
        <div>
          <b>자격 및 검증 상태</b>
          {["간호사 면허 · 증빙 확인 대상",person.status,"방문간호 전문 분야",person.id].map(x=>
            <div key={x} style={{background:"#f5f5f5",padding:9,marginTop:6}}>{x}</div>
          )}
        </div>
      </div>

      <h3 style={{borderBottom:"1px solid #222",paddingBottom:7,marginTop:30}}>근무 및 활동 정보</h3>
      <p>{person.sub}</p>
      <p>{person.detail}</p>

      <div style={{textAlign:"center",marginTop:40}}>
        <small style={{color:"#888"}}>본 문서는 CARELINK 시연용 가상 이력서입니다.</small>
        <h3>{name} 간호사</h3>
      </div>
    </article>
  </div>;
}

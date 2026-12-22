"use client";

import {
  useEffect, useMemo, useState, FormEvent
} from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Stethoscope, Heart,
  CalendarDays, BriefcaseBusiness, ClipboardList,
  FileText, Wallet, MessageCircle, Settings,
  Search, Bell, Plus, ArrowRight, ChevronDown,
  MoreHorizontal, Activity, MapPin, Clock,
  CheckCircle2, AlertCircle, X, Filter,
  TrendingUp, UserRound, Building2, Download,
  Pencil, Trash2, Eye, ShieldCheck, Menu,
  FileCheck, UserPlus, CalendarCheck, Sparkles
} from "lucide-react";

type RecordItem = {
  id: string;
  name: string;
  sub: string;
  category: string;
  status: string;
  date: string;
  detail: string;
};

const initialData: Record<string, RecordItem[]> = {
  patients: [
    {id:"P-1001",name:"김정희",sub:"82세 · 여성 · 1등급",category:"재활 간호",status:"이용 중",date:"2026.12.21",detail:"광주 남구 봉선동"},
    {id:"P-1002",name:"박영숙",sub:"76세 · 여성 · 2등급",category:"만성질환 관리",status:"신규 신청",date:"2026.12.21",detail:"광주 서구 화정동"},
    {id:"P-1003",name:"이순자",sub:"89세 · 여성 · 3등급",category:"욕창 및 상처 간호",status:"검토 중",date:"2026.12.20",detail:"광주 남구 주월동"},
    {id:"P-1004",name:"최명자",sub:"74세 · 여성 · 2등급",category:"노인성 질환 관리",status:"이용 중",date:"2026.12.20",detail:"광주 북구 운암동"},
    {id:"P-1005",name:"정영희",sub:"81세 · 여성 · 1등급",category:"방문간호",status:"상담 예정",date:"2026.12.19",detail:"광주 광산구 수완동"}
  ],
  nurses: [
    {id:"N-2001",name:"정수진",sub:"간호사 · 경력 12년",category:"재활 간호",status:"활동 중",date:"2026.12.21",detail:"광주 남구 · 면허 검증 완료"},
    {id:"N-2002",name:"김현아",sub:"간호사 · 경력 9년",category:"만성질환 관리",status:"활동 중",date:"2026.12.21",detail:"광주 서구 · 면허 검증 완료"},
    {id:"N-2003",name:"박은정",sub:"간호사 · 경력 7년",category:"상처 및 욕창 간호",status:"검증 대기",date:"2026.12.20",detail:"광주 북구 · 서류 심사 중"},
    {id:"N-2004",name:"이혜진",sub:"간호사 · 경력 15년",category:"노인 전문 간호",status:"활동 중",date:"2026.12.19",detail:"광주 광산구 · 면허 검증 완료"}
  ],
  matches: [
    {id:"M-3001",name:"김정희 → 정수진",sub:"환자 P-1001 · 간호사 N-2001",category:"재활 간호",status:"신규 신청",date:"2026.12.21",detail:"광주 남구 · 희망 09:00"},
    {id:"M-3002",name:"박영숙 → 김현아",sub:"환자 P-1002 · 간호사 N-2002",category:"만성질환 관리",status:"검토 중",date:"2026.12.21",detail:"광주 서구 · 희망 10:30"},
    {id:"M-3003",name:"이순자 → 박은정",sub:"환자 P-1003 · 간호사 N-2003",category:"상처 간호",status:"간호사 대기",date:"2026.12.20",detail:"광주 남구 · 희망 13:00"}
  ],
  visits: [
    {id:"V-4001",name:"김정희 어르신",sub:"정수진 간호사 · 09:00",category:"재활 간호",status:"완료",date:"2026.12.21",detail:"광주 남구 봉선동"},
    {id:"V-4002",name:"박영숙 어르신",sub:"김현아 간호사 · 10:30",category:"만성질환 관리",status:"진행 중",date:"2026.12.21",detail:"광주 서구 화정동"},
    {id:"V-4003",name:"이순자 어르신",sub:"박은정 간호사 · 13:00",category:"상처 간호",status:"예정",date:"2026.12.21",detail:"광주 남구 주월동"},
    {id:"V-4004",name:"최명자 어르신",sub:"이혜진 간호사 · 15:00",category:"건강 상태 확인",status:"예정",date:"2026.12.21",detail:"광주 북구 운암동"}
  ],
  jobs: [
    {id:"J-5001",name:"재활 전문 간호사 모집",sub:"정규직 · 주 5일",category:"재활 간호",status:"모집 중",date:"2026.12.21",detail:"광주 남구"},
    {id:"J-5002",name:"방문간호 프리랜서 모집",sub:"파트타임 · 일정 협의",category:"노인 전문 간호",status:"모집 중",date:"2026.12.20",detail:"광주 전 지역"}
  ],
  applications: [
    {id:"A-6001",name:"최은정",sub:"경력 11년 · 간호사",category:"재활 간호",status:"검토 중",date:"2026.12.21",detail:"재활 전문 경력 보유"},
    {id:"A-6002",name:"한지영",sub:"경력 8년 · 간호사",category:"노인 간호",status:"서류 접수",date:"2026.12.20",detail:"방문간호 경력 보유"}
  ],
  documents: [
    {id:"D-7001",name:"김정희 방문간호지시서",sub:"환자 P-1001",category:"방문간호지시서",status:"검토 완료",date:"2026.12.21",detail:"유효기간 확인 필요"},
    {id:"D-7002",name:"정수진 간호사 면허증",sub:"간호사 N-2001",category:"자격 증빙",status:"검증 완료",date:"2026.12.20",detail:"검증 상태 확인"},
    {id:"D-7003",name:"박영숙 서비스 계약서",sub:"환자 P-1002",category:"서비스 계약",status:"검토 대기",date:"2026.12.20",detail:"서명 확인 필요"}
  ],
  settlements: [
    {id:"S-8001",name:"2026년 12월 방문 실적",sub:"센터 전체 · 426건",category:"월간 실적",status:"집계 중",date:"2026.12.21",detail:"실제 청구 금액 아님"},
    {id:"S-8002",name:"간호사 활동 현황",sub:"활동 인력 36명",category:"인력 통계",status:"확인 완료",date:"2026.12.21",detail:"데모 통계"}
  ],
  notices: [
    {id:"N-9001",name:"센터 운영 공지",sub:"전체 직원 대상",category:"공지",status:"게시 중",date:"2026.12.21",detail:"운영 안내"},
    {id:"N-9002",name:"방문 기록 작성 안내",sub:"간호사 대상",category:"업무 안내",status:"게시 중",date:"2026.12.20",detail:"방문 기록 작성 기준"}
  ],
  settings: [
    {id:"C-001",name:"온유 방문간호센터",sub:"센터 관리자 · 광주광역시 남구",category:"센터 정보",status:"운영 중",date:"2026.12.21",detail:"센터 기본 정보"},
    {id:"C-002",name:"CARELINK PRO",sub:"월 구독형 · 데모 요금제",category:"구독",status:"체험 중",date:"2026.12.21",detail:"실제 결제 미연동"}
  ]
};

const menu = [
  {section:"WORKSPACE",items:[
    ["dashboard","대시보드",LayoutDashboard],
    ["patients","환자 및 보호자",Users],
    ["nurses","간호사 관리",Stethoscope],
    ["matches","간호사 매칭",Heart],
    ["visits","방문 일정",CalendarDays]
  ]},
  {section:"OPERATIONS",items:[
    ["jobs","채용 및 지원",BriefcaseBusiness],
    ["applications","지원자 관리",UserPlus],
    ["records","방문 기록",ClipboardList],
    ["documents","문서 관리",FileText],
    ["settlements","정산 및 통계",Wallet]
  ]},
  {section:"MANAGEMENT",items:[
    ["notices","공지 및 문의",MessageCircle],
    ["settings","센터 설정",Settings]
  ]}
] as const;

const config: Record<string,{title:string;description:string;button:string;columns:string[];fields:string[]}> = {
  patients:{title:"환자 및 보호자",description:"환자 정보와 보호자 연결, 장기요양 등급 및 서비스 상태를 관리합니다.",button:"환자 등록",columns:["환자 정보","전문 분야","거주 지역","등록일","상태"],fields:["이름","연령 및 성별","전문 분야","주소"]},
  nurses:{title:"간호사 관리",description:"간호사 면허, 경력, 전문 분야 및 활동 지역을 통합 관리합니다.",button:"간호사 등록",columns:["간호사 정보","전문 분야","활동 지역","등록일","상태"],fields:["이름","경력","전문 분야","활동 지역"]},
  matches:{title:"간호사 매칭",description:"환자의 서비스 요구와 간호사의 전문성·지역·일정을 비교하고 배정을 관리합니다.",button:"매칭 신청",columns:["환자 · 간호사","전문 분야","배정 조건","신청일","상태"],fields:["환자 이름","간호사 이름","전문 분야","희망 지역"]},
  visits:{title:"방문 일정",description:"일별 방문 일정과 간호사 배정, 방문 진행 상태를 관리합니다.",button:"방문 일정 등록",columns:["방문 대상","담당 간호사","서비스 유형","방문일","상태"],fields:["환자 이름","담당 간호사","서비스 유형","방문 시간"]},
  jobs:{title:"채용 공고",description:"센터의 간호 인력 수요와 채용 조건을 등록하고 관리합니다.",button:"구인 공고 등록",columns:["공고명","고용 조건","전문 분야","등록일","상태"],fields:["공고 제목","고용 형태","전문 분야","근무 지역"]},
  applications:{title:"지원자 관리",description:"간호사 지원서를 검토하고 채용 단계를 관리합니다.",button:"지원자 등록",columns:["지원자","경력","지원 분야","지원일","상태"],fields:["지원자 이름","경력","지원 분야","소개"]},
  records:{title:"방문 기록",description:"간호 수행 내역, 활력징후 및 방문 결과를 관리합니다.",button:"기록 작성",columns:["방문 대상","담당 간호사","기록 유형","작성일","상태"],fields:["환자 이름","담당 간호사","기록 유형","특이사항"]},
  documents:{title:"문서 관리",description:"방문간호지시서, 자격 증빙, 서비스 계약 및 동의서를 관리합니다.",button:"문서 등록",columns:["문서명","대상","문서 유형","등록일","상태"],fields:["문서명","대상자","문서 유형","비고"]},
  settlements:{title:"정산 및 통계",description:"방문 실적, 인력 운영 현황 및 센터별 운영 지표를 확인합니다.",button:"통계 내보내기",columns:["항목","대상","분류","기준일","상태"],fields:["항목명","대상","분류","설명"]},
  notices:{title:"공지 및 문의",description:"센터 운영 공지와 업무 안내, 문의 사항을 관리합니다.",button:"공지 작성",columns:["제목","대상","분류","등록일","상태"],fields:["제목","대상","분류","내용"]},
  settings:{title:"센터 설정",description:"센터 기본 정보, 직원, 권한 및 구독 정보를 관리합니다.",button:"설정 항목 추가",columns:["항목","설명","유형","수정일","상태"],fields:["항목명","설명","유형","상태"]}
};

const statusClass = (s:string) => {
  if(["완료","검증 완료","검토 완료","운영 중","활동 중","게시 중","확인 완료"].includes(s)) return "success";
  if(["신규 신청","검토 중","검토 대기","간호사 대기","집계 중","진행 중","체험 중"].includes(s)) return "warning";
  if(["거절","취소","만료","중단"].includes(s)) return "danger";
  return "neutral";
};

export default function Workspace(){
  const pathname = usePathname();
  const key = pathname === "/" ? "dashboard" : pathname.split("/")[1] || "dashboard";
  const active = config[key] ? key : key === "records" ? "records" : "dashboard";
  const [data,setData] = useState(initialData);
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("전체");
  const [modal,setModal] = useState(false);
  const [selected,setSelected] = useState<RecordItem|null>(null);
  const [form,setForm] = useState(["","","",""]);
  const [mobileOpen,setMobileOpen] = useState(false);
  const [notice,setNotice] = useState("");
  const [docPreview,setDocPreview] = useState(false);

  useEffect(()=>{
    try {
      const saved = localStorage.getItem("carelink-demo-data");
      if(saved) setData({...initialData,...JSON.parse(saved)});
    } catch {}
  },[]);

  useEffect(()=>{
    try { localStorage.setItem("carelink-demo-data",JSON.stringify(data)); } catch {}
  },[data]);

  const items = data[active] || [];
  const filtered = useMemo(()=>items.filter(x=>{
    const match = [x.id,x.name,x.sub,x.category,x.detail].join(" ").toLowerCase().includes(search.toLowerCase());
    return match && (filter==="전체" || x.status===filter);
  }),[items,search,filter]);

  const allItems = Object.values(data).flat();
  const count = (k:string)=>data[k]?.length || 0;

  const openCreate = ()=>{
    setSelected(null);
    setForm(["","","",""]);
    setModal(true);
  };

  const openEdit = (item:RecordItem)=>{
    setSelected(item);
    setForm([item.name,item.sub,item.category,item.detail]);
    setModal(true);
  };

  const saveItem = (e:FormEvent)=>{
    e.preventDefault();
    const cfg = config[active];
    if(!cfg) return;
    if(selected){
      setData(prev=>({...prev,[active]:prev[active].map(x=>x.id===selected.id?{...x,name:form[0],sub:form[1],category:form[2],detail:form[3]}:x)}));
      setNotice("정보가 수정되었습니다.");
    } else {
      const item:RecordItem = {
        id:`${active.toUpperCase()}-${Date.now().toString().slice(-6)}`,
        name:form[0],sub:form[1],category:form[2],
        detail:form[3],status:active==="patients"?"신규 신청":active==="nurses"?"검증 대기":active==="visits"?"예정":"검토 중",
        date:new Date().toLocaleDateString("ko-KR")
      };
      setData(prev=>({...prev,[active]:[item,...(prev[active]||[])]}));
      setNotice("새 항목이 등록되었습니다.");
    }
    setModal(false);
  };

  const updateStatus=(item:RecordItem)=>{
    const states = ["신규 신청","검토 중","활동 중","진행 중","완료","보류","취소"];
    const next = states[(states.indexOf(item.status)+1)%states.length];
    setData(prev=>({...prev,[active]:prev[active].map(x=>x.id===item.id?{...x,status:next}:x)}));
    setNotice(`상태가 '${next}'(으)로 변경되었습니다.`);
  };

  const removeItem=(item:RecordItem)=>{
    if(!window.confirm(`${item.name} 항목을 삭제할까요?`)) return;
    setData(prev=>({...prev,[active]:prev[active].filter(x=>x.id!==item.id)}));
    setNotice("항목이 삭제되었습니다.");
  };

  const page = config[active];

  return (
    <div className="cl-shell">
      <aside className={`cl-sidebar ${mobileOpen?"mobile-open":""}`}>
        <a href="/" className="cl-brand">
          <span className="brand-mark"><Heart size={23}/></span>
          <span><b>carelink<span>.</span></b><small>VISITING CARE PLATFORM</small></span>
        </a>
        <div className="cl-center">
          <span className="center-icon"><Building2 size={19}/></span>
          <span><b>온유 방문간호센터</b><small>센터 관리자 계정</small></span>
          <ChevronDown size={16}/>
        </div>
        <nav className="cl-nav">
          {menu.map(group=><div className="nav-group" key={group.section}>
            <p>{group.section}</p>
            {group.items.map(([id,label,Icon])=><a
              href={id==="dashboard"?"/":`/${id}`}
              key={id}
              onClick={()=>setMobileOpen(false)}
              className={`nav-link ${active===id?"active":""}`}>
              <Icon size={18}/><span>{label}</span>
              {id==="matches"&&<em>8</em>}
            </a>)}
          </div>)}
        </nav>
        <div className="cl-help">
          <MessageCircle size={19}/>
          <b>도움이 필요하신가요?</b>
          <span>CARELINK 운영팀이 도와드립니다.</span>
          <a href="/notices">문의하기 <ArrowRight size={13}/></a>
        </div>
        <div className="cl-profile">
          <span className="avatar">윤</span>
          <span><b>윤서연</b><small>센터 운영 관리자</small></span>
          <MoreHorizontal size={19}/>
        </div>
      </aside>

      <main className="cl-main">
        <header className="cl-topbar">
          <button className="mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button>
          <div className="breadcrumbs">온유 방문간호센터 <span>›</span> <b>{page?.title||"대시보드"}</b></div>
          <div className="top-actions">
            <label className="global-search"><Search size={16}/><input placeholder="환자, 간호사, 업무 검색" value={search} onChange={e=>setSearch(e.target.value)}/><kbd>⌘ K</kbd></label>
            <button className="icon-button" onClick={()=>setNotice("새로운 알림이 없습니다.")}><Bell size={19}/><i/></button>
            <span className="top-avatar">윤</span>
          </div>
        </header>

        <div className="cl-content">
          {notice&&<div className="toast"><CheckCircle2 size={16}/>{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}

          {active==="dashboard"?(
            <>
              <div className="welcome-row">
                <div><div className="eyebrow"><Sparkles size={13}/> MONDAY, DECEMBER 21, 2026</div>
                  <h1>안녕하세요, 윤서연님 반가워요.</h1>
                  <p>오늘도 어르신들의 건강한 일상을 함께 만들어가요.</p></div>
                <button className="primary-button" onClick={()=>{window.location.href="/patients"}}><Plus size={17}/> 환자 등록</button>
              </div>

              <div className="metric-grid">
                {[
                  ["등록 환자",count("patients"),"명",Users,"+12","지난달 대비"],
                  ["활동 간호사",count("nurses"),"명",Stethoscope,"+4","지난달 대비"],
                  ["매칭 진행",count("matches"),"건",Heart,"8건","신규 확인 필요"],
                  ["이번 달 방문",count("visits"),"건",CalendarCheck,"+8.4%","전월 대비"]
                ].map(([label,value,unit,Icon,delta,desc]:any)=><div className="metric-card" key={label}>
                  <div className="metric-head"><span>{label}</span><i><Icon size={19}/></i></div>
                  <strong>{value}<small>{unit}</small></strong>
                  <p>{delta} <span>{desc}</span></p>
                </div>)}
              </div>

              <div className="notice-strip"><Activity size={21}/><div><b>이번 주 운영 현황을 확인해 보세요.</b><span>매칭 신청과 방문 일정을 확인하고 필요한 업무를 처리하세요.</span></div><a href="/matches">매칭 확인하기 <ArrowRight size={14}/></a></div>

              <div className="dashboard-grid">
                <section className="panel">
                  <div className="panel-heading"><div><h3>최근 매칭 신청</h3><p>보호자가 요청한 방문간호 서비스</p></div><a href="/matches">전체 보기 <ArrowRight size={14}/></a></div>
                  <div className="table-wrap"><table><thead><tr><th>환자 정보</th><th>전문 분야</th><th>방문 지역</th><th>신청일</th><th>상태</th></tr></thead>
                    <tbody>{data.matches.slice(0,4).map(x=><tr key={x.id}><td><b>{x.name.split(" → ")[0]}</b><small>{x.sub}</small></td><td>{x.category}</td><td>{x.detail}</td><td>{x.date}</td><td><span className={`status ${statusClass(x.status)}`}>{x.status}</span></td></tr>)}</tbody>
                  </table></div>
                </section>
                <section className="panel schedule-panel">
                  <div className="panel-heading"><div><h3>오늘의 방문 일정</h3><p>2026년 12월 21일 월요일</p></div><CalendarDays size={19}/></div>
                  {data.visits.slice(0,4).map(x=><div className="schedule-item" key={x.id}><time>{x.sub.split("·").pop()?.trim()}</time><i/><div><b>{x.name}</b><span>{x.sub.split("·")[0]} · {x.category}</span></div></div>)}
                  <a className="schedule-link" href="/visits">전체 일정 확인하기 <ArrowRight size={14}/></a>
                </section>
                <section className="panel">
                  <div className="panel-heading"><div><h3>활동 간호사</h3><p>센터 소속 전문 간호 인력</p></div><a href="/nurses">간호사 관리 <ArrowRight size={14}/></a></div>
                  <div className="nurse-list">{data.nurses.slice(0,3).map(x=><div className="nurse-item" key={x.id}><span className="avatar">{x.name[0]}</span><div><b>{x.name}</b><span>{x.sub} · {x.category}</span></div><span className={`status ${statusClass(x.status)}`}>{x.status}</span></div>)}</div>
                </section>
                <section className="panel quick-panel">
                  <div className="panel-heading"><div><h3>빠른 업무 바로가기</h3><p>자주 사용하는 기능</p></div></div>
                  <div className="quick-grid">
                    {[
                      ["환자 등록","/patients",UserPlus],
                      ["매칭 신청 관리","/matches",Heart],
                      ["방문 일정","/visits",CalendarDays],
                      ["문서 관리","/documents",FileText]
                    ].map(([label,url,Icon]:any)=><a href={url} key={url}><Icon size={18}/>{label}<ArrowRight size={13}/></a>)}
                  </div>
                </section>
              </div>
            </>
          ):page?(
            <>
              <div className="page-heading">
                <div><div className="eyebrow">CARELINK WORKSPACE / OPERATIONS</div><h1>{page.title}</h1><p>{page.description}</p></div>
                <button className="primary-button" onClick={active==="settlements"?()=>setNotice("통계 내보내기 기능은 후속 파일 연동 단계에서 활성화됩니다."):openCreate}><Plus size={17}/>{page.button}</button>
              </div>
              <div className="module-stats">
                <div><span>전체 항목</span><b>{items.length}</b></div>
                <div><span>진행 및 검토</span><b>{items.filter(x=>["신규 신청","검토 중","검토 대기","진행 중","집계 중"].includes(x.status)).length}</b></div>
                <div><span>완료 및 활성</span><b>{items.filter(x=>["완료","검증 완료","활동 중","이용 중","운영 중","게시 중","확인 완료"].includes(x.status)).length}</b></div>
              </div>
              <section className="panel module-panel">
                <div className="toolbar">
                  <label className="module-search"><Search size={16}/><input placeholder="이름, 항목, 지역 검색" value={search} onChange={e=>setSearch(e.target.value)}/></label>
                  <label className="filter-select"><Filter size={15}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>전체</option>{Array.from(new Set(items.map(x=>x.status))).map(s=><option key={s}>{s}</option>)}</select></label>
                  <span className="result-count">총 <b>{filtered.length}</b>건</span>
                </div>
                <div className="table-wrap"><table className="data-table"><thead><tr>{page.columns.map(c=><th key={c}>{c}</th>)}<th>관리</th></tr></thead>
                  <tbody>{filtered.map(item=><tr key={item.id} onClick={()=>{if(active==="documents"){setSelected(item);setDocPreview(true);}}} style={active==="documents"?{cursor:"pointer"}:{}}>
                    <td><b>{item.name}</b><small>{item.id} · {item.sub}</small></td>
                    <td>{item.category}</td><td>{item.detail}</td><td>{item.date}</td>
                    <td><button className={`status ${statusClass(item.status)} status-button`} onClick={()=>updateStatus(item)}>{item.status} <ChevronDown size={12}/></button></td>
                    <td><div className="row-actions"><button title="수정" onClick={()=>openEdit(item)}><Pencil size={15}/></button><button title="삭제" onClick={()=>removeItem(item)}><Trash2 size={15}/></button></div></td>
                  </tr>)}</tbody>
                </table>
                {filtered.length===0&&<div className="empty-state"><Search size={28}/><b>검색 결과가 없습니다.</b><span>검색어나 필터를 변경해 보세요.</span></div>}
                </div>
                <div className="table-footer">데모 데이터 · 브라우저에 자동 저장됩니다. <span>{filtered.length}개 항목 표시</span></div>
              </section>
              <div className="module-note"><ShieldCheck size={18}/><div><b>CARELINK 데이터 관리</b><span>현재 화면은 시연용 가상 데이터를 사용합니다. 실제 환자 의료정보 및 외부 결제 데이터와 연결된 상태가 아닙니다.</span></div></div>
            </>
          ):(
            <div className="empty-state"><AlertCircle/><b>페이지를 찾을 수 없습니다.</b><a href="/">대시보드로 이동</a></div>
          )}
        </div>
      </main>

      {docPreview&&selected&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setDocPreview(false)}}>
        <section className="edit-modal demo-modal" onClick={e=>e.stopPropagation()}>
          <div className="modal-heading"><div><span className="eyebrow">CARELINK / DOCUMENT PREVIEW</span><h2>{selected.name}</h2></div><button onClick={()=>setDocPreview(false)}><X/></button></div>
          <div className="document-preview"><div className="preview-top"><span>CARELINK · VISITING NURSING CARE</span><span>{selected.id}</span></div><div className="preview-paper"><div className="paper-brand">CARELINK <small>VISITING NURSING CARE</small></div><h3>{selected.name}</h3><p className="paper-sub">방문간호 서비스 관련 업무 문서 · 시연용 샘플</p><div className="paper-line"/><p><b>대상자</b>　{selected.sub}</p><p><b>문서 유형</b>　{selected.category}</p><p><b>등록일</b>　{selected.date}</p><p><b>문서 상태</b>　{selected.status}</p><div className="paper-line"/><p className="paper-detail">{selected.detail}</p><div className="paper-stamp">DEMO COPY</div><div className="paper-sign">확인 담당자 __________________</div></div></div>
          <div className="modal-actions"><button className="secondary-button" onClick={()=>setNotice("시연용 문서 다운로드는 샘플 문서 미리보기로 제공됩니다.")}>문서 다운로드</button><button className="primary-button" onClick={()=>setDocPreview(false)}>닫기</button></div>
        </section>
      </div>}

      {modal&&page&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}>
        <form className="edit-modal" onSubmit={saveItem}>
          <div className="modal-heading"><div><span className="eyebrow">CARELINK / DATA MANAGEMENT</span><h2>{selected?"정보 수정":page.button}</h2></div><button type="button" onClick={()=>setModal(false)}><X/></button></div>
          {page.fields.map((field,i)=><label className="form-field" key={field}>{field}<input required={i===0} value={form[i]} onChange={e=>setForm(prev=>prev.map((v,j)=>j===i?e.target.value:v))} placeholder={`${field} 입력`}/></label>)}
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>취소</button><button className="primary-button" type="submit">저장하기</button></div>
        </form>
      </div>}
    </div>
  );
}

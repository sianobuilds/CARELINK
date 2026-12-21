"use client";

import {useEffect,useState} from "react";
import Link from "next/link";

const API=process.env.NEXT_PUBLIC_API_URL||"http://localhost:8001"\;

export default function AdminPage(){
  const [data,setData]=useState<any>(null);
  const [logs,setLogs]=useState<any[]>([]);
  const [error,setError]=useState("");
  const [user,setUser]=useState<any>(null);

  useEffect(()=>{
    const token=sessionStorage.getItem("carelink_token");
    const u=sessionStorage.getItem("carelink_user");

    if(!token){setError("로그인이 필요합니다.");return;}
    if(u)setUser(JSON.parse(u));

    const headers={Authorization:`Bearer ${token}`};

    Promise.all([
      fetch(`${API}/api/v2/admin/overview`,{headers}).then(r=>r.json()),
      fetch(`${API}/api/v2/admin/activity`,{headers}).then(r=>r.json())
    ]).then(([a,b])=>{
      if(a.detail)throw new Error(a.detail);
      setData(a);setLogs(b);
    }).catch(e=>setError(e.message));
  },[]);

  async function download(type:string){
    const token=sessionStorage.getItem("carelink_token");
    const r=await fetch(`${API}/api/v2/admin/export/${type}`,{
      headers:{Authorization:`Bearer ${token}`}
    });
    if(!r.ok){setError("내보내기 권한을 확인하세요.");return;}
    const blob=await r.blob();
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download=`carelink_${type}.csv`;a.click();
    URL.revokeObjectURL(url);
  }

  const tiles=[
    ["등록 환자","patients"],["간호 인력","nurses"],
    ["방문 일정","visits"],["완료 방문","completed_visits"],
    ["간호 기록","care_records"],["채용 지원","applications"],
    ["매칭 신청","matching_requests"],["감사 이벤트","audit_events"]
  ];

  return <main style={{background:"#f5f2e9",minHeight:"100vh",padding:30,color:"#394132",fontFamily:"Arial,sans-serif"}}>
    <div style={{maxWidth:1100,margin:"auto"}}>
      <div style={{fontSize:12,letterSpacing:3,color:"#75845f"}}>CARELINK ADMINISTRATION</div>
      <h1>통합 운영 관제</h1>
      <p style={{color:"#888"}}>{user?.name||"관리자"} · 센터 {user?.center_id||"-"}</p>
      {error&&<p style={{background:"#f7e9e5",padding:14,borderRadius:8}}>{error}</p>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:15}}>
        {tiles.map(([label,key])=><section key={key} style={{background:"#fffdf8",padding:22,border:"1px solid #e7e1d5",borderRadius:13}}>
          <div style={{fontSize:13,color:"#858675"}}>{label}</div>
          <h2 style={{fontSize:30}}>{data?.[key]??"—"}</h2>
        </section>)}
      </div>
      <section style={{background:"#fffdf8",padding:22,borderRadius:13,marginTop:20}}>
        <h3>방문 완료율</h3>
        <h2>{data?.completion_rate??0}%</h2>
        <div style={{height:10,background:"#e9e6dc",borderRadius:10,overflow:"hidden"}}>
          <div style={{width:`${data?.completion_rate||0}%`,height:"100%",background:"#7b8a66"}}/>
        </div>
      </section>
      <section style={{background:"#fffdf8",padding:22,borderRadius:13,marginTop:20}}>
        <h3>데이터 내보내기</h3>
        <button onClick={()=>download("patients")}>환자 CSV</button>{" "}
        <button onClick={()=>download("visits")}>방문 CSV</button>
      </section>
      <section style={{background:"#fffdf8",padding:22,borderRadius:13,marginTop:20}}>
        <h3>최근 운영 감사 이력</h3>
        {logs.map(x=><div key={x.id} style={{padding:13,borderBottom:"1px solid #eee"}}>
          <b>{x.action}</b> · {x.entity}
          <div style={{fontSize:12,color:"#888"}}>{x.description} · {new Date(x.created_at).toLocaleString("ko-KR")}</div>
        </div>)}
      </section>
      <nav style={{display:"flex",gap:15,flexWrap:"wrap",padding:24}}>
        {["guardian","nurse-portal","recruitment","schedule","subscription"].map(x=><Link key={x} href={`/${x}`} style={{color:"#687854"}}>{x}</Link>)}
      </nav>
    </div>
  </main>;
}

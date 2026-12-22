"use client";

import {useEffect,useState} from "react";
import {BrainCircuit,AlertTriangle,Users,CalendarDays,RefreshCw} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export default function IntelligencePage(){
  const [patientId,setPatientId]=useState("");
  const [ranking,setRanking]=useState<any[]>([]);
  const [alerts,setAlerts]=useState<any[]>([]);
  const [conflicts,setConflicts]=useState<any[]>([]);
  const [notice,setNotice]=useState("");
  const [loading,setLoading]=useState(false);

  function headers(){
    return {Authorization:`Bearer ${sessionStorage.getItem("carelink_token")||""}`};
  }

  async function request(path:string){
    const r=await fetch(`${API}/api/v2/intelligence${path}`,{headers:headers()});
    const d=await r.json();
    if(!r.ok)throw new Error(d.detail||"요청 실패");
    return d;
  }

  async function refresh(){
    setLoading(true);
    try{
      const [a,b]=await Promise.all([
        request("/operations/alerts"),
        request("/schedule/conflicts")
      ]);
      setAlerts(a.alerts||[]);
      setConflicts(b.conflicts||[]);
    }catch(e:any){setNotice(e.message);}
    finally{setLoading(false);}
  }

  async function match(){
    if(!patientId)return;
    setLoading(true);
    try{
      const d=await request(`/matching/${patientId}`);
      setRanking(d.ranking||[]);
      setNotice(`${d.candidate_count}명의 후보를 분석했습니다.`);
    }catch(e:any){setNotice(e.message);}
    finally{setLoading(false);}
  }

  async function resolve(id:number){
    try{
      const r=await fetch(`${API}/api/v2/intelligence/operations/alerts/${id}/resolve`,{
        method:"PATCH",headers:headers()
      });
      if(!r.ok)throw new Error("알림 처리에 실패했습니다.");
      setNotice("알림을 해결 처리했습니다.");
      await refresh();
    }catch(e:any){setNotice(e.message);}
  }

  useEffect(()=>{refresh();},[]);

  const card:React.CSSProperties={
    background:"#fffdf8",border:"1px solid #e6e0d4",
    borderRadius:14,padding:22
  };
  const button:React.CSSProperties={
    background:"#687854",color:"white",border:0,
    padding:"11px 16px",borderRadius:8,cursor:"pointer"
  };
  const muted:React.CSSProperties={color:"#898b7c",fontSize:12};

  return <main style={{
    background:"#f4f1e8",minHeight:"100vh",padding:25,
    color:"#3d4437",fontFamily:"Arial,sans-serif"
  }}>
    <div style={{maxWidth:1150,margin:"auto"}}>
      <small style={{letterSpacing:3,color:"#75845f"}}>CARELINK AI INTELLIGENCE</small>
      <h1>지능형 매칭 및 운영 분석</h1>
      <p style={muted}>간호 인력 적합도, 방문 일정 및 운영 위험 분석</p>

      {notice&&<p style={{background:"#e9eee2",padding:13,borderRadius:8}}>{notice}</p>}

      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",
        gap:15,marginTop:20
      }}>
        <section style={card}>
          <BrainCircuit color="#75845f" size={27}/>
          <h3>AI 간호사 매칭</h3>
          <p style={muted}>전문 분야·지역·경력·가용성 기반 분석</p>
          <input value={patientId} onChange={e=>setPatientId(e.target.value)}
            type="number" placeholder="환자 ID" style={field}/>
          <button style={button} onClick={match}>추천 분석 실행</button>
        </section>

        <section style={card}>
          <CalendarDays color="#75845f" size={27}/>
          <h3>일정 충돌 감지</h3>
          <h2>{conflicts.length}건</h2>
          <p style={muted}>동일 간호사의 중복 방문 일정</p>
        </section>

        <section style={card}>
          <AlertTriangle color="#a4774f" size={27}/>
          <h3>운영 위험 알림</h3>
          <h2>{alerts.length}건</h2>
          <p style={muted}>지연 방문 및 미완료 업무</p>
        </section>

        <section style={card}>
          <Users color="#75845f" size={27}/>
          <h3>추천 후보</h3>
          <h2>{ranking.length}명</h2>
          <p style={muted}>환자별 적합도 분석 결과</p>
        </section>
      </div>

      <section style={{...card,marginTop:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h3>간호사 매칭 분석 결과</h3>
          <button style={button} onClick={match}>재분석</button>
        </div>
        {ranking.map((n,i)=><div key={n.nurse_id} style={{
          padding:16,borderBottom:"1px solid #eee9de"
        }}>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}>
            <div><b>{i+1}. {n.name}</b>
              <p style={muted}>{n.specialty} · 경력 {n.experience_years}년</p>
            </div>
            <div style={{textAlign:"right"}}>
              <b style={{fontSize:22}}>{n.total_score}점</b>
              <p style={muted}>{n.eligible?"추천 가능":"검증 필요"}</p>
            </div>
          </div>
          <div style={{
            height:8,background:"#e9e6dc",borderRadius:10,overflow:"hidden"
          }}>
            <div style={{
              height:"100%",width:`${n.total_score}%`,
              background:"#7a8967"
            }}/>
          </div>
          <p style={muted}>
            전문 분야 {n.specialty_score} · 지역 {n.location_score} ·
            경력 {n.experience_score} · 가용성 {n.availability_score}
          </p>
          {n.warnings?.map((w:string)=><span key={w} style={{
            display:"inline-block",fontSize:11,color:"#9a6846",
            background:"#f4eadf",padding:"5px 8px",margin:3,borderRadius:5
          }}>{w}</span>)}
        </div>)}
      </section>

      <section style={{...card,marginTop:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h3>운영 위험 알림</h3>
          <button style={button} onClick={refresh}>
            <RefreshCw size={14} style={{verticalAlign:"middle"}}/> 새로고침
          </button>
        </div>
        {alerts.map((a,i)=><div key={a.id||i} style={{
          padding:14,borderBottom:"1px solid #eee9de"
        }}>
          <b>{a.severity==="critical"?"긴급":"주의"} · 방문 #{a.visit_id}</b>
          <p>{a.message}</p>
          <small style={muted}>{a.type}</small>
          {a.id&&<button style={{...button,marginLeft:12}} onClick={()=>resolve(a.id)}>해결 처리</button>}
        </div>)}
        {!alerts.length&&<p style={muted}>현재 감지된 운영 위험이 없습니다.</p>}
      </section>

      <p style={{...muted,marginTop:20}}>
        분석 결과는 운영 의사결정 보조용입니다. 간호사 자격과 환자 안전에 관한 최종 판단은 담당자가 확인해야 합니다.
      </p>
    </div>
  </main>;
}

const field:React.CSSProperties={
  display:"block",width:"100%",boxSizing:"border-box",
  padding:11,margin:"12px 0",border:"1px solid #ded8ca",borderRadius:8
};

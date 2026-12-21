"use client";

import {useEffect,useRef,useState} from "react";

const API=process.env.NEXT_PUBLIC_API_URL||"http://localhost:8001"\;

export default function FieldPage(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const drawing=useRef(false);
  const [visits,setVisits]=useState<any[]>([]);
  const [visit,setVisit]=useState("");
  const [records,setRecords]=useState<any[]>([]);
  const [type,setType]=useState("건강 상태");
  const [content,setContent]=useState("");
  const [observations,setObservations]=useState("");
  const [signer,setSigner]=useState("");
  const [role,setRole]=useState("guardian");
  const [photo,setPhoto]=useState<File|null>(null);
  const [notice,setNotice]=useState("");
  const [notifications,setNotifications]=useState<any[]>([]);

  function token(){return sessionStorage.getItem("carelink_token")||"";}

  async function request(path:string,method="GET",body?:any){
    const r=await fetch(`${API}/api/v2/field${path}`,{
      method,
      headers:{
        Authorization:`Bearer ${token()}`,
        ...(body instanceof FormData?{}:{"Content-Type":"application/json"})
      },
      body:body instanceof FormData?body:body?JSON.stringify(body):undefined
    });
    const d=await r.json();
    if(!r.ok)throw new Error(d.detail||"요청 실패");
    return d;
  }

  async function load(){
    try{
      const [v,n]=await Promise.all([
        request("/visits"),request("/notifications")
      ]);
      setVisits(v);setNotifications(n);
      if(!visit&&v.length)setVisit(String(v[0].id));
    }catch(e:any){setNotice(e.message);}
  }

  async function loadRecords(id:string){
    if(!id)return;
    try{setRecords(await request(`/visits/${id}/records`));}
    catch(e:any){setNotice(e.message);}
  }

  useEffect(()=>{load();},[]);
  useEffect(()=>{loadRecords(visit);},[visit]);

  function clearCanvas(){
    const c=canvas.current;
    if(c)c.getContext("2d")?.clearRect(0,0,c.width,c.height);
  }

  function pointerDown(e:React.PointerEvent<HTMLCanvasElement>){
    const c=canvas.current!;
    drawing.current=true;
    c.setPointerCapture(e.pointerId);
    const r=c.getBoundingClientRect();
    const ctx=c.getContext("2d")!;
    ctx.beginPath();
    ctx.moveTo(
      (e.clientX-r.left)*c.width/r.width,
      (e.clientY-r.top)*c.height/r.height
    );
  }

  function pointerMove(e:React.PointerEvent<HTMLCanvasElement>){
    if(!drawing.current)return;
    const c=canvas.current!;
    const r=c.getBoundingClientRect();
    const ctx=c.getContext("2d")!;
    ctx.lineWidth=3;
    ctx.lineCap="round";
    ctx.strokeStyle="#344331";
    ctx.lineTo(
      (e.clientX-r.left)*c.width/r.width,
      (e.clientY-r.top)*c.height/r.height
    );
    ctx.stroke();
  }

  function pointerUp(){drawing.current=false;}

  async function saveRecord(){
    try{
      await request("/records","POST",{
        visit_id:Number(visit),
        record_type:type,
        content,
        observations
      });
      setContent("");setObservations("");
      await loadRecords(visit);
      setNotice("간호 수행 기록을 저장했습니다.");
    }catch(e:any){setNotice(e.message);}
  }

  async function uploadPhoto(){
    if(!photo||!visit)return;
    try{
      const form=new FormData();
      form.append("file",photo);
      await request(`/evidence/${visit}`,"POST",form);
      setNotice("현장 증빙 사진을 등록했습니다.");
      setPhoto(null);
    }catch(e:any){setNotice(e.message);}
  }

  async function saveSignature(){
    const c=canvas.current;
    if(!c||!visit||!signer)return;
    try{
      const image=c.toDataURL("image/png");
      await request("/signatures","POST",{
        visit_id:Number(visit),
        signer_name:signer,
        signer_role:role,
        signature_data:image
      });
      clearCanvas();
      setNotice("서명 이미지가 저장되었습니다.");
    }catch(e:any){setNotice(e.message);}
  }

  async function readNotification(id:number){
    try{await request(`/notifications/${id}/read`,"PATCH");await load();}
    catch(e:any){setNotice(e.message);}
  }

  const selected=visits.find(x=>String(x.id)===visit);

  return <main style={{minHeight:"100vh",background:"#f4f1e8",padding:24,color:"#3d4437",fontFamily:"Arial,sans-serif"}}>
    <div style={{maxWidth:1100,margin:"auto"}}>
      <div style={{fontSize:12,letterSpacing:3,color:"#75845f"}}>CARELINK FIELD OPERATIONS</div>
      <h1>현장 방문간호 워크스페이스</h1>
      <p style={{color:"#898b7c"}}>방문 일정부터 수행 기록과 증빙까지 한 화면에서 관리합니다.</p>

      {notice&&<div style={{background:"#e9eee2",padding:13,borderRadius:8,margin:"15px 0"}}>{notice}</div>}

      <section style={card}>
        <h3>오늘의 방문 업무</h3>
        <select style={input} value={visit} onChange={e=>setVisit(e.target.value)}>
          <option value="">방문 일정을 선택하세요</option>
          {visits.map(v=><option key={v.id} value={v.id}>
            방문 #{v.id} · 환자 #{v.patient_id} · {new Date(v.start_at).toLocaleString("ko-KR")} · {v.status}
          </option>)}
        </select>
        {selected&&<div style={{display:"flex",gap:20,flexWrap:"wrap",fontSize:13}}>
          <span>환자 ID: {selected.patient_id}</span>
          <span>간호사 ID: {selected.nurse_id}</span>
          <span>상태: {selected.status}</span>
        </div>}
      </section>

      <div style={grid}>
        <section style={card}>
          <h3>01 · 간호 수행 기록</h3>
          <label>기록 유형</label>
          <select style={input} value={type} onChange={e=>setType(e.target.value)}>
            {["건강 상태","혈압·맥박 등 관찰","재활 간호","상처 간호","복약 지도","보호자 상담","기타"].map(x=><option key={x}>{x}</option>)}
          </select>
          <label>수행 내용</label>
          <textarea style={input} rows={5} value={content} onChange={e=>setContent(e.target.value)} placeholder="수행한 간호 내용"/>
          <label>특이사항 및 후속 조치</label>
          <textarea style={input} rows={3} value={observations} onChange={e=>setObservations(e.target.value)} placeholder="특이사항"/>
          <button style={button} disabled={!visit||!content.trim()} onClick={saveRecord}>기록 저장</button>
          <h4>최근 기록</h4>
          {records.map(r=><div key={r.id} style={item}>
            <b>{r.record_type}</b>
            <p>{r.content}</p>
            <small>{r.observations}</small>
            <div style={muted}>{new Date(r.created_at).toLocaleString("ko-KR")}</div>
          </div>)}
        </section>

        <section style={card}>
          <h3>02 · 현장 사진 증빙</h3>
          <p style={muted}>방문 수행과 관련된 사진을 등록합니다.</p>
          <input type="file" accept="image/jpeg,image/png" onChange={e=>setPhoto(e.target.files?.[0]||null)}/>
          {photo&&<p>{photo.name} · {(photo.size/1024).toFixed(0)} KB</p>}
          <button style={button} disabled={!photo||!visit} onClick={uploadPhoto}>증빙 사진 등록</button>

          <hr style={divider}/>
          <h3>03 · 방문 확인 서명</h3>
          <label>서명자 이름</label>
          <input style={input} value={signer} onChange={e=>setSigner(e.target.value)} placeholder="서명자 이름"/>
          <label>서명자 유형</label>
          <select style={input} value={role} onChange={e=>setRole(e.target.value)}>
            <option value="guardian">보호자</option>
            <option value="nurse">간호사</option>
          </select>
          <div style={{border:"1px solid #d9d4c8",borderRadius:9,overflow:"hidden",background:"white"}}>
            <canvas ref={canvas} width={600} height={200}
              style={{width:"100%",height:160,touchAction:"none",display:"block"}}
              onPointerDown={pointerDown}
              onPointerMove={pointerMove}
              onPointerUp={pointerUp}
              onPointerCancel={pointerUp}/>
          </div>
          <p style={muted}>서명 영역에 직접 서명하세요.</p>
          <button style={button} disabled={!visit||!signer} onClick={saveSignature}>서명 저장</button>{" "}
          <button style={secondary} onClick={clearCanvas}>지우기</button>
          <p style={muted}>전자서명은 데모 기능입니다. 실제 법적 효력 확보에는 본인 확인, 서명 동의, 위변조 방지 및 보관 정책이 추가로 필요합니다.</p>
        </section>
      </div>

      <section style={{...card,marginTop:20}}>
        <h3>04 · 업무 알림</h3>
        {notifications.map(n=><div key={n.id} style={item}>
          <b>{n.title}</b>
          <p>{n.message}</p>
          <span style={muted}>{n.status} · {new Date(n.created_at).toLocaleString("ko-KR")}</span>
          {n.status!=="read"&&<button style={secondary} onClick={()=>readNotification(n.id)}>읽음 처리</button>}
        </div>)}
        {!notifications.length&&<p style={muted}>등록된 알림이 없습니다.</p>}
      </section>
    </div>
  </main>;
}

const card:React.CSSProperties={background:"#fffdf8",border:"1px solid #e6e0d4",borderRadius:14,padding:22};
const grid:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:18,marginTop:18};
const input:React.CSSProperties={display:"block",width:"100%",boxSizing:"border-box",padding:12,margin:"8px 0 15px",border:"1px solid #ded8ca",borderRadius:8,background:"white",color:"#3d4437"};
const button:React.CSSProperties={background:"#687854",color:"white",border:0,padding:"12px 18px",borderRadius:8,cursor:"pointer"};
const secondary:React.CSSProperties={background:"#ece9df",color:"#48513e",border:0,padding:"9px 13px",borderRadius:8,cursor:"pointer",margin:5};
const item:React.CSSProperties={padding:"14px 0",borderBottom:"1px solid #eee9de",fontSize:13};
const muted:React.CSSProperties={color:"#898b7c",fontSize:12};
const divider:React.CSSProperties={border:0,borderTop:"1px solid #e8e3d8",margin:"24px 0"};

"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {ShieldCheck} from "lucide-react";

export default function LoginPage(){
  const router=useRouter();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  async function submit(e:React.FormEvent){
    e.preventDefault();
    setLoading(true);
    setError("");

    try{
      const base=process.env.NEXT_PUBLIC_API_URL||"http://localhost:8001"\;
      const r=await fetch(`${base}/api/v2/security/login`,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({email,password})
      });
      const d=await r.json();
      if(!r.ok)throw new Error(d.detail||"로그인에 실패했습니다.");

      // Demo token storage. Production should use secure HttpOnly cookies.
      sessionStorage.setItem("carelink_token",d.access_token);
      sessionStorage.setItem("carelink_user",JSON.stringify(d.user));
      router.push("/admin");
    }catch(e:any){setError(e.message);}
    finally{setLoading(false);}
  }

  return <main style={{
    minHeight:"100vh",background:"#f4f1e8",
    display:"grid",placeItems:"center",padding:20,
    fontFamily:"Arial,sans-serif",color:"#3b4135"
  }}>
    <form onSubmit={submit} style={{
      width:"100%",maxWidth:420,boxSizing:"border-box",
      background:"#fffdf7",border:"1px solid #e5dfd1",
      borderRadius:18,padding:34
    }}>
      <div style={{color:"#75845f",fontSize:12,letterSpacing:3,fontWeight:700}}>CARELINK</div>
      <ShieldCheck size={35} style={{marginTop:25,color:"#75845f"}}/>
      <h1>센터 관리자 로그인</h1>
      <p style={{color:"#888",fontSize:13}}>방문간호 통합 운영 관리 시스템</p>
      <label style={{fontSize:13}}>이메일</label>
      <input required type="email" value={email}
        onChange={e=>setEmail(e.target.value)}
        style={{display:"block",width:"100%",boxSizing:"border-box",padding:13,margin:"8px 0 18px",border:"1px solid #ddd7ca",borderRadius:8}}/>
      <label style={{fontSize:13}}>비밀번호</label>
      <input required type="password" value={password}
        onChange={e=>setPassword(e.target.value)}
        style={{display:"block",width:"100%",boxSizing:"border-box",padding:13,margin:"8px 0 18px",border:"1px solid #ddd7ca",borderRadius:8}}/>
      {error&&<p style={{color:"#a34e45",fontSize:13}}>{error}</p>}
      <button disabled={loading} style={{
        width:"100%",padding:14,border:0,borderRadius:8,
        background:"#687854",color:"white",fontWeight:700,cursor:"pointer"
      }}>{loading?"로그인 중...":"로그인"}</button>
    </form>
  </main>;
}

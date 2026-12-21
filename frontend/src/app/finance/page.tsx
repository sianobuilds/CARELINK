"use client";

import {useEffect,useState} from "react";

const API=process.env.NEXT_PUBLIC_API_URL||"http://localhost:8001"\;

export default function FinancePage(){
  const [data,setData]=useState<any>(null);
  const [invoices,setInvoices]=useState<any[]>([]);
  const [expenses,setExpenses]=useState<any[]>([]);
  const [settlements,setSettlements]=useState<any[]>([]);
  const [month,setMonth]=useState(new Date().toISOString().slice(0,7));
  const [notice,setNotice]=useState("");

  const [customer,setCustomer]=useState("");
  const [subtotal,setSubtotal]=useState("");
  const [tax,setTax]=useState("0");
  const [description,setDescription]=useState("");

  const [expenseCategory,setExpenseCategory]=useState("인건비");
  const [expenseDescription,setExpenseDescription]=useState("");
  const [expenseAmount,setExpenseAmount]=useState("");

  const [nurseId,setNurseId]=useState("");
  const [visitCount,setVisitCount]=useState("1");
  const [settlementAmount,setSettlementAmount]=useState("");

  function headers(){
    return {Authorization:`Bearer ${sessionStorage.getItem("carelink_token")||""}`};
  }

  async function api(path:string,method="GET",body?:any){
    const r=await fetch(`${API}/api/v2/finance${path}`,{
      method,
      headers:{...headers(),...(body?{"Content-Type":"application/json"}:{})},
      body:body?JSON.stringify(body):undefined
    });
    const d=await r.json();
    if(!r.ok)throw new Error(d.detail||"처리 실패");
    return d;
  }

  async function load(){
    try{
      const [d,i,e,s]=await Promise.all([
        api(`/dashboard?billing_month=${month}`),
        api("/invoices"),
        api("/expenses"),
        api(`/settlements?billing_month=${month}`)
      ]);
      setData(d);setInvoices(i);setExpenses(e);setSettlements(s);
    }catch(e:any){setNotice(e.message);}
  }

  useEffect(()=>{load();},[month]);

  async function createInvoice(){
    try{
      await api("/invoices","POST",{
        billing_month:month,
        customer_name:customer,
        description,
        subtotal:Number(subtotal),
        tax:Number(tax)
      });
      setNotice("청구서가 등록되었습니다.");
      setCustomer("");setSubtotal("");setDescription("");
      await load();
    }catch(e:any){setNotice(e.message);}
  }

  async function createExpense(){
    try{
      await api("/expenses","POST",{
        category:expenseCategory,
        description:expenseDescription,
        amount:Number(expenseAmount)
      });
      setNotice("비용이 등록되었습니다.");
      setExpenseDescription("");setExpenseAmount("");
      await load();
    }catch(e:any){setNotice(e.message);}
  }

  async function createSettlement(){
    try{
      await api("/settlements","POST",{
        nurse_id:Number(nurseId),
        billing_month:month,
        visit_count:Number(visitCount),
        base_amount:Number(settlementAmount),
        adjustment_amount:0
      });
      setNotice("간호사 정산 자료가 등록되었습니다.");
      await load();
    }catch(e:any){setNotice(e.message);}
  }

  async function approve(id:number){
    try{await api(`/settlements/${id}/approve`,"PATCH");setNotice("정산 승인 완료");await load();}
    catch(e:any){setNotice(e.message);}
  }

  async function recordPayment(id:number,total:number){
    const amount=prompt("시뮬레이션으로 기록할 입금액을 입력하세요.",String(total));
    if(!amount)return;
    try{
      await api(`/invoices/${id}/payments`,"POST",{
        amount:Number(amount),
        payment_method:"manual_demo"
      });
      setNotice("데모 입금 내역을 기록했습니다. 실제 결제는 진행되지 않았습니다.");
      await load();
    }catch(e:any){setNotice(e.message);}
  }

  async function exportCSV(){
    try{
      const r=await fetch(`${API}/api/v2/finance/export`,{headers:headers()});
      if(!r.ok)throw new Error("CSV 다운로드 권한을 확인하세요.");
      const blob=await r.blob();
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");
      a.href=url;a.download="carelink_finance.csv";a.click();
      URL.revokeObjectURL(url);
    }catch(e:any){setNotice(e.message);}
  }

  const money=(v:number)=>`${(v||0).toLocaleString("ko-KR")}원`;

  return <main style={page}>
    <div style={{maxWidth:1200,margin:"auto"}}>
      <header>
        <small style={{letterSpacing:3,color:"#778663"}}>CARELINK · FINANCIAL INTELLIGENCE</small>
        <h1>센터 수익·정산 관리</h1>
        <p style={muted}>월별 청구, 입금, 비용 및 간호 인력 정산을 통합 관리합니다.</p>
        <input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={input}/>
        <button style={button} onClick={exportCSV}>재무 CSV 내보내기</button>
      </header>

      {notice&&<p style={noticeStyle}>{notice}</p>}

      <div style={grid}>
        {[
          ["청구 총액",data?.invoice_total],
          ["기록된 입금",data?.recorded_receipts],
          ["미수 잔액",data?.outstanding_balance],
          ["운영 비용",data?.operating_expenses],
          ["승인된 간호사 정산",data?.approved_nurse_settlements],
          ["운영 잔액",data?.operating_balance]
        ].map(([label,value])=><section style={card} key={String(label)}>
          <div style={muted}>{label}</div>
          <h2>{value===undefined?"—":money(value as number)}</h2>
        </section>)}
      </div>

      <div style={grid}>
        <section style={card}>
          <h3>청구서 발행</h3>
          <Field label="청구 대상" value={customer} onChange={setCustomer}/>
          <Field label="청구 내용" value={description} onChange={setDescription}/>
          <Field label="공급가액" value={subtotal} onChange={setSubtotal} type="number"/>
          <Field label="세액" value={tax} onChange={setTax} type="number"/>
          <button style={button} onClick={createInvoice}>청구서 발행</button>
        </section>

        <section style={card}>
          <h3>운영 비용 등록</h3>
          <label>비용 분류</label>
          <select style={input} value={expenseCategory} onChange={e=>setExpenseCategory(e.target.value)}>
            {["인건비","교통비","운영비","시스템 사용료","소모품","기타"].map(x=><option key={x}>{x}</option>)}
          </select>
          <Field label="상세 내용" value={expenseDescription} onChange={setExpenseDescription}/>
          <Field label="금액" type="number" value={expenseAmount} onChange={setExpenseAmount}/>
          <button style={button} onClick={createExpense}>비용 등록</button>
        </section>

        <section style={card}>
          <h3>간호사 정산 등록</h3>
          <Field label="간호사 ID" value={nurseId} onChange={setNurseId} type="number"/>
          <Field label="방문 건수" value={visitCount} onChange={setVisitCount} type="number"/>
          <Field label="정산 기본 금액" value={settlementAmount} onChange={setSettlementAmount} type="number"/>
          <button style={button} onClick={createSettlement}>정산 등록</button>
        </section>
      </div>

      <section style={card}>
        <h3>청구 및 입금 관리</h3>
        <div style={{overflowX:"auto"}}>
          <table style={table}>
            <thead><tr>{["청구번호","월","대상","총액","상태","처리"].map(x=><th key={x}>{x}</th>)}</tr></thead>
            <tbody>{invoices.map(x=><tr key={x.id}>
              <td>{x.invoice_no}</td><td>{x.billing_month}</td><td>{x.customer_name}</td>
              <td>{money(x.total)}</td><td>{x.status}</td>
              <td><button style={smallButton} onClick={()=>recordPayment(x.id,x.total)}>입금 기록</button></td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>

      <section style={card}>
        <h3>간호사 월별 정산</h3>
        {settlements.map(x=><div style={row} key={x.id}>
          <div><b>간호사 #{x.nurse_id}</b><div style={muted}>{x.visit_count}회 방문 · {x.billing_month}</div></div>
          <b>{money(x.total_amount)}</b>
          <span>{x.status}</span>
          {x.status==="pending"&&<button style={smallButton} onClick={()=>approve(x.id)}>승인</button>}
        </div>)}
      </section>

      <section style={card}>
        <h3>운영 비용 내역</h3>
        {expenses.map(x=><div style={row} key={x.id}>
          <span>{x.category} · {x.description}</span>
          <b>{money(x.amount)}</b>
        </div>)}
      </section>

      <p style={muted}>※ 이 화면은 데모 회계 장부입니다. 실제 PG 승인, 세금계산서 발행, 공단 급여 청구 및 법정 급여 정산을 대체하지 않습니다.</p>
    </div>
  </main>;
}

function Field({label,value,onChange,type="text"}:any){
  return <label style={{display:"block",fontSize:13,marginBottom:12}}>{label}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} style={input}/>
  </label>;
}

const page:React.CSSProperties={minHeight:"100vh",background:"#f4f1e8",color:"#3e4538",padding:25,fontFamily:"Arial,sans-serif"};
const grid:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:15,margin:"22px 0"};
const card:React.CSSProperties={background:"#fffdf8",border:"1px solid #e6e0d4",borderRadius:13,padding:22,marginBottom:18};
const input:React.CSSProperties={display:"block",width:"100%",boxSizing:"border-box",padding:11,margin:"7px 0",border:"1px solid #ded8ca",borderRadius:7,background:"white",color:"#394132"};
const button:React.CSSProperties={background:"#687854",color:"white",padding:"11px 17px",border:0,borderRadius:8,cursor:"pointer"};
const smallButton:React.CSSProperties={...button,padding:"7px 11px",fontSize:12};
const muted:React.CSSProperties={color:"#898b7c",fontSize:12};
const noticeStyle:React.CSSProperties={background:"#e9eee2",padding:13,borderRadius:8};
const table:React.CSSProperties={width:"100%",borderCollapse:"collapse",fontSize:13};
const row:React.CSSProperties={display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:13,borderBottom:"1px solid #eee9de",flexWrap:"wrap"};
</TSX

# ==========================================
# 5. FRONTEND NAVIGATION
# ==========================================

mkdir -p frontend/src/app/finance

cat > frontend/src/app/finance/layout.tsx <<'TSX'
export default function FinanceLayout({children}:{children:React.ReactNode}){
  return children;
}

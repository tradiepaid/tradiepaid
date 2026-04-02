import { useState, useEffect, useCallback } from "react";

// ─── Utilities ───
const genId = () => Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
const fmt = (n) => `$${Number(n || 0).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }) : "";
const toISO = () => new Date().toISOString().split("T")[0];
const calcGST = (s) => s * 0.1;
const daysAgo = (d) => d ? Math.floor((Date.now() - new Date(d).getTime()) / 86400000) : 0;
const NEXT = { quoted:"in_progress", in_progress:"completed", completed:"invoiced", invoiced:"paid" };
const NEXT_LBL = { quoted:"Start Job ▶", in_progress:"Mark Done ✓", completed:"Invoice & Send ✉", invoiced:"Mark Paid $" };
const ST = {
  quoted:      { label:"Quoted",     bg:"#FEF3E2", fg:"#B45309", dot:"#F59E0B" },
  in_progress: { label:"In Progress",bg:"#EFF6FF", fg:"#1D4ED8", dot:"#3B82F6" },
  completed:   { label:"Done",       bg:"#ECFDF5", fg:"#047857", dot:"#10B981" },
  invoiced:    { label:"Invoiced",   bg:"#F5F3FF", fg:"#6D28D9", dot:"#8B5CF6" },
  paid:        { label:"Paid",       bg:"#F0FDF4", fg:"#15803D", dot:"#22C55E" },
  overdue:     { label:"Overdue",    bg:"#FEF2F2", fg:"#B91C1C", dot:"#EF4444" },
};
const BLANK = { businessName:"", businessEmail:"", businessPhone:"", abn:"", bankBsb:"", bankAccount:"", bankName:"", paymentTerms:14 };
const C = { primary:"#1E3A5F", accent:"#F97316", accentDk:"#EA580C", warm:"#FFF7ED", bg:"#F8FAFC", card:"#FFFFFF", border:"#E2E8F0", muted:"#64748B", dark:"#0F172A", red:"#DC2626" };
const I = {
  plus:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  back:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  gear:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  doc:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  mail:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  dollar:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  trash:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  search:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  user:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  briefcase:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  home:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  alert:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};
const KEY = "tradiepaid-data";
const load = () => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); const old = localStorage.getItem("tradiepal-data") || localStorage.getItem("tradie-tracker-data"); return old ? JSON.parse(old) : null; } catch { return null; } };
const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
const mUrl = (to, s, b) => `mailto:${to}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;

// ─── PDF Invoice Generator ───
const openPdfInvoice = (job, cust, settings) => {
  const lines = job.lineItems || [];
  const sub = lines.reduce((a,l) => a+l.qty*l.rate, 0);
  const gst = calcGST(sub);
  const total = sub + gst;
  const biz = settings.businessName || "TradiePaid";
  const rows = lines.map(l => `<tr><td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px">${l.description||"Item"}</td><td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;text-align:center;font-size:14px">${l.qty}</td><td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;text-align:right;font-size:14px">${fmt(l.rate)}</td><td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;text-align:right;font-size:14px;font-weight:600">${fmt(l.qty*l.rate)}</td></tr>`).join("");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${job.invoiceNumber} — ${biz}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');*{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans',system-ui,sans-serif;background:#fff;color:#0F172A;-webkit-print-color-adjust:exact;print-color-adjust:exact}@media print{body{margin:0}.no-print{display:none!important}@page{margin:15mm 15mm 20mm 15mm}}</style></head>
<body>
<div style="max-width:800px;margin:0 auto;padding:40px">
  <!-- Header -->
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px;padding-bottom:24px;border-bottom:3px solid #1E3A5F">
    <div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
        <div style="width:44px;height:44px;background:#F97316;border-radius:10px;display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:18px">TP</div>
        <div style="font-size:26px;font-weight:700;color:#1E3A5F">${biz}</div>
      </div>
      ${settings.abn ? `<div style="font-size:13px;color:#64748B;margin-top:4px">ABN: ${settings.abn}</div>` : ""}
      ${settings.businessPhone ? `<div style="font-size:13px;color:#64748B">Phone: ${settings.businessPhone}</div>` : ""}
      ${settings.businessEmail ? `<div style="font-size:13px;color:#64748B">Email: ${settings.businessEmail}</div>` : ""}
    </div>
    <div style="text-align:right">
      <div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:2px">Tax Invoice</div>
      <div style="font-size:32px;font-weight:700;color:#1E3A5F;margin-top:4px">${job.invoiceNumber}</div>
    </div>
  </div>

  <!-- Bill To + Dates -->
  <div style="display:flex;justify-content:space-between;margin-bottom:36px">
    <div>
      <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Bill To</div>
      <div style="font-size:16px;font-weight:700;color:#0F172A">${cust?.name || "—"}</div>
      ${cust?.email ? `<div style="font-size:13px;color:#64748B;margin-top:2px">${cust.email}</div>` : ""}
      ${cust?.phone ? `<div style="font-size:13px;color:#64748B">${cust.phone}</div>` : ""}
      ${cust?.address ? `<div style="font-size:13px;color:#64748B">${cust.address}</div>` : ""}
    </div>
    <div style="text-align:right">
      <div style="margin-bottom:12px">
        <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:1px">Invoice Date</div>
        <div style="font-size:15px;font-weight:600;margin-top:2px">${fmtDate(job.invoiceDate)}</div>
      </div>
      <div>
        <div style="font-size:11px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:1px">Due Date</div>
        <div style="font-size:15px;font-weight:600;margin-top:2px">${fmtDate(job.dueDate)}</div>
      </div>
    </div>
  </div>

  <!-- Job Reference -->
  <div style="background:#F8FAFC;border-radius:8px;padding:12px 16px;margin-bottom:24px;font-size:13px;color:#64748B">
    <strong style="color:#0F172A">Job:</strong> ${job.title}${job.address ? ` — ${job.address}` : ""}
  </div>

  <!-- Line Items Table -->
  <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
    <thead>
      <tr style="background:#1E3A5F">
        <th style="padding:12px 16px;text-align:left;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:1px">Description</th>
        <th style="padding:12px 16px;text-align:center;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:1px">Qty</th>
        <th style="padding:12px 16px;text-align:right;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:1px">Rate</th>
        <th style="padding:12px 16px;text-align:right;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:1px">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <!-- Totals -->
  <div style="display:flex;justify-content:flex-end;margin-bottom:36px">
    <div style="width:280px">
      <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:14px;color:#64748B"><span>Subtotal</span><span>${fmt(sub)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:14px;color:#64748B;border-bottom:1px solid #E2E8F0"><span>GST (10%)</span><span>${fmt(gst)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:12px 0;font-size:22px;font-weight:700;color:#1E3A5F"><span>Total AUD</span><span>${fmt(total)}</span></div>
    </div>
  </div>

  <!-- Payment Details -->
  ${(settings.bankName || settings.bankBsb) ? `
  <div style="background:#FFF7ED;border:1.5px solid #FDBA74;border-radius:10px;padding:20px;margin-bottom:36px">
    <div style="font-size:11px;font-weight:700;color:#F97316;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px">Payment Details</div>
    <div style="display:flex;gap:40px;font-size:14px">
      ${settings.bankName ? `<div><div style="font-size:11px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">Bank</div><div style="font-weight:600;margin-top:2px">${settings.bankName}</div></div>` : ""}
      ${settings.bankBsb ? `<div><div style="font-size:11px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">BSB</div><div style="font-weight:600;margin-top:2px">${settings.bankBsb}</div></div>` : ""}
      ${settings.bankAccount ? `<div><div style="font-size:11px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">Account</div><div style="font-weight:600;margin-top:2px">${settings.bankAccount}</div></div>` : ""}
    </div>
    <div style="font-size:12px;color:#64748B;margin-top:10px">Please pay within ${settings.paymentTerms || 14} days of invoice date.</div>
  </div>` : ""}

  <!-- Footer -->
  <div style="text-align:center;padding-top:20px;border-top:1px solid #E2E8F0;font-size:12px;color:#94A3B8">
    Thank you for your business. — ${biz}
  </div>
</div>

<!-- Print Button -->
<div class="no-print" style="text-align:center;padding:20px">
  <button onclick="window.print()" style="background:#1E3A5F;color:white;border:none;border-radius:10px;padding:14px 40px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit">Save as PDF / Print</button>
</div>
</body></html>`;
  const w = window.open("", "_blank");
  if (w) { w.document.write(html); w.document.close(); }
};

const inp = { width:"100%", padding:"12px 14px", border:`1.5px solid ${C.border}`, borderRadius:10, fontSize:16, color:C.dark, background:"#F8FAFC", outline:"none", fontFamily:"inherit" };
const lbl = { display:"block", fontSize:11, fontWeight:700, color:C.muted, marginBottom:6, textTransform:"uppercase", letterSpacing:0.8 };

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState(BLANK);
  const [invC, setInvC] = useState(1001);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [view, setView] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState(null);
  const [payModal, setPayModal] = useState(null);

  useEffect(() => { const d = load(); if (d) { setJobs(d.jobs||[]); setCustomers(d.customers||[]); setSettings(d.settings||BLANK); setInvC(d.invCounter||1001); } setLoaded(true); }, []);
  useEffect(() => { if (loaded) save({ jobs, customers, settings, invCounter:invC }); }, [jobs, customers, settings, invC, loaded]);
  useEffect(() => { if (!loaded) return; const ck = () => setJobs(p => p.map(j => j.status==="invoiced"&&j.dueDate&&new Date(j.dueDate)<new Date()?{...j,status:"overdue"}:j)); ck(); const iv=setInterval(ck,60000); return ()=>clearInterval(iv); }, [loaded]);

  const flash = useCallback((m) => { setToast(m); setTimeout(()=>setToast(null),2400); }, []);
  const gc = (id) => customers.find(c => c.id===id);
  const nav = (v) => { setView(v); setSearch(""); setFilter("all"); };
  const saveJob = (j) => { setJobs(p => { const i=p.findIndex(x=>x.id===j.id); if(i>=0){const n=[...p];n[i]=j;return n;} return [...p,j]; }); flash("Job saved"); nav(null); };
  const deleteJob = (id) => { setJobs(p=>p.filter(j=>j.id!==id)); flash("Job deleted"); nav(null); };
  const saveCust = (c) => { setCustomers(p => { const i=p.findIndex(x=>x.id===c.id); if(i>=0){const n=[...p];n[i]=c;return n;} return [...p,c]; }); flash("Customer saved"); nav(null); };
  const deleteCust = (id) => { setCustomers(p=>p.filter(c=>c.id!==id)); flash("Customer deleted"); nav(null); };

  const invEmail = (j, c) => { if(!c?.email) return null; const s=(j.lineItems||[]).reduce((a,l)=>a+l.qty*l.rate,0); const g=calcGST(s); return mUrl(c.email, `Invoice ${j.invoiceNumber||""} from ${settings.businessName||"TradiePaid"}`, `Hi ${c.name},\n\nPlease find your invoice details:\n\nInvoice: ${j.invoiceNumber}\nDate: ${fmtDate(j.invoiceDate)}\nDue: ${fmtDate(j.dueDate)}\n\nJob: ${j.title}\n`+(j.lineItems||[]).map(l=>`  ${l.description} — ${l.qty} x ${fmt(l.rate)} = ${fmt(l.qty*l.rate)}`).join("\n")+`\n\nSubtotal: ${fmt(s)}\nGST (10%): ${fmt(g)}\nTotal: ${fmt(s+g)}\n\nPayment Details:\n${settings.bankName||"Bank"}\nBSB: ${settings.bankBsb||"—"}\nAccount: ${settings.bankAccount||"—"}\n\nPlease pay within ${settings.paymentTerms||14} days.\n\nCheers,\n${settings.businessName||""}\n${settings.businessPhone||""}`); };
  const chaseEmail = (j, c) => { if(!c?.email) return null; const s=(j.lineItems||[]).reduce((a,l)=>a+l.qty*l.rate,0); const t=s+calcGST(s); const od=daysAgo(j.dueDate); return mUrl(c.email, `Friendly Reminder — ${j.invoiceNumber||"Invoice"} from ${settings.businessName||"TradiePaid"}`, `Hi ${c.name},\n\nJust a friendly reminder that invoice ${j.invoiceNumber} for ${fmt(t)} was due on ${fmtDate(j.dueDate)}${od>0?` (${od} days ago)`:""}.\n\nJob: ${j.title}\nTotal: ${fmt(t)}\n\nPayment Details:\n${settings.bankName||"Bank"}\nBSB: ${settings.bankBsb||"—"}\nAccount: ${settings.bankAccount||"—"}\n\nIf already paid, please disregard.\n\nCheers,\n${settings.businessName||""}\n${settings.businessPhone||""}`); };

  const advanceJob = (job,e) => { if(e) e.stopPropagation(); const next=NEXT[job.status]; if(!next) return; if(next==="invoiced"){ const num=`INV-${invC}`; setInvC(n=>n+1); const due=new Date(); due.setDate(due.getDate()+(settings.paymentTerms||14)); const u={...job,status:"invoiced",invoiceNumber:num,invoiceDate:toISO(),dueDate:due.toISOString().split("T")[0]}; setJobs(p=>p.map(j=>j.id===job.id?u:j)); flash(`${num} created & sending...`); const c=gc(job.customerId); const url=invEmail(u,c); if(url) setTimeout(()=>window.open(url,"_blank"),400); else flash("No email — invoice created"); } else if(next==="paid"){ setPayModal({jobId:job.id}); } else { setJobs(p=>p.map(j=>j.id===job.id?{...j,status:next}:j)); flash(`→ ${ST[next].label}`); }};
  const confirmPaid = (method) => { if(!payModal) return; setJobs(p=>p.map(j=>j.id===payModal.jobId?{...j,status:"paid",paidDate:toISO(),paymentMethod:method}:j)); setPayModal(null); flash("Marked as paid!"); };
  const sendChase = (job,e) => { if(e) e.stopPropagation(); const c=gc(job.customerId); const url=chaseEmail(job,c); if(url){ window.open(url,"_blank"); setJobs(p=>p.map(j=>j.id===job.id?{...j,lastReminder:toISO()}:j)); flash("Reminder sent!"); } else flash("No customer email"); };

  const overdueJobs = jobs.filter(j=>j.status==="overdue");
  const stats = { active:jobs.filter(j=>["quoted","in_progress","completed"].includes(j.status)).length, revenue:jobs.filter(j=>j.status==="paid").reduce((s,j)=>s+(j.total||0),0), outstanding:jobs.filter(j=>["invoiced","overdue"].includes(j.status)).reduce((s,j)=>s+(j.total||0),0), month:jobs.filter(j=>{if(j.status!=="paid"||!j.paidDate)return false;const d=new Date(j.paidDate),n=new Date();return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear();}).reduce((s,j)=>s+(j.total||0),0) };
  const fJobs = jobs.filter(j=>{if(filter!=="all"&&j.status!==filter)return false;if(search){const q=search.toLowerCase();if(!j.title.toLowerCase().includes(q)&&!(j.address||"").toLowerCase().includes(q))return false;}return true;}).reverse();
  const fCusts = customers.filter(c=>!search||c.name.toLowerCase().includes(search.toLowerCase())||(c.email||"").toLowerCase().includes(search.toLowerCase()));

  if(!loaded) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",color:C.accent,fontSize:18,fontWeight:600}}>Loading TradiePaid...</div>;

  return (
    <div style={{fontFamily:"'DM Sans','Segoe UI',system-ui,sans-serif",background:C.bg,minHeight:"100vh",maxWidth:480,margin:"0 auto",position:"relative"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');*{margin:0;padding:0;box-sizing:border-box}input,select,textarea,button{font-family:'DM Sans',sans-serif}::-webkit-scrollbar{display:none}@keyframes fadeUp{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}@keyframes slideIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}input:focus,select:focus,textarea:focus{border-color:${C.accent}!important;box-shadow:0 0 0 3px rgba(249,115,22,0.1)}`}</style>

      <div style={{background:C.primary,padding:"16px 20px 14px",color:"white",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          {view?<button onClick={()=>nav(null)} style={{background:"rgba(255,255,255,0.12)",border:"none",color:"white",width:38,height:38,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>{I.back}</button>:(
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,height:36,borderRadius:10,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:15,letterSpacing:-1}}>TP</div>
              <div><h1 style={{fontSize:20,fontWeight:700,letterSpacing:-0.3}}>TradiePaid</h1><div style={{fontSize:11,opacity:0.7,fontWeight:500}}>Get home sooner</div></div>
            </div>
          )}
          {view?<div style={{fontWeight:600,fontSize:16}}>{view.type==="job-form"?(view.data?.id?"Edit Job":"New Job"):view.type==="cust-form"?(view.data?.id?"Edit Customer":"New Customer"):view.type==="job-detail"?"Job Details":view.type==="invoice"?"Invoice":view.type==="settings"?"Settings":""}</div>:null}
          {!view?<button onClick={()=>nav({type:"settings"})} style={{background:"rgba(255,255,255,0.12)",border:"none",color:"white",width:38,height:38,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>{I.gear}</button>:<div style={{width:38}}/>}
        </div>
      </div>

      {!view&&<div style={{display:"flex",background:C.card,borderBottom:`1px solid ${C.border}`,position:"sticky",top:0,zIndex:99}}>
        {[{k:"dashboard",icon:I.home,l:"Home"},{k:"jobs",icon:I.briefcase,l:"Jobs"},{k:"customers",icon:I.user,l:"Customers"}].map(t=>(
          <button key={t.k} onClick={()=>{setTab(t.k);setSearch("");setFilter("all");}} style={{flex:1,padding:"12px 4px 10px",textAlign:"center",fontSize:11,fontWeight:600,color:tab===t.k?C.accent:C.muted,border:"none",background:"none",cursor:"pointer",borderBottom:`2.5px solid ${tab===t.k?C.accent:"transparent"}`,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}><span style={{opacity:tab===t.k?1:0.4}}>{t.icon}</span>{t.l}</button>
        ))}
      </div>}

      <div style={{padding:16,paddingBottom:100}}>

        {!view&&tab==="dashboard"&&<>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
            {[{l:"Active Jobs",v:stats.active,c:C.primary,bg:"#EFF6FF"},{l:"This Month",v:fmt(stats.month),c:"#059669",bg:"#ECFDF5"},{l:"Outstanding",v:fmt(stats.outstanding),c:"#D97706",bg:"#FFFBEB"},{l:"Total Revenue",v:fmt(stats.revenue),c:C.accent,bg:C.warm}].map((s,i)=>(
              <div key={i} style={{background:s.bg,borderRadius:12,padding:14,border:`1px solid ${C.border}`,animation:`slideIn 0.3s ease ${i*0.05}s both`}}>
                <div style={{fontSize:20,fontWeight:700,color:s.c,lineHeight:1.2}}>{s.v}</div>
                <div style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:0.8,marginTop:4}}>{s.l}</div>
              </div>
            ))}
          </div>
          {overdueJobs.length>0&&<div style={{background:"#FEF2F2",borderRadius:12,padding:14,marginBottom:16,border:"1.5px solid #FECACA"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><span style={{color:C.red}}>{I.alert}</span><span style={{fontWeight:700,color:C.red,fontSize:13}}>{overdueJobs.length} Overdue</span></div>
            {overdueJobs.map(j=><div key={j.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderTop:"1px solid #FECACA"}}>
              <div style={{minWidth:0,flex:1}}><div style={{fontWeight:600,fontSize:13,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{j.title}</div><div style={{fontSize:11,color:C.red}}>{j.invoiceNumber} · {daysAgo(j.dueDate)}d overdue · {fmt(j.total)}</div></div>
              <button onClick={e=>sendChase(j,e)} style={{background:C.red,color:"white",border:"none",borderRadius:8,padding:"7px 12px",fontSize:11,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",marginLeft:8}}>Chase ✉</button>
            </div>)}
          </div>}
          <div style={lbl}>Active Jobs</div>
          {jobs.filter(j=>j.status!=="paid").length===0?<Empty icon={I.briefcase} title="No active jobs" sub="Tap + to create your first job"/>:
            jobs.filter(j=>j.status!=="paid").reverse().slice(0,8).map(j=><JobCard key={j.id} job={j} cust={gc(j.customerId)} onClick={()=>nav({type:"job-detail",data:j})} onAdvance={e=>advanceJob(j,e)} onChase={j.status==="overdue"?e=>sendChase(j,e):null}/>)
          }
        </>}

        {!view&&tab==="jobs"&&<>
          <SearchBar value={search} onChange={setSearch} ph="Search jobs..."/>
          <Pills value={filter} onChange={setFilter} opts={[{k:"all",l:"All"},{k:"quoted",l:"Quoted"},{k:"in_progress",l:"Active"},{k:"completed",l:"Done"},{k:"invoiced",l:"Invoiced"},{k:"overdue",l:"Overdue"},{k:"paid",l:"Paid"}]}/>
          {fJobs.length===0?<Empty icon={I.briefcase} title="No jobs found" sub="Tap + to add a new job"/>:fJobs.map(j=><JobCard key={j.id} job={j} cust={gc(j.customerId)} onClick={()=>nav({type:"job-detail",data:j})} onAdvance={e=>advanceJob(j,e)} onChase={j.status==="overdue"?e=>sendChase(j,e):null}/>)}
        </>}

        {!view&&tab==="customers"&&<>
          <SearchBar value={search} onChange={setSearch} ph="Search customers..."/>
          {fCusts.length===0?<Empty icon={I.user} title="No customers yet" sub="Tap + to add a customer"/>:fCusts.map(c=><CustCard key={c.id} cust={c} jobCount={jobs.filter(j=>j.customerId===c.id).length} onClick={()=>nav({type:"cust-form",data:c})}/>)}
        </>}

        {view?.type==="job-detail"&&(()=>{const job=jobs.find(j=>j.id===view.data.id)||view.data;const c=gc(job.customerId);const lines=job.lineItems||[];const sub=lines.reduce((a,l)=>a+l.qty*l.rate,0);const gst=calcGST(sub);const canAdv=NEXT[job.status];return<>
          <div style={{background:C.card,borderRadius:12,padding:18,border:`1px solid ${C.border}`,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}><h2 style={{fontSize:18,fontWeight:700,flex:1,marginRight:10,color:C.dark}}>{job.title}</h2><Badge s={job.status}/></div>
            {c&&<div style={{fontSize:13,color:C.muted,marginBottom:3}}>👤 {c.name}{c.phone?` · ${c.phone}`:""}</div>}
            {job.address&&<div style={{fontSize:13,color:C.muted,marginBottom:3}}>📍 {job.address}</div>}
            {job.date&&<div style={{fontSize:13,color:C.muted,marginBottom:3}}>📅 {fmtDate(job.date)}</div>}
            {job.notes&&<div style={{fontSize:13,color:C.muted,marginTop:8,padding:10,background:C.bg,borderRadius:8,lineHeight:1.5}}>{job.notes}</div>}
          </div>
          {lines.length>0&&<div style={{background:C.card,borderRadius:12,padding:16,border:`1px solid ${C.border}`,marginBottom:10}}>
            <div style={lbl}>Line Items</div>
            {lines.map((l,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:i<lines.length-1?`1px solid ${C.border}`:"none"}}><div><div style={{fontSize:14,fontWeight:600,color:C.dark}}>{l.description||"Item"}</div><div style={{fontSize:12,color:C.muted}}>{l.qty} × {fmt(l.rate)}</div></div><div style={{fontWeight:700,color:C.accent,fontSize:14}}>{fmt(l.qty*l.rate)}</div></div>)}
            <div style={{borderTop:`2px solid ${C.border}`,marginTop:8,paddingTop:8}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.muted}}><span>Subtotal</span><span>{fmt(sub)}</span></div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.muted,marginTop:3}}><span>GST (10%)</span><span>{fmt(gst)}</span></div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:18,fontWeight:700,color:C.primary,marginTop:8}}><span>Total</span><span>{fmt(sub+gst)}</span></div>
            </div>
          </div>}
          {job.invoiceNumber&&<div style={{background:C.card,borderRadius:12,padding:14,border:`1px solid ${C.border}`,marginBottom:10}}>
            <div style={lbl}>Invoice</div>
            <div style={{fontSize:14,fontWeight:600}}>{job.invoiceNumber} — {fmtDate(job.invoiceDate)}</div>
            <div style={{fontSize:12,color:C.muted,marginTop:2}}>Due: {fmtDate(job.dueDate)}</div>
            {job.lastReminder&&<div style={{fontSize:11,color:"#D97706",marginTop:4}}>Last reminder: {fmtDate(job.lastReminder)}</div>}
            {job.paymentMethod&&<div style={{fontSize:12,color:"#059669",marginTop:4,fontWeight:600}}>Paid via {job.paymentMethod} on {fmtDate(job.paidDate)}</div>}
          </div>}
          {canAdv&&<button onClick={()=>advanceJob(job)} style={{width:"100%",padding:16,background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,color:"white",border:"none",borderRadius:12,fontSize:16,fontWeight:700,cursor:"pointer",marginBottom:10,boxShadow:"0 4px 16px rgba(249,115,22,0.3)"}}>{NEXT_LBL[job.status]}</button>}
          {job.status==="overdue"&&<button onClick={()=>sendChase(job)} style={{width:"100%",padding:14,background:C.red,color:"white",border:"none",borderRadius:12,fontSize:15,fontWeight:700,cursor:"pointer",marginBottom:10}}>Send Payment Reminder ✉</button>}
          {job.invoiceNumber&&<Btn icon={I.doc} label="View Invoice" onClick={()=>nav({type:"invoice",data:job})}/>}
          <div style={{display:"flex",gap:8,marginTop:8}}><Btn icon={I.doc} label="Edit" onClick={()=>nav({type:"job-form",data:job})} style={{flex:1}}/><Btn icon={I.trash} label="Delete" onClick={()=>{if(confirm("Delete this job?"))deleteJob(job.id);}} style={{flex:1,color:C.red}}/></div>
        </>;})()}

        {view?.type==="job-form"&&<JobForm initial={view.data} customers={customers} onSave={saveJob} onAddCust={()=>nav({type:"cust-form",data:null})}/>}
        {view?.type==="cust-form"&&<CustForm initial={view.data} onSave={saveCust} onDelete={view.data?.id?()=>deleteCust(view.data.id):null}/>}

        {view?.type==="invoice"&&(()=>{const job=view.data;const c=gc(job.customerId);const lines=job.lineItems||[];const sub=lines.reduce((a,l)=>a+l.qty*l.rate,0);const gst=calcGST(sub);return<>
          <div style={{background:C.card,borderRadius:12,border:`1px solid ${C.border}`,padding:20,marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20,paddingBottom:16,borderBottom:`2px solid ${C.primary}`}}>
              <div><div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>Invoice</div><div style={{fontSize:22,fontWeight:700,color:C.primary,marginTop:2}}>{job.invoiceNumber}</div></div>
              <div style={{textAlign:"right",fontSize:12,color:C.muted}}><div style={{fontWeight:700,color:C.dark,fontSize:14}}>{settings.businessName||"TradiePaid"}</div>{settings.abn&&<div>ABN: {settings.abn}</div>}{settings.businessPhone&&<div>{settings.businessPhone}</div>}</div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:20,fontSize:13}}>
              <div><div style={lbl}>Bill To</div><div style={{fontWeight:700,color:C.dark}}>{c?.name||"—"}</div>{c?.email&&<div style={{color:C.muted}}>{c.email}</div>}{c?.address&&<div style={{color:C.muted}}>{c.address}</div>}</div>
              <div style={{textAlign:"right",color:C.muted}}><div>Date: {fmtDate(job.invoiceDate)}</div><div>Due: {fmtDate(job.dueDate)}</div></div>
            </div>
            <table style={{width:"100%",borderCollapse:"collapse",margin:"12px 0"}}><thead><tr>{["Description","Qty","Rate","Amount"].map((h,i)=><th key={h} style={{textAlign:i===0?"left":"right",fontSize:10,textTransform:"uppercase",letterSpacing:0.8,color:C.muted,fontWeight:700,padding:"8px 4px",borderBottom:`2px solid ${C.border}`}}>{h}</th>)}</tr></thead><tbody>{lines.map((l,i)=><tr key={i}><td style={{padding:"8px 4px",borderBottom:`1px solid ${C.border}`,fontSize:14}}>{l.description}</td><td style={{padding:"8px 4px",borderBottom:`1px solid ${C.border}`,fontSize:14,textAlign:"right"}}>{l.qty}</td><td style={{padding:"8px 4px",borderBottom:`1px solid ${C.border}`,fontSize:14,textAlign:"right"}}>{fmt(l.rate)}</td><td style={{padding:"8px 4px",borderBottom:`1px solid ${C.border}`,fontSize:14,textAlign:"right",fontWeight:600}}>{fmt(l.qty*l.rate)}</td></tr>)}</tbody></table>
            <div style={{textAlign:"right",marginTop:8}}><div style={{fontSize:12,color:C.muted}}>Subtotal: {fmt(sub)}</div><div style={{fontSize:12,color:C.muted}}>GST (10%): {fmt(gst)}</div><div style={{fontSize:22,fontWeight:700,color:C.primary,marginTop:6}}>Total: {fmt(sub+gst)}</div></div>
            {(settings.bankName||settings.bankBsb)&&<div style={{marginTop:20,padding:14,background:C.bg,borderRadius:10,fontSize:13}}><div style={lbl}>Payment Details</div>{settings.bankName&&<div>Bank: {settings.bankName}</div>}{settings.bankBsb&&<div>BSB: {settings.bankBsb}</div>}{settings.bankAccount&&<div>Account: {settings.bankAccount}</div>}<div style={{marginTop:6,color:C.muted,fontSize:12}}>Please pay within {settings.paymentTerms||14} days</div></div>}
          </div>
          <Btn primary icon={I.doc} label="Download / Print PDF" onClick={()=>openPdfInvoice(job,gc(job.customerId),settings)}/>
          <div style={{height:8}}/>
          <Btn icon={I.mail} label="Email to Customer" onClick={()=>{const c2=gc(job.customerId);const u=invEmail(job,c2);if(u)window.open(u,"_blank");else flash("No email set");}}/>
        </>;})()}

        {view?.type==="settings"&&<SettingsForm initial={settings} onSave={s=>{setSettings(s);flash("Settings saved");nav(null);}}/>}
      </div>

      {!view&&<button onClick={()=>nav({type:tab==="customers"?"cust-form":"job-form",data:null})} style={{position:"fixed",bottom:24,right:"max(24px, calc(50% - 216px))",width:56,height:56,borderRadius:16,background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,color:"white",border:"none",boxShadow:"0 4px 20px rgba(249,115,22,0.35)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",zIndex:200}}>{I.plus}</button>}

      {payModal&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:500,padding:20}} onClick={()=>setPayModal(null)}>
        <div style={{background:C.card,borderRadius:16,padding:24,width:"100%",maxWidth:340,boxShadow:"0 20px 60px rgba(0,0,0,0.2)"}} onClick={e=>e.stopPropagation()}>
          <h3 style={{fontSize:18,fontWeight:700,color:C.dark,marginBottom:4}}>How were you paid?</h3>
          <p style={{fontSize:13,color:C.muted,marginBottom:20}}>Select payment method for your records.</p>
          {["Bank Transfer","Cash","Card","Other"].map(m=><button key={m} onClick={()=>confirmPaid(m)} style={{width:"100%",padding:14,background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:10,fontSize:15,fontWeight:600,color:C.dark,cursor:"pointer",marginBottom:8,textAlign:"left"}}>{m}</button>)}
          <button onClick={()=>setPayModal(null)} style={{width:"100%",padding:12,background:"none",border:"none",color:C.muted,fontSize:14,fontWeight:600,cursor:"pointer",marginTop:4}}>Cancel</button>
        </div>
      </div>}

      {toast&&<div style={{position:"fixed",bottom:90,left:"50%",transform:"translateX(-50%)",background:C.primary,color:"white",padding:"10px 20px",borderRadius:10,fontSize:14,fontWeight:600,zIndex:300,boxShadow:"0 4px 20px rgba(0,0,0,0.2)",animation:"fadeUp 0.2s",whiteSpace:"nowrap"}}>{toast}</div>}
    </div>
  );
}

// ═══ COMPONENTS ═══
function Badge({s}){const st=ST[s]||ST.quoted;return<span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:st.bg,color:st.fg,whiteSpace:"nowrap"}}><span style={{width:6,height:6,borderRadius:"50%",background:st.dot}}/>{st.label}</span>;}
function JobCard({job,cust,onClick,onAdvance,onChase}){const canAdv=NEXT[job.status];const isOD=job.status==="overdue";return<div onClick={onClick} style={{background:"#FFF",borderRadius:12,boxShadow:"0 1px 3px rgba(0,0,0,0.06)",padding:14,marginBottom:10,border:`1px solid ${C.border}`,cursor:"pointer",animation:"slideIn 0.25s ease both"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}><div style={{flex:1,marginRight:10,minWidth:0}}><div style={{fontWeight:700,fontSize:14,lineHeight:1.3,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{job.title}</div><div style={{fontSize:12,color:C.muted,marginTop:2}}>{cust?.name||"No customer"}{job.address?` · ${job.address}`:""}</div></div><Badge s={job.status}/></div><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`}}><span style={{fontSize:17,fontWeight:700,color:C.primary}}>{fmt(job.total)}</span><div style={{display:"flex",gap:6}}>{isOD&&onChase&&<button onClick={onChase} style={{background:C.red,color:"white",border:"none",borderRadius:8,padding:"6px 10px",fontSize:11,fontWeight:700,cursor:"pointer"}}>Chase</button>}{canAdv&&!isOD&&<button onClick={onAdvance} style={{background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,color:"white",border:"none",borderRadius:8,padding:"6px 10px",fontSize:11,fontWeight:700,cursor:"pointer"}}>{NEXT_LBL[job.status]}</button>}</div></div></div>;}
function CustCard({cust,jobCount,onClick}){return<div onClick={onClick} style={{background:C.card,borderRadius:12,boxShadow:"0 1px 3px rgba(0,0,0,0.06)",padding:14,marginBottom:10,border:`1px solid ${C.border}`,cursor:"pointer",display:"flex",alignItems:"center",gap:12}}><div style={{width:42,height:42,borderRadius:10,background:C.warm,color:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:17,flexShrink:0}}>{cust.name.charAt(0).toUpperCase()}</div><div style={{flex:1,minWidth:0}}><div style={{fontWeight:700,fontSize:14,color:C.dark}}>{cust.name}</div><div style={{fontSize:12,color:C.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{cust.email||cust.phone||"No contact info"}</div></div><div style={{fontSize:11,color:C.muted,fontWeight:700,whiteSpace:"nowrap"}}>{jobCount} job{jobCount!==1?"s":""}</div></div>;}
function Empty({icon,title,sub}){return<div style={{textAlign:"center",padding:"48px 24px",color:C.muted}}><div style={{width:60,height:60,borderRadius:16,background:C.warm,color:C.accent,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}>{icon}</div><h3 style={{fontSize:15,color:C.dark,marginBottom:4,fontWeight:700}}>{title}</h3><p style={{fontSize:13}}>{sub}</p></div>;}
function SearchBar({value,onChange,ph}){return<div style={{display:"flex",alignItems:"center",gap:8,background:C.card,border:`1.5px solid ${C.border}`,borderRadius:10,padding:"10px 14px",marginBottom:14}}><span style={{color:C.muted}}>{I.search}</span><input value={value} onChange={e=>onChange(e.target.value)} placeholder={ph} style={{flex:1,border:"none",outline:"none",fontSize:15,background:"none",color:C.dark,fontFamily:"inherit"}}/></div>;}
function Pills({value,onChange,opts}){return<div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:12,marginBottom:4}}>{opts.map(o=><button key={o.k} onClick={()=>onChange(o.k)} style={{padding:"6px 14px",borderRadius:20,fontSize:11,fontWeight:700,border:"none",cursor:"pointer",whiteSpace:"nowrap",background:value===o.k?C.primary:"white",color:value===o.k?"white":C.muted,boxShadow:value===o.k?"0 2px 8px rgba(30,58,95,0.2)":"0 1px 4px rgba(0,0,0,0.05)"}}>{o.l}</button>)}</div>;}
function Btn({icon,label,onClick,primary,style:x}){return<button onClick={onClick} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:"12px 16px",borderRadius:10,border:primary?"none":`1.5px solid ${C.border}`,background:primary?`linear-gradient(135deg,${C.accent},${C.accentDk})`:C.card,color:primary?"white":C.dark,fontSize:14,fontWeight:600,cursor:"pointer",width:"100%",fontFamily:"inherit",...x}}>{icon}{label}</button>;}
function Field({label,children}){return<div style={{marginBottom:14}}><label style={lbl}>{label}</label>{children}</div>;}

function JobForm({initial,customers,onSave,onAddCust}){
  const [f,setF]=useState(initial||{id:genId(),title:"",customerId:"",address:"",date:toISO(),status:"quoted",notes:"",lineItems:[{description:"",qty:1,rate:0}],total:0});
  const up=(k,v)=>setF(p=>({...p,[k]:v}));
  const updateLine=(idx,key,val)=>{const items=[...f.lineItems];items[idx]={...items[idx],[key]:key==="qty"||key==="rate"?Number(val)||0:val};const sub=items.reduce((a,l)=>a+l.qty*l.rate,0);setF(p=>({...p,lineItems:items,total:sub+calcGST(sub)}));};
  const addLine=()=>setF(p=>({...p,lineItems:[...p.lineItems,{description:"",qty:1,rate:0}]}));
  const rmLine=(idx)=>{const items=f.lineItems.filter((_,i)=>i!==idx);const sub=items.reduce((a,l)=>a+l.qty*l.rate,0);setF(p=>({...p,lineItems:items,total:sub+calcGST(sub)}));};
  const sub=f.lineItems.reduce((a,l)=>a+l.qty*l.rate,0);
  return<>
    <Field label="Job Title"><input style={inp} value={f.title} onChange={e=>up("title",e.target.value)} placeholder="e.g. Kitchen reno — Smith residence"/></Field>
    <Field label="Customer"><select style={inp} value={f.customerId} onChange={e=>{if(e.target.value==="__new")onAddCust();else up("customerId",e.target.value);}}><option value="">Select customer...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}<option value="__new">+ Add new customer</option></select></Field>
    <div style={{display:"flex",gap:10}}><Field label="Date"><input type="date" style={inp} value={f.date} onChange={e=>up("date",e.target.value)}/></Field><Field label="Status"><select style={inp} value={f.status} onChange={e=>up("status",e.target.value)}>{Object.entries(ST).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select></Field></div>
    <Field label="Address"><input style={inp} value={f.address} onChange={e=>up("address",e.target.value)} placeholder="Job site address"/></Field>
    <Field label="Notes"><textarea style={{...inp,minHeight:70,resize:"vertical"}} value={f.notes} onChange={e=>up("notes",e.target.value)} placeholder="Any notes..."/></Field>
    <div style={{marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><label style={lbl}>Line Items</label><button onClick={addLine} style={{background:C.warm,color:C.accent,border:"none",borderRadius:8,padding:"6px 12px",fontSize:11,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:4}}>{I.plus} Add</button></div>
      {f.lineItems.map((l,idx)=><div key={idx} style={{display:"flex",gap:6,marginBottom:8,alignItems:"flex-start"}}><input style={{...inp,fontSize:14,padding:10,flex:3}} value={l.description} onChange={e=>updateLine(idx,"description",e.target.value)} placeholder="Description"/><input type="number" style={{...inp,fontSize:14,padding:10,flex:0.8}} value={l.qty||""} onChange={e=>updateLine(idx,"qty",e.target.value)} placeholder="Qty"/><input type="number" style={{...inp,fontSize:14,padding:10,flex:1.2}} value={l.rate||""} onChange={e=>updateLine(idx,"rate",e.target.value)} placeholder="Rate $"/>{f.lineItems.length>1&&<button onClick={()=>rmLine(idx)} style={{width:36,height:38,background:"#FEF2F2",color:C.red,border:"none",borderRadius:8,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{I.trash}</button>}</div>)}
      <div style={{textAlign:"right",marginTop:8,fontSize:12,color:C.muted}}>Sub: {fmt(sub)} · GST: {fmt(calcGST(sub))} · <strong style={{color:C.primary,fontSize:16}}>Total: {fmt(sub+calcGST(sub))}</strong></div>
    </div>
    <button onClick={()=>{if(!f.title)return;onSave({...f,total:sub+calcGST(sub)});}} style={{width:"100%",padding:14,background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,color:"white",border:"none",borderRadius:12,fontSize:16,fontWeight:700,cursor:"pointer"}}>{initial?.id?"Update Job":"Create Job"}</button>
  </>;
}

function CustForm({initial,onSave,onDelete}){
  const [f,setF]=useState(initial||{id:genId(),name:"",email:"",phone:"",address:"",notes:""});
  const up=(k,v)=>setF(p=>({...p,[k]:v}));
  return<>
    <Field label="Name"><input style={inp} value={f.name} onChange={e=>up("name",e.target.value)} placeholder="Customer name"/></Field>
    <Field label="Email"><input type="email" style={inp} value={f.email} onChange={e=>up("email",e.target.value)} placeholder="email@example.com"/></Field>
    <Field label="Phone"><input type="tel" style={inp} value={f.phone} onChange={e=>up("phone",e.target.value)} placeholder="0400 000 000"/></Field>
    <Field label="Address"><input style={inp} value={f.address} onChange={e=>up("address",e.target.value)} placeholder="Customer address"/></Field>
    <Field label="Notes"><textarea style={{...inp,minHeight:70,resize:"vertical"}} value={f.notes} onChange={e=>up("notes",e.target.value)} placeholder="Any notes..."/></Field>
    <button onClick={()=>{if(!f.name)return;onSave(f);}} style={{width:"100%",padding:14,background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,color:"white",border:"none",borderRadius:12,fontSize:16,fontWeight:700,cursor:"pointer"}}>{initial?.id?"Update Customer":"Add Customer"}</button>
    {onDelete&&<button onClick={()=>{if(confirm("Delete this customer?"))onDelete();}} style={{width:"100%",padding:14,background:C.card,color:C.red,border:"1.5px solid #FECACA",borderRadius:12,fontSize:14,fontWeight:600,cursor:"pointer",marginTop:10}}>Delete Customer</button>}
  </>;
}

function SettingsForm({initial,onSave}){
  const [f,setF]=useState({...initial});
  const up=(k,v)=>setF(p=>({...p,[k]:v}));
  return<>
    <div style={{background:C.card,borderRadius:12,padding:16,border:`1px solid ${C.border}`,marginBottom:14}}>
      <div style={{...lbl,marginBottom:12}}>Business Details</div>
      <Field label="Business Name"><input style={inp} value={f.businessName} onChange={e=>up("businessName",e.target.value)} placeholder="Your business name"/></Field>
      <Field label="ABN"><input style={inp} value={f.abn} onChange={e=>up("abn",e.target.value)} placeholder="XX XXX XXX XXX"/></Field>
      <Field label="Email"><input type="email" style={inp} value={f.businessEmail} onChange={e=>up("businessEmail",e.target.value)} placeholder="you@business.com"/></Field>
      <Field label="Phone"><input type="tel" style={inp} value={f.businessPhone} onChange={e=>up("businessPhone",e.target.value)} placeholder="0400 000 000"/></Field>
    </div>
    <div style={{background:C.card,borderRadius:12,padding:16,border:`1px solid ${C.border}`,marginBottom:14}}>
      <div style={{...lbl,marginBottom:12}}>Payment Details</div>
      <Field label="Bank Name"><input style={inp} value={f.bankName} onChange={e=>up("bankName",e.target.value)} placeholder="e.g. CommBank"/></Field>
      <div style={{display:"flex",gap:10}}><Field label="BSB"><input style={inp} value={f.bankBsb} onChange={e=>up("bankBsb",e.target.value)} placeholder="000-000"/></Field><Field label="Account No."><input style={inp} value={f.bankAccount} onChange={e=>up("bankAccount",e.target.value)} placeholder="12345678"/></Field></div>
      <Field label="Payment Terms (days)"><input type="number" style={inp} value={f.paymentTerms} onChange={e=>up("paymentTerms",Number(e.target.value))}/></Field>
    </div>
    <button onClick={()=>onSave(f)} style={{width:"100%",padding:14,background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,color:"white",border:"none",borderRadius:12,fontSize:16,fontWeight:700,cursor:"pointer"}}>Save Settings</button>
  </>;
}

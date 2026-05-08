import { useState, useEffect, useRef } from "react";

// ─── SCREENS ──────────────────────────────────────────────────────────────────
const S = {
  SPLASH:"splash", PAYWALL:"paywall", DASHBOARD:"dashboard",
  VAULT:"vault", CHECKLIST:"checklist", LEGACY:"legacy",
  CARE_TEAM:"care_team", MEDICATIONS:"medications", EMERGENCY:"emergency",
  PROFILE:"profile", AI_GUIDE:"ai_guide", SHARE:"share",
  LIFE_CHECK:"life_check", LC_SEARCH:"lc_search", LC_REPORT:"lc_report",
  LC_VERIFY:"lc_verify", LC_SUBMITTED:"lc_submitted", LC_WELLNESS:"lc_wellness",
  NOTIFY_SETUP:"notify_setup", ALERT_STATUS:"alert_status",
};

const STORAGE_KEY = "smart_exit_v3";

const defaultData = {
  plan: null,
  profile:{ name:"", email:"", dob:"", executor:"", executorEmail:"", phone:"" },
  vault:[], aiChat:[],
  checklist:[
    {id:1,category:"Legal",label:"Last Will & Testament",done:false},
    {id:2,category:"Legal",label:"Power of Attorney",done:false},
    {id:3,category:"Legal",label:"Living Will / Advance Directive",done:false},
    {id:4,category:"Legal",label:"Healthcare Proxy Designated",done:false},
    {id:5,category:"Financial",label:"Bank Account Details Documented",done:false},
    {id:6,category:"Financial",label:"Insurance Policies Listed",done:false},
    {id:7,category:"Financial",label:"Investment Accounts Listed",done:false},
    {id:8,category:"Financial",label:"Digital Assets & Passwords Secured",done:false},
    {id:9,category:"Medical",label:"Medical History Documented",done:false},
    {id:10,category:"Medical",label:"Organ Donation Preference Set",done:false},
    {id:11,category:"Medical",label:"DNR / Resuscitation Wishes Noted",done:false},
    {id:12,category:"Funeral",label:"Funeral Preferences Documented",done:false},
    {id:13,category:"Funeral",label:"Burial or Cremation Preference",done:false},
    {id:14,category:"Legacy",label:"Legacy Video Recorded",done:false},
    {id:15,category:"Legacy",label:"Personal Letters Written",done:false},
    {id:16,category:"Legacy",label:"Family Recipes & Stories Saved",done:false},
  ],
  legacy:{video:"",stories:"",recipes:"",messages:""},
  careTeam:[],
  medications:[],
  emergency:{bloodType:"",allergies:"",conditions:"",notes:"",emergencyContact:"",emergencyPhone:""},
  // Life Check settings
  notifyChain:[],
  wellnessStatus:"active", // active | alert_pending | alert_confirmed | alert_cancelled
  alertReports:[],
  lifeCheckEnabled: true,
  wellnessCheckHours: 24,
  // Simulated registry for demo
  registry:[
    {firstName:"James",lastName:"Hartwell",id:"reg_001",registered:true},
    {firstName:"Maria",lastName:"Santos",id:"reg_002",registered:true},
    {firstName:"Timothy",lastName:"Walker",id:"reg_003",registered:true},
  ],
};

function loadData(){
  try{const r=localStorage.getItem(STORAGE_KEY);if(r)return{...defaultData,...JSON.parse(r)};}catch{}
  return defaultData;
}
function saveData(d){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(d));}catch{}}

const PLANS=[
  {id:"essential",name:"Essential",price:"$9",period:"/mo",tag:"Most Popular",color:"#52B788",
   features:["Document Vault (20 docs)","Life Checklist","Emergency Info","Care Team","Medication Tracker","Life Check Registration","1 Executor Notification"]},
  {id:"complete",name:"Complete",price:"$19",period:"/mo",tag:"Best Value",color:"#74C69D",
   features:["Everything in Essential","Unlimited Documents","Legacy Stories & Video","AI Planning Guide","Life Check — Full Chain","3 Executor + Family Alerts","Export Full Report"]},
  {id:"family",name:"Family",price:"$34",period:"/mo",tag:"For Families",color:"#B7E4C7",
   features:["Everything in Complete","Up to 5 Family Members","Family Life Check Network","Shared Care Team","Priority Support","Annual Review Reminders"]},
];

const AI_STARTERS=["Where do I start with end-of-life planning?","What is a power of attorney?","How do I talk to my family about my wishes?","What should I say in a legacy video?","Do I need a lawyer to write a will?"];
const catColors={Legal:"#52B788",Financial:"#74C69D",Medical:"#40916C",Funeral:"#2D6A4F",Legacy:"#B7E4C7"};

const GS=`
@keyframes fadeIn{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
@keyframes fadeUp{from{opacity:0;transform:translateY(28px);}to{opacity:1;transform:translateY(0);}}
@keyframes pulse{0%,100%{opacity:0.35;}50%{opacity:1;}}
@keyframes pulseBig{0%,100%{transform:scale(1);opacity:0.7;}50%{transform:scale(1.08);opacity:1;}}
@keyframes popIn{0%{transform:scale(0.88);opacity:0;}100%{transform:scale(1);opacity:1;}}
@keyframes dot{0%,100%{opacity:0.2;}50%{opacity:1;}}
@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
@keyframes ripple{0%{transform:scale(0.8);opacity:1;}100%{transform:scale(2.2);opacity:0;}}
@keyframes slideIn{from{transform:translateX(40px);opacity:0;}to{transform:translateX(0);opacity:1;}}
@keyframes alertPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.4);}50%{box-shadow:0 0 0 12px rgba(239,68,68,0);}}
*{box-sizing:border-box;}
::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-track{background:#060d09;}::-webkit-scrollbar-thumb{background:#52B788;border-radius:2px;}
input,textarea,select{outline:none!important;font-family:'Georgia',serif;}
.nhov{transition:all 0.2s;border-radius:12px;}.nhov:hover{background:rgba(82,183,136,0.16)!important;}
.chov{transition:all 0.25s;}.chov:hover{transform:translateY(-3px);box-shadow:0 12px 36px rgba(0,0,0,0.45)!important;}
.ihov{transition:background 0.15s;border-radius:10px;cursor:pointer;}.ihov:hover{background:rgba(82,183,136,0.1)!important;}
.abtn{transition:all 0.2s;cursor:pointer;border:none;font-family:'Georgia',serif;}.abtn:hover{filter:brightness(1.12);transform:translateY(-1px);}
.tbtn{transition:all 0.2s;cursor:pointer;border:none;font-family:'Georgia',serif;}
.pcrd{transition:all 0.28s;}.pcrd:hover{transform:translateY(-5px);}
.amsg{animation:popIn 0.22s ease;}
.redbtn{transition:all 0.2s;cursor:pointer;border:none;font-family:'Georgia',serif;}.redbtn:hover{filter:brightness(1.1);transform:translateY(-1px);}
`;

export default function SmartExit(){
  const[screen,setScreen]=useState(S.SPLASH);
  const[data,setData]=useState(loadData);
  const[splash,setSplash]=useState(true);
  const[vTab,setVTab]=useState("all");
  const[newDoc,setNewDoc]=useState({name:"",type:"Will",notes:""});
  const[newMed,setNewMed]=useState({name:"",dose:"",frequency:"",prescriber:""});
  const[newMbr,setNewMbr]=useState({name:"",role:"",phone:"",email:""});
  const[notif,setNotif]=useState("");
  const[aiIn,setAiIn]=useState("");
  const[aiLoad,setAiLoad]=useState(false);
  const[sMode,setSMode]=useState("summary");
  const[copied,setCopied]=useState(false);
  const chatRef=useRef(null);

  // Life Check state
  const[lcFirstName,setLcFirstName]=useState("");
  const[lcLastName,setLcLastName]=useState("");
  const[lcSearchResult,setLcSearchResult]=useState(null); // null | "found" | "not_found"
  const[lcFoundUser,setLcFoundUser]=useState(null);
  const[lcStep,setLcStep]=useState(1); // 1=search 2=found 3=reporter-id 4=event-type 5=verify 6=submitted
  const[lcReporterName,setLcReporterName]=useState("");
  const[lcReporterPhone,setLcReporterPhone]=useState("");
  const[lcReporterID,setLcReporterID]=useState("");
  const[lcEventType,setLcEventType]=useState("deceased");
  const[lcEventDetail,setLcEventDetail]=useState("");
  const[lcAgreed,setLcAgreed]=useState(false);
  const[lcSearching,setLcSearching]=useState(false);
  const[newNotifyMbr,setNewNotifyMbr]=useState({name:"",relationship:"",phone:"",email:"",priority:1});
  const[wellnessTimer,setWellnessTimer]=useState(null);

  useEffect(()=>{saveData(data);},[data]);
  useEffect(()=>{const t=setTimeout(()=>setSplash(false),2500);return()=>clearTimeout(t);},[]);
  useEffect(()=>{chatRef.current?.scrollIntoView({behavior:"smooth"});},[data.aiChat]);

  const upd=(k,v)=>setData(d=>({...d,[k]:v}));
  const note=(m)=>{setNotif(m);setTimeout(()=>setNotif(""),2800);};
  const done=data.checklist.filter(i=>i.done).length;
  const pct=Math.round((done/data.checklist.length)*100);

  // ── AI ──────────────────────────────────────────────────────────────────────
  const sendAi=async(txt)=>{
    const msg=txt||aiIn.trim();if(!msg)return;
    setAiIn("");setAiLoad(true);
    const chat=[...data.aiChat,{role:"user",content:msg}];
    upd("aiChat",chat);
    try{
      const r=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",max_tokens:800,
          system:`You are the Smart Exit Planning Guide — warm, knowledgeable, and compassionate. You specialize in end-of-life planning, legacy documentation, advance care planning, wills, power of attorney, living wills, estate planning, and talking to families about final wishes. Explain complex topics in plain language with dignity. Keep responses to 2-3 short paragraphs. End with one gentle next-step suggestion. Never provide specific legal advice — encourage consulting a local attorney for jurisdiction-specific questions.`,
          messages:chat.map(m=>({role:m.role,content:m.content}))
        })
      });
      const j=await r.json();
      upd("aiChat",[...chat,{role:"assistant",content:j.content?.[0]?.text||"I'm here to help. Could you rephrase that?"}]);
    }catch{
      upd("aiChat",[...chat,{role:"assistant",content:"Connection issue. Please try again."}]);
    }
    setAiLoad(false);
  };

  // ── LIFE CHECK SEARCH ────────────────────────────────────────────────────────
  const lcSearch=()=>{
    if(!lcFirstName||!lcLastName)return;
    setLcSearching(true);
    setTimeout(()=>{
      // Check demo registry + current user
      const allUsers=[
        ...data.registry,
        data.profile.name?{
          firstName:data.profile.name.split(" ")[0],
          lastName:data.profile.name.split(" ").slice(1).join(" "),
          id:"current_user",registered:true
        }:null
      ].filter(Boolean);
      const match=allUsers.find(u=>
        u.firstName.toLowerCase()===lcFirstName.toLowerCase()&&
        u.lastName.toLowerCase()===lcLastName.toLowerCase()
      );
      setLcSearching(false);
      if(match){setLcFoundUser(match);setLcSearchResult("found");setLcStep(2);}
      else{setLcSearchResult("not_found");setLcStep(2);}
    },1800);
  };

  const lcSubmitReport=()=>{
    const report={
      id:`rpt_${Date.now()}`,
      reportedUser:`${lcFirstName} ${lcLastName}`,
      eventType:lcEventType,
      detail:lcEventDetail,
      reporterName:lcReporterName,
      reporterPhone:lcReporterPhone,
      timestamp:new Date().toISOString(),
      status:"pending_verification",
    };
    upd("alertReports",[...data.alertReports,report]);
    // If reporting self (demo) trigger wellness ping
    if(lcFoundUser?.id==="current_user"){
      upd("wellnessStatus","alert_pending");
    }
    setLcStep(6);
  };

  const lcReset=()=>{
    setLcFirstName("");setLcLastName("");setLcSearchResult(null);
    setLcFoundUser(null);setLcStep(1);setLcReporterName("");
    setLcReporterPhone("");setLcReporterID("");setLcEventType("deceased");
    setLcEventDetail("");setLcAgreed(false);setLcSearching(false);
  };

  // ── EXPORT ──────────────────────────────────────────────────────────────────
  const genExport=()=>[
    "╔══════════════════════════════════════╗",
    "║       SMART EXIT — MY LIFE PLAN       ║",
    "╚══════════════════════════════════════╝","",
    `Name: ${data.profile.name||"Not provided"}`,
    `Email: ${data.profile.email||"Not provided"}`,
    `DOB: ${data.profile.dob||"Not provided"}`,
    `Executor: ${data.profile.executor||"Not designated"} (${data.profile.executorEmail||""})`,
    "","── PLANNING PROGRESS ──────────────────",`Checklist: ${done}/${data.checklist.length} (${pct}%)`,
    "","── COMPLETED ───────────────────────────",...data.checklist.filter(i=>i.done).map(i=>`  ✓ ${i.label}`),
    "","── PENDING ─────────────────────────────",...data.checklist.filter(i=>!i.done).map(i=>`  ○ ${i.label}`),
    "","── DOCUMENT VAULT ──────────────────────",data.vault.length?data.vault.map(v=>`  • ${v.name} [${v.type}]`).join("\n"):"  None",
    "","── LIFE CHECK NOTIFICATION CHAIN ───────",data.notifyChain.length?data.notifyChain.map(n=>`  ${n.priority}. ${n.name} (${n.relationship}) — ${n.phone||n.email}`).join("\n"):"  Not configured",
    "","── MEDICATIONS ─────────────────────────",data.medications.length?data.medications.map(m=>`  • ${m.name} ${m.dose}`).join("\n"):"  None",
    "","── EMERGENCY INFO ──────────────────────",`  Blood Type: ${data.emergency.bloodType||"Not provided"}`,`  Allergies: ${data.emergency.allergies||"None"}`,
    "","────────────────────────────────────────",`Generated: ${new Date().toLocaleDateString()} · Smart Exit`,
  ].join("\n");

  const copyExp=()=>{navigator.clipboard.writeText(genExport()).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2800);});};

  // ── SPLASH ───────────────────────────────────────────────────────────────────
  if(screen===S.SPLASH||splash) return(
    <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#040c07 0%,#0b1e10 45%,#162e1c 100%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Georgia,serif",color:"#fff",position:"relative",overflow:"hidden"}}>
      <style>{GS}</style>
      <div style={{position:"absolute",width:320,height:320,borderRadius:"50%",background:"radial-gradient(circle,rgba(82,183,136,0.07) 0%,transparent 70%)",top:"5%",left:"-15%"}}/>
      <div style={{position:"absolute",width:450,height:450,borderRadius:"50%",background:"radial-gradient(circle,rgba(45,106,79,0.1) 0%,transparent 70%)",bottom:"0%",right:"-20%"}}/>
      <div style={{animation:"fadeUp 1s ease",textAlign:"center",zIndex:1,padding:"0 32px"}}>
        <div style={{width:96,height:96,borderRadius:"50%",background:"linear-gradient(135deg,#163d22,#2D6A4F,#52B788)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:46,margin:"0 auto 28px",boxShadow:"0 0 70px rgba(82,183,136,0.22)"}}>🍃</div>
        <div style={{fontSize:46,fontWeight:700,letterSpacing:3,marginBottom:10,background:"linear-gradient(135deg,#e8f5ee 30%,#74C69D 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Smart Exit</div>
        <div style={{fontSize:12,opacity:0.4,letterSpacing:6,textTransform:"uppercase",marginBottom:56}}>Life Ready Planning</div>
        <div style={{width:64,height:1,background:"linear-gradient(90deg,transparent,#52B788,transparent)",margin:"0 auto 56px",animation:"pulse 2s infinite"}}/>
        {!splash&&(
          <div style={{animation:"fadeIn 0.5s ease",display:"flex",flexDirection:"column",gap:12}}>
            <button className="abtn" onClick={()=>setScreen(S.DASHBOARD)}
              style={{padding:"17px 52px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:40,color:"#fff",fontSize:16,fontWeight:700,letterSpacing:1,boxShadow:"0 8px 36px rgba(82,183,136,0.28)"}}>
              Begin Planning →
            </button>
            <button className="abtn" onClick={()=>{lcReset();setScreen(S.LIFE_CHECK);}}
              style={{padding:"14px 52px",background:"rgba(239,68,68,0.12)",borderRadius:40,color:"#ef4444",fontSize:14,letterSpacing:1,border:"1px solid rgba(239,68,68,0.3)"}}>
              🔴 Life Check — Report a Death
            </button>
            <button className="abtn" onClick={()=>setScreen(S.PAYWALL)}
              style={{padding:"12px 52px",background:"transparent",borderRadius:40,color:"#52B788",fontSize:13,letterSpacing:1,border:"1px solid rgba(82,183,136,0.25)"}}>
              View Plans & Pricing
            </button>
          </div>
        )}
      </div>
      <div style={{position:"absolute",bottom:28,fontSize:10,color:"rgba(255,255,255,0.15)",letterSpacing:4}}>YOUR LEGACY · YOUR WAY</div>
    </div>
  );

  // ── LIFE CHECK — MAIN ENTRY ───────────────────────────────────────────────────
  if(screen===S.LIFE_CHECK){
    const hasAlert=data.wellnessStatus==="alert_pending"||data.wellnessStatus==="alert_confirmed";
    return(
      <div style={{minHeight:"100vh",background:"#060d09",fontFamily:"Georgia,serif",color:"#e8f5ee"}}>
        <style>{GS}</style>
        {/* Header */}
        <div style={{padding:"20px 18px 0",display:"flex",alignItems:"center",gap:12}}>
          <button onClick={()=>setScreen(S.DASHBOARD)} style={{background:"transparent",border:"none",color:"#52B788",fontSize:22,cursor:"pointer",padding:0}}>←</button>
          <div style={{fontSize:11,color:"#52B788",letterSpacing:3,textTransform:"uppercase"}}>Life Check</div>
        </div>

        <div style={{padding:"20px 18px 120px",animation:"fadeIn 0.4s ease"}}>

          {/* My Status Card */}
          <div style={{background:hasAlert?"rgba(239,68,68,0.1)":"rgba(45,106,79,0.12)",border:`1px solid ${hasAlert?"rgba(239,68,68,0.35)":"rgba(82,183,136,0.2)"}`,borderRadius:20,padding:"20px",marginBottom:20,animation:hasAlert?"alertPulse 2s infinite":"none"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div style={{fontSize:10,color:hasAlert?"#ef4444":"#52B788",letterSpacing:2,textTransform:"uppercase",fontWeight:700}}>My Life Check Status</div>
              <div style={{width:10,height:10,borderRadius:"50%",background:hasAlert?"#ef4444":"#52B788",animation:hasAlert?"pulseBig 1.5s infinite":"pulse 2s infinite"}}/>
            </div>
            {hasAlert?(
              <>
                <div style={{fontSize:18,fontWeight:700,color:"#ef4444",marginBottom:6}}>⚠ Unverified Alert</div>
                <div style={{fontSize:13,color:"#fca5a5",lineHeight:1.7,marginBottom:14}}>A life event has been reported for your account. Please confirm you are safe to cancel this alert. Your notification chain has been placed on standby.</div>
                <button className="abtn" onClick={()=>{upd("wellnessStatus","active");note("Alert cancelled — you are confirmed safe ✓");}}
                  style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#16a34a,#52B788)",borderRadius:12,color:"#fff",fontSize:15,fontWeight:700,boxShadow:"0 4px 20px rgba(82,183,136,0.3)"}}>
                  ✓ I Am Safe — Cancel Alert
                </button>
                <button className="abtn" onClick={()=>setScreen(S.ALERT_STATUS)}
                  style={{width:"100%",padding:"11px",background:"transparent",borderRadius:12,color:"#ef4444",fontSize:13,border:"1px solid rgba(239,68,68,0.3)",marginTop:8}}>
                  View Alert Details
                </button>
              </>
            ):(
              <>
                <div style={{fontSize:18,fontWeight:700,color:"#52B788",marginBottom:6}}>✓ Active & Protected</div>
                <div style={{fontSize:13,color:"#4a7a5e",lineHeight:1.7,marginBottom:10}}>
                  {data.profile.name?`${data.profile.name} is`:"You are"} registered in the Smart Exit Life Check network.
                  {data.lifeCheckEnabled?" Your notification chain is armed.":" Life Check is currently disabled."}
                </div>
                <div style={{display:"flex",gap:12,fontSize:12,color:"#3a5c47"}}>
                  <span>🔗 {data.notifyChain.length} contacts in chain</span>
                  <span>⏱ {data.wellnessCheckHours}hr response window</span>
                </div>
              </>
            )}
          </div>

          {/* Notification chain setup */}
          <button className="abtn chov" onClick={()=>setScreen(S.NOTIFY_SETUP)}
            style={{width:"100%",padding:"16px 18px",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:16,color:"#e8f5ee",fontSize:14,textAlign:"left",marginBottom:12,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{fontSize:13,fontWeight:700,marginBottom:3}}>⛓ Configure Notification Chain</div>
              <div style={{fontSize:11,color:"#3a5c47"}}>{data.notifyChain.length} contacts · Fires when alert is confirmed</div>
            </div>
            <span style={{color:"#52B788",fontSize:18}}>→</span>
          </button>

          {/* Divider */}
          <div style={{display:"flex",alignItems:"center",gap:12,margin:"22px 0"}}>
            <div style={{flex:1,height:1,background:"rgba(82,183,136,0.1)"}}/>
            <div style={{fontSize:10,color:"#2e4d38",letterSpacing:2,textTransform:"uppercase"}}>Public Feature</div>
            <div style={{flex:1,height:1,background:"rgba(82,183,136,0.1)"}}/>
          </div>

          {/* Report a death — PUBLIC section */}
          <div style={{background:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.18)",borderRadius:20,padding:"20px",marginBottom:16}}>
            <div style={{fontSize:10,color:"#ef4444",letterSpacing:2,textTransform:"uppercase",fontWeight:700,marginBottom:12}}>Report a Life Event</div>
            <div style={{fontSize:13,color:"#9ca3af",lineHeight:1.8,marginBottom:16}}>
              Do you know someone who has recently passed away or is in a medical emergency? Check if they're a Smart Exit user and trigger their notification chain.
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:16}}>
              {[
                {icon:"🔍",title:"Anyone can search",desc:"No account required to check the registry"},
                {icon:"🪪",title:"Reporter ID required",desc:"Your identity is verified before submitting a report"},
                {icon:"⏱",title:"24-hour wellness window",desc:"The registered user can cancel the alert themselves"},
                {icon:"🔔",title:"Two-reporter confirmation",desc:"A second reporter auto-confirms the alert"},
              ].map(f=>(
                <div key={f.title} style={{display:"flex",alignItems:"flex-start",gap:12}}>
                  <span style={{fontSize:18,flexShrink:0}}>{f.icon}</span>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:"#d4ede0"}}>{f.title}</div>
                    <div style={{fontSize:11,color:"#3a5c47"}}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <button className="redbtn" onClick={()=>{lcReset();setLcStep(1);setScreen(S.LC_SEARCH);}}
              style={{width:"100%",padding:"15px",background:"linear-gradient(135deg,#7f1d1d,#dc2626)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,boxShadow:"0 4px 20px rgba(239,68,68,0.2)"}}>
              🔴 Start Life Check Search
            </button>
          </div>

          {/* Recent alerts */}
          {data.alertReports.length>0&&(
            <div style={{background:"rgba(10,22,14,0.7)",border:"1px solid rgba(82,183,136,0.1)",borderRadius:16,padding:"16px"}}>
              <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Recent Reports</div>
              {data.alertReports.slice(-3).reverse().map(r=>(
                <div key={r.id} style={{padding:"10px 0",borderBottom:"1px solid rgba(82,183,136,0.07)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{fontSize:13,fontWeight:700,color:"#d4ede0"}}>{r.reportedUser}</div>
                    <span style={{fontSize:9,padding:"2px 8px",background:r.status==="pending_verification"?"rgba(251,191,36,0.15)":"rgba(239,68,68,0.15)",borderRadius:10,color:r.status==="pending_verification"?"#fbbf24":"#ef4444"}}>
                      {r.status==="pending_verification"?"Pending":"Confirmed"}
                    </span>
                  </div>
                  <div style={{fontSize:11,color:"#3a5c47",marginTop:2}}>{r.eventType} · Reported by {r.reporterName}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom nav stub */}
        <div style={{position:"fixed",bottom:0,left:0,right:0,background:"rgba(4,9,6,0.98)",backdropFilter:"blur(20px)",borderTop:"1px solid rgba(82,183,136,0.1)",padding:"12px 18px 20px",display:"flex",gap:12}}>
          <button className="abtn" onClick={()=>setScreen(S.DASHBOARD)}
            style={{flex:1,padding:"12px",background:"rgba(82,183,136,0.1)",borderRadius:12,color:"#52B788",fontSize:13,fontWeight:700,border:"1px solid rgba(82,183,136,0.2)"}}>
            ← Dashboard
          </button>
          <button className="redbtn" onClick={()=>{lcReset();setScreen(S.LC_SEARCH);}}
            style={{flex:2,padding:"12px",background:"linear-gradient(135deg,#7f1d1d,#dc2626)",borderRadius:12,color:"#fff",fontSize:13,fontWeight:700}}>
            🔴 Report a Life Event
          </button>
        </div>
      </div>
    );
  }

  // ── LIFE CHECK — SEARCH ───────────────────────────────────────────────────────
  if(screen===S.LC_SEARCH){
    return(
      <div style={{minHeight:"100vh",background:"#060d09",fontFamily:"Georgia,serif",color:"#e8f5ee"}}>
        <style>{GS}</style>
        <div style={{padding:"20px 18px 0",display:"flex",alignItems:"center",gap:12}}>
          <button onClick={()=>{lcReset();setScreen(S.LIFE_CHECK);}} style={{background:"transparent",border:"none",color:"#52B788",fontSize:22,cursor:"pointer",padding:0}}>←</button>
          <div>
            <div style={{fontSize:11,color:"#ef4444",letterSpacing:3,textTransform:"uppercase"}}>Life Check</div>
            <div style={{fontSize:17,fontWeight:700}}>Registry Search</div>
          </div>
        </div>

        <div style={{padding:"24px 18px",animation:"fadeIn 0.4s ease"}}>

          {lcStep===1&&(
            <>
              <div style={{background:"rgba(239,68,68,0.07)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:16,padding:"16px",marginBottom:24}}>
                <div style={{fontSize:13,color:"#fca5a5",lineHeight:1.75}}>
                  Enter the full name of the person you believe may be a Smart Exit registered user. No personal data is revealed — you will only see if they are registered.
                </div>
              </div>
              <div style={{marginBottom:14}}>
                <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:7}}>First Name</div>
                <input value={lcFirstName} onChange={e=>setLcFirstName(e.target.value)} placeholder="First name..."
                  style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.2)",borderRadius:12,padding:"14px 14px",color:"#e8f5ee",fontSize:16}}/>
              </div>
              <div style={{marginBottom:24}}>
                <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:7}}>Last Name</div>
                <input value={lcLastName} onChange={e=>setLcLastName(e.target.value)} placeholder="Last name..."
                  onKeyDown={e=>e.key==="Enter"&&lcSearch()}
                  style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.2)",borderRadius:12,padding:"14px 14px",color:"#e8f5ee",fontSize:16}}/>
              </div>
              <button className="abtn" onClick={lcSearch} disabled={!lcFirstName||!lcLastName||lcSearching}
                style={{width:"100%",padding:"16px",background:lcSearching?"rgba(82,183,136,0.15)":"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,opacity:!lcFirstName||!lcLastName?0.5:1}}>
                {lcSearching?(
                  <span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
                    <span style={{display:"inline-block",width:16,height:16,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
                    Searching Registry...
                  </span>
                ):"🔍 Search Registry"}
              </button>
              <div style={{textAlign:"center",marginTop:16,fontSize:11,color:"#2e4d38",lineHeight:1.7}}>
                The Smart Exit registry is a closed, encrypted database.<br/>No personal details are ever revealed in a search.
              </div>
            </>
          )}

          {lcStep===2&&lcSearchResult==="not_found"&&(
            <div style={{textAlign:"center",padding:"32px 0",animation:"fadeIn 0.4s ease"}}>
              <div style={{fontSize:56,marginBottom:20}}>○</div>
              <div style={{fontSize:22,fontWeight:700,marginBottom:10,color:"#74C69D"}}>Not Registered</div>
              <div style={{fontSize:14,color:"#4a7a5e",lineHeight:1.8,marginBottom:28}}>
                <strong style={{color:"#d4ede0"}}>{lcFirstName} {lcLastName}</strong> does not appear to be a registered Smart Exit user. No notification chain exists for this person.
              </div>
              <div style={{background:"rgba(45,106,79,0.1)",border:"1px solid rgba(82,183,136,0.15)",borderRadius:14,padding:"16px",marginBottom:24,textAlign:"left"}}>
                <div style={{fontSize:12,color:"#4a7a5e",lineHeight:1.75}}>
                  If you believe this is a medical emergency, please contact local emergency services immediately. Smart Exit can only notify contacts of registered users.
                </div>
              </div>
              <button className="abtn" onClick={()=>setLcStep(1)}
                style={{width:"100%",padding:"14px",background:"rgba(82,183,136,0.12)",borderRadius:12,color:"#52B788",fontSize:14,fontWeight:700,border:"1px solid rgba(82,183,136,0.2)",marginBottom:10}}>
                Search Again
              </button>
              <button className="abtn" onClick={()=>{lcReset();setScreen(S.LIFE_CHECK);}}
                style={{width:"100%",padding:"14px",background:"transparent",borderRadius:12,color:"#3a5c47",fontSize:13,border:"1px solid rgba(82,183,136,0.1)"}}>
                Back to Life Check
              </button>
            </div>
          )}

          {lcStep===2&&lcSearchResult==="found"&&(
            <div style={{animation:"fadeIn 0.4s ease"}}>
              {/* Match found */}
              <div style={{background:"rgba(45,106,79,0.15)",border:"1px solid rgba(82,183,136,0.3)",borderRadius:18,padding:"22px",marginBottom:20,textAlign:"center"}}>
                <div style={{fontSize:13,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>✓ Registered User Found</div>
                <div style={{width:64,height:64,borderRadius:"50%",background:"linear-gradient(135deg,#1B4332,#52B788)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 12px"}}>
                  {lcFirstName[0]?.toUpperCase()}
                </div>
                <div style={{fontSize:22,fontWeight:700,color:"#e8f5ee",marginBottom:4}}>{lcFirstName} {lcLastName}</div>
                <div style={{fontSize:12,color:"#4a7a5e"}}>Smart Exit registered member</div>
              </div>
              <div style={{background:"rgba(239,68,68,0.07)",border:"1px solid rgba(239,68,68,0.15)",borderRadius:14,padding:"14px",marginBottom:20}}>
                <div style={{fontSize:13,color:"#fca5a5",lineHeight:1.75}}>
                  This person has a Smart Exit notification chain. To submit a life event report, you must provide your identity. False reports are a serious offense and are fully traceable.
                </div>
              </div>
              <button className="redbtn" onClick={()=>setLcStep(3)}
                style={{width:"100%",padding:"15px",background:"linear-gradient(135deg,#7f1d1d,#dc2626)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,marginBottom:10}}>
                Proceed to Report →
              </button>
              <button className="abtn" onClick={()=>setLcStep(1)}
                style={{width:"100%",padding:"12px",background:"transparent",borderRadius:12,color:"#3a5c47",fontSize:13,border:"1px solid rgba(82,183,136,0.1)"}}>
                Search Different Name
              </button>
            </div>
          )}

          {lcStep===3&&(
            <div style={{animation:"slideIn 0.35s ease"}}>
              <div style={{marginBottom:20}}>
                <div style={{fontSize:16,fontWeight:700,marginBottom:6}}>Your Identity</div>
                <div style={{fontSize:13,color:"#4a7a5e",lineHeight:1.7}}>Required to prevent false reports. Your information is logged and verifiable.</div>
              </div>
              {[
                {label:"Your Full Name",val:lcReporterName,set:setLcReporterName,ph:"Your full legal name..."},
                {label:"Your Phone Number",val:lcReporterPhone,set:setLcReporterPhone,ph:"Your mobile number (for verification)..."},
                {label:"Your ID Reference",val:lcReporterID,set:setLcReporterID,ph:"Passport, driver license, or national ID number..."},
              ].map(f=>(
                <div key={f.label} style={{marginBottom:14}}>
                  <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:7}}>{f.label}</div>
                  <input value={f.val} onChange={e=>f.set(e.target.value)} placeholder={f.ph}
                    style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.18)",borderRadius:12,padding:"13px 13px",color:"#e8f5ee",fontSize:14}}/>
                </div>
              ))}
              <button className="abtn" onClick={()=>setLcStep(4)} disabled={!lcReporterName||!lcReporterPhone}
                style={{width:"100%",padding:"15px",background:!lcReporterName||!lcReporterPhone?"rgba(82,183,136,0.1)":"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,opacity:!lcReporterName||!lcReporterPhone?0.5:1,marginTop:8}}>
                Continue →
              </button>
            </div>
          )}

          {lcStep===4&&(
            <div style={{animation:"slideIn 0.35s ease"}}>
              <div style={{marginBottom:20}}>
                <div style={{fontSize:16,fontWeight:700,marginBottom:6}}>Life Event Details</div>
                <div style={{fontSize:13,color:"#4a7a5e",lineHeight:1.7}}>What has happened to <strong style={{color:"#d4ede0"}}>{lcFirstName} {lcLastName}</strong>?</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:18}}>
                {[
                  {id:"deceased",label:"Deceased",desc:"The person has passed away",icon:"🕊"},
                  {id:"critical",label:"Critical Medical Emergency",desc:"Hospitalized, incapacitated, or in critical condition",icon:"🏥"},
                  {id:"serious",label:"Serious Injury",desc:"Seriously injured and unable to communicate",icon:"⚠"},
                  {id:"missing",label:"Missing & At Risk",desc:"Missing under circumstances suggesting harm",icon:"🔍"},
                ].map(e=>(
                  <div key={e.id} className="ihov" onClick={()=>setLcEventType(e.id)}
                    style={{display:"flex",alignItems:"center",gap:14,padding:"14px 14px",background:lcEventType===e.id?"rgba(239,68,68,0.12)":"rgba(10,22,14,0.7)",border:`1px solid ${lcEventType===e.id?"rgba(239,68,68,0.4)":"rgba(82,183,136,0.1)"}`,borderRadius:14}}>
                    <span style={{fontSize:24,flexShrink:0}}>{e.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:700,color:lcEventType===e.id?"#fca5a5":"#d4ede0"}}>{e.label}</div>
                      <div style={{fontSize:11,color:"#3a5c47"}}>{e.desc}</div>
                    </div>
                    <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${lcEventType===e.id?"#ef4444":"rgba(82,183,136,0.3)"}`,background:lcEventType===e.id?"#ef4444":"transparent",flexShrink:0}}/>
                  </div>
                ))}
              </div>
              <div style={{marginBottom:18}}>
                <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:7}}>Additional Details (optional)</div>
                <textarea value={lcEventDetail} onChange={e=>setLcEventDetail(e.target.value)}
                  placeholder="Location, circumstances, reference number (e.g. police report #)..."
                  style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.18)",borderRadius:12,padding:"13px",color:"#e8f5ee",fontSize:14,resize:"vertical",minHeight:72}}/>
              </div>
              <button className="abtn" onClick={()=>setLcStep(5)}
                style={{width:"100%",padding:"15px",background:"linear-gradient(135deg,#7f1d1d,#dc2626)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700}}>
                Review & Submit →
              </button>
            </div>
          )}

          {lcStep===5&&(
            <div style={{animation:"slideIn 0.35s ease"}}>
              <div style={{fontSize:16,fontWeight:700,marginBottom:18}}>Review Report</div>
              <div style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:16,padding:"16px",marginBottom:16}}>
                {[
                  {label:"Reported Person",val:`${lcFirstName} ${lcLastName}`},
                  {label:"Event Type",val:lcEventType.replace("_"," ").toUpperCase()},
                  {label:"Reported By",val:lcReporterName},
                  {label:"Reporter Phone",val:lcReporterPhone},
                  {label:"Details",val:lcEventDetail||"None provided"},
                ].map(row=>(
                  <div key={row.label} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid rgba(82,183,136,0.07)"}}>
                    <span style={{fontSize:12,color:"#3a5c47"}}>{row.label}</span>
                    <span style={{fontSize:12,fontWeight:700,color:"#d4ede0",maxWidth:"55%",textAlign:"right"}}>{row.val}</span>
                  </div>
                ))}
              </div>
              <div style={{background:"rgba(239,68,68,0.07)",border:"1px solid rgba(239,68,68,0.18)",borderRadius:14,padding:"14px",marginBottom:18}}>
                <div className="ihov" onClick={()=>setLcAgreed(!lcAgreed)} style={{display:"flex",alignItems:"flex-start",gap:12,cursor:"pointer"}}>
                  <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${lcAgreed?"#ef4444":"rgba(239,68,68,0.3)"}`,background:lcAgreed?"#ef4444":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>
                    {lcAgreed&&<span style={{color:"#fff",fontSize:12,fontWeight:700}}>✓</span>}
                  </div>
                  <div style={{fontSize:12,color:"#fca5a5",lineHeight:1.7}}>
                    I confirm this report is truthful and accurate. I understand that submitting a false report is a serious offense and my identity has been recorded. I accept full legal responsibility for this report.
                  </div>
                </div>
              </div>
              <button className="redbtn" onClick={lcSubmitReport} disabled={!lcAgreed}
                style={{width:"100%",padding:"16px",background:lcAgreed?"linear-gradient(135deg,#7f1d1d,#dc2626)":"rgba(239,68,68,0.1)",borderRadius:14,color:lcAgreed?"#fff":"#6b7280",fontSize:15,fontWeight:700,opacity:lcAgreed?1:0.6}}>
                🔴 Submit Life Check Report
              </button>
              <button className="abtn" onClick={()=>setLcStep(4)}
                style={{width:"100%",padding:"12px",background:"transparent",borderRadius:12,color:"#3a5c47",fontSize:13,border:"none",marginTop:8}}>
                ← Go Back
              </button>
            </div>
          )}

          {lcStep===6&&(
            <div style={{textAlign:"center",padding:"24px 0",animation:"fadeIn 0.5s ease"}}>
              <div style={{width:80,height:80,borderRadius:"50%",background:"rgba(239,68,68,0.12)",border:"2px solid rgba(239,68,68,0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,margin:"0 auto 20px"}}>🔔</div>
              <div style={{fontSize:22,fontWeight:700,marginBottom:10,color:"#fca5a5"}}>Report Submitted</div>
              <div style={{fontSize:13,color:"#4a7a5e",lineHeight:1.8,marginBottom:24}}>
                Your report for <strong style={{color:"#d4ede0"}}>{lcFirstName} {lcLastName}</strong> has been received.
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:24,textAlign:"left"}}>
                {[
                  {step:"1",text:"A wellness check ping has been sent to the registered user",color:"#52B788"},
                  {step:"2",text:"Their executor has received an 'Unverified Alert' notification",color:"#fbbf24"},
                  {step:"3",text:"If no response in 24 hours, the full notification chain fires",color:"#ef4444"},
                  {step:"4",text:"A second reporter will auto-confirm and accelerate the process",color:"#ef4444"},
                ].map(s=>(
                  <div key={s.step} style={{display:"flex",alignItems:"flex-start",gap:12,padding:"12px 14px",background:"rgba(10,22,14,0.7)",border:"1px solid rgba(82,183,136,0.09)",borderRadius:12}}>
                    <div style={{width:22,height:22,borderRadius:"50%",background:s.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#060d09",flexShrink:0}}>{s.step}</div>
                    <div style={{fontSize:13,color:"#b7d9c5",lineHeight:1.6}}>{s.text}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:11,color:"#2e4d38",marginBottom:20}}>Report ID: {`LC${Date.now().toString().slice(-8)}`}</div>
              <button className="abtn" onClick={()=>{lcReset();setScreen(S.LIFE_CHECK);}}
                style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:14,fontWeight:700}}>
                Return to Life Check
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── NOTIFICATION CHAIN SETUP ───────────────────────────────────────────────────
  if(screen===S.NOTIFY_SETUP){
    const addToChain=()=>{
      if(!newNotifyMbr.name)return;
      const member={...newNotifyMbr,id:Date.now(),priority:data.notifyChain.length+1};
      upd("notifyChain",[...data.notifyChain,member]);
      setNewNotifyMbr({name:"",relationship:"",phone:"",email:"",priority:1});
      note("Contact added to notification chain");
    };
    const removeFromChain=(id)=>{
      const updated=data.notifyChain.filter(m=>m.id!==id).map((m,i)=>({...m,priority:i+1}));
      upd("notifyChain",updated);note("Contact removed");
    };
    const relationships=["Spouse / Partner","Child","Parent","Sibling","Friend","Executor","Lawyer","Doctor","Other"];

    return(
      <div style={{minHeight:"100vh",background:"#060d09",fontFamily:"Georgia,serif",color:"#e8f5ee"}}>
        <style>{GS}</style>
        <div style={{padding:"20px 18px 0",display:"flex",alignItems:"center",gap:12}}>
          <button onClick={()=>setScreen(S.LIFE_CHECK)} style={{background:"transparent",border:"none",color:"#52B788",fontSize:22,cursor:"pointer",padding:0}}>←</button>
          <div>
            <div style={{fontSize:11,color:"#52B788",letterSpacing:3,textTransform:"uppercase"}}>Life Check</div>
            <div style={{fontSize:17,fontWeight:700}}>Notification Chain</div>
          </div>
        </div>

        <div style={{padding:"20px 18px 120px",animation:"fadeIn 0.4s ease"}}>
          <div style={{background:"rgba(45,106,79,0.1)",border:"1px solid rgba(82,183,136,0.15)",borderRadius:14,padding:"14px 16px",marginBottom:20}}>
            <div style={{fontSize:13,color:"#74C69D",lineHeight:1.75}}>
              These contacts are notified automatically when a confirmed life event is reported for you. They fire in priority order. Add your most trusted people first.
            </div>
          </div>

          {/* Current chain */}
          {data.notifyChain.length>0&&(
            <div style={{marginBottom:20}}>
              <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Your Chain · {data.notifyChain.length} contacts</div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {data.notifyChain.map((m,i)=>(
                  <div key={m.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.12)",borderRadius:14}}>
                    <div style={{width:28,height:28,borderRadius:"50%",background:`linear-gradient(135deg,${i===0?"#dc2626":i===1?"#f97316":"#2D6A4F"},${i===0?"#ef4444":i===1?"#fb923c":"#52B788"})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff",flexShrink:0}}>
                      {m.priority}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:700,color:"#d4ede0"}}>{m.name}</div>
                      <div style={{fontSize:11,color:"#3a5c47"}}>{m.relationship} {m.phone?`· 📞 ${m.phone}`:""} {m.email?`· ✉ ${m.email}`:""}</div>
                    </div>
                    <button onClick={()=>removeFromChain(m.id)} style={{background:"transparent",border:"none",color:"#2e4d38",fontSize:18,cursor:"pointer"}}>×</button>
                  </div>
                ))}
              </div>
              {/* Chain flow visualization */}
              <div style={{margin:"16px 0",padding:"14px",background:"rgba(10,22,14,0.7)",border:"1px solid rgba(82,183,136,0.08)",borderRadius:12}}>
                <div style={{fontSize:9,color:"#3a5c47",letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>Alert Flow</div>
                <div style={{display:"flex",alignItems:"center",gap:0,overflowX:"auto",paddingBottom:4}}>
                  <div style={{textAlign:"center",flexShrink:0,padding:"0 8px"}}>
                    <div style={{fontSize:18}}>🔔</div>
                    <div style={{fontSize:9,color:"#3a5c47",marginTop:2}}>Alert</div>
                  </div>
                  {data.notifyChain.slice(0,4).map((m,i)=>(
                    <div key={m.id} style={{display:"flex",alignItems:"center",flexShrink:0}}>
                      <div style={{width:20,height:1,background:"rgba(82,183,136,0.3)"}}/>
                      <div style={{textAlign:"center",padding:"0 4px"}}>
                        <div style={{width:28,height:28,borderRadius:"50%",background:"rgba(45,106,79,0.3)",border:"1px solid rgba(82,183,136,0.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#52B788",fontWeight:700}}>
                          {m.name.split(" ")[0].slice(0,3)}
                        </div>
                        <div style={{fontSize:8,color:"#2e4d38",marginTop:2}}>{(i+1)*2}min</div>
                      </div>
                    </div>
                  ))}
                  {data.notifyChain.length>4&&<div style={{fontSize:11,color:"#2e4d38",padding:"0 8px"}}>+{data.notifyChain.length-4} more</div>}
                </div>
              </div>
            </div>
          )}

          {/* Add new */}
          <div style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.12)",borderRadius:16,padding:"16px"}}>
            <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Add Contact to Chain</div>
            <input value={newNotifyMbr.name} onChange={e=>setNewNotifyMbr(m=>({...m,name:e.target.value}))} placeholder="Full name..."
              style={{width:"100%",background:"rgba(0,0,0,0.35)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"11px 12px",color:"#e8f5ee",fontSize:14,marginBottom:9}}/>
            <select value={newNotifyMbr.relationship} onChange={e=>setNewNotifyMbr(m=>({...m,relationship:e.target.value}))}
              style={{width:"100%",background:"rgba(0,0,0,0.5)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"11px 12px",color:"#e8f5ee",fontSize:14,marginBottom:9}}>
              <option value="">Relationship...</option>
              {relationships.map(r=><option key={r} value={r}>{r}</option>)}
            </select>
            <input value={newNotifyMbr.phone} onChange={e=>setNewNotifyMbr(m=>({...m,phone:e.target.value}))} placeholder="Phone number..."
              style={{width:"100%",background:"rgba(0,0,0,0.35)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"11px 12px",color:"#e8f5ee",fontSize:14,marginBottom:9}}/>
            <input value={newNotifyMbr.email} onChange={e=>setNewNotifyMbr(m=>({...m,email:e.target.value}))} placeholder="Email address..."
              style={{width:"100%",background:"rgba(0,0,0,0.35)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"11px 12px",color:"#e8f5ee",fontSize:14,marginBottom:9}}/>
            <button className="abtn" onClick={addToChain} disabled={!newNotifyMbr.name}
              style={{width:"100%",padding:"12px",background:!newNotifyMbr.name?"rgba(82,183,136,0.08)":"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:10,color:"#fff",fontSize:14,fontWeight:700,opacity:!newNotifyMbr.name?0.5:1}}>
              + Add to Chain
            </button>
          </div>

          {/* Wellness settings */}
          <div style={{marginTop:18,background:"rgba(10,22,14,0.7)",border:"1px solid rgba(82,183,136,0.1)",borderRadius:16,padding:"16px"}}>
            <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>Wellness Check Settings</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"#d4ede0"}}>Life Check Enabled</div>
                <div style={{fontSize:11,color:"#3a5c47"}}>You appear in the registry</div>
              </div>
              <div className="ihov" onClick={()=>upd("lifeCheckEnabled",!data.lifeCheckEnabled)}
                style={{width:44,height:24,borderRadius:12,background:data.lifeCheckEnabled?"#52B788":"rgba(82,183,136,0.2)",position:"relative",transition:"background 0.3s",cursor:"pointer"}}>
                <div style={{width:18,height:18,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:data.lifeCheckEnabled?22:3,transition:"left 0.3s"}}/>
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"#d4ede0"}}>Wellness Response Window</div>
                <div style={{fontSize:11,color:"#3a5c47"}}>How long before chain fires</div>
              </div>
              <div style={{display:"flex",gap:6}}>
                {[12,24,48].map(h=>(
                  <button key={h} className="tbtn" onClick={()=>upd("wellnessCheckHours",h)}
                    style={{padding:"5px 10px",borderRadius:8,background:data.wellnessCheckHours===h?"#52B788":"rgba(82,183,136,0.1)",color:data.wellnessCheckHours===h?"#061008":"#4a7a5e",fontSize:12,fontWeight:700}}>
                    {h}h
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button className="abtn" onClick={()=>{note("Notification chain saved");setScreen(S.LIFE_CHECK);}}
            style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,marginTop:18}}>
            Save Notification Chain ✓
          </button>
        </div>
        {notif&&<div style={{position:"fixed",top:70,left:18,right:18,background:"linear-gradient(90deg,#1B4332,#2D6A4F)",color:"#74C69D",padding:"12px 16px",fontSize:13,fontWeight:700,textAlign:"center",animation:"fadeIn 0.25s ease",borderRadius:12,zIndex:300}}>✓ {notif}</div>}
      </div>
    );
  }

  // ── ALERT STATUS ──────────────────────────────────────────────────────────────
  if(screen===S.ALERT_STATUS){
    return(
      <div style={{minHeight:"100vh",background:"#060d09",fontFamily:"Georgia,serif",color:"#e8f5ee"}}>
        <style>{GS}</style>
        <div style={{padding:"20px 18px 0",display:"flex",alignItems:"center",gap:12}}>
          <button onClick={()=>setScreen(S.LIFE_CHECK)} style={{background:"transparent",border:"none",color:"#52B788",fontSize:22,cursor:"pointer",padding:0}}>←</button>
          <div style={{fontSize:11,color:"#ef4444",letterSpacing:3,textTransform:"uppercase"}}>Alert Status</div>
        </div>
        <div style={{padding:"24px 18px",animation:"fadeIn 0.4s ease"}}>
          <div style={{textAlign:"center",marginBottom:28}}>
            <div style={{width:80,height:80,borderRadius:"50%",background:"rgba(239,68,68,0.12)",border:"2px solid rgba(239,68,68,0.4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,margin:"0 auto 16px",animation:"alertPulse 2s infinite"}}>⚠</div>
            <div style={{fontSize:22,fontWeight:700,color:"#ef4444",marginBottom:6}}>Unverified Alert Active</div>
            <div style={{fontSize:13,color:"#6b7280"}}>A life event was reported for your account</div>
          </div>
          {data.alertReports.slice(-1).map(r=>(
            <div key={r.id} style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:16,padding:"16px",marginBottom:16}}>
              {[
                {l:"Event Type",v:r.eventType?.replace("_"," ").toUpperCase()},
                {l:"Reported By",v:r.reporterName},
                {l:"Reporter Phone",v:r.reporterPhone},
                {l:"Time Reported",v:new Date(r.timestamp).toLocaleString()},
                {l:"Status",v:"Pending — Awaiting wellness response"},
              ].map(row=>(
                <div key={row.l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid rgba(82,183,136,0.07)"}}>
                  <span style={{fontSize:12,color:"#3a5c47"}}>{row.l}</span>
                  <span style={{fontSize:12,fontWeight:700,color:"#d4ede0",maxWidth:"55%",textAlign:"right"}}>{row.v}</span>
                </div>
              ))}
            </div>
          ))}
          <div style={{background:"rgba(45,106,79,0.08)",border:"1px solid rgba(82,183,136,0.15)",borderRadius:14,padding:"14px",marginBottom:20}}>
            <div style={{fontSize:12,color:"#4a7a5e",lineHeight:1.8}}>
              Your notification chain is on standby. If you do not confirm you are safe within <strong style={{color:"#74C69D"}}>{data.wellnessCheckHours} hours</strong>, your contacts will be alerted automatically.
            </div>
          </div>
          <button className="abtn" onClick={()=>{upd("wellnessStatus","active");note("You are confirmed safe — alert cancelled ✓");setScreen(S.LIFE_CHECK);}}
            style={{width:"100%",padding:"16px",background:"linear-gradient(135deg,#16a34a,#52B788)",borderRadius:14,color:"#fff",fontSize:16,fontWeight:700,boxShadow:"0 4px 24px rgba(82,183,136,0.25)",marginBottom:10}}>
            ✓ I Am Safe — Cancel This Alert
          </button>
          <button className="abtn" onClick={()=>{upd("wellnessStatus","alert_confirmed");note("Alert confirmed and chain fired");setScreen(S.LIFE_CHECK);}}
            style={{width:"100%",padding:"13px",background:"transparent",borderRadius:14,color:"#ef4444",fontSize:13,border:"1px solid rgba(239,68,68,0.25)"}}>
            This alert is correct — Fire notification chain
          </button>
        </div>
      </div>
    );
  }

  // ── LAYOUT WRAPPER ────────────────────────────────────────────────────────────
  const hasAlert=data.wellnessStatus==="alert_pending"||data.wellnessStatus==="alert_confirmed";
  const navItems=[
    {id:S.DASHBOARD,icon:"⬡",label:"Home"},
    {id:S.CHECKLIST,icon:"✓",label:"Plan"},
    {id:S.VAULT,icon:"🔒",label:"Vault"},
    {id:S.LEGACY,icon:"♡",label:"Legacy"},
    {id:S.AI_GUIDE,icon:"✦",label:"Guide"},
    {id:S.LIFE_CHECK,icon:"🔴",label:"LifeCheck",alert:hasAlert},
    {id:S.SHARE,icon:"↗",label:"Share"},
    {id:S.PROFILE,icon:"◎",label:"Me"},
  ];

  const Lay=({children,title,subtitle,noPad})=>(
    <div style={{minHeight:"100vh",background:"#060d09",fontFamily:"Georgia,serif",color:"#e8f5ee",display:"flex",flexDirection:"column"}}>
      <style>{GS}</style>
      <div style={{padding:"16px 18px 12px",borderBottom:"1px solid rgba(82,183,136,0.09)",display:"flex",alignItems:"center",justifyContent:"space-between",background:"rgba(6,13,9,0.97)",backdropFilter:"blur(16px)",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#163d22,#52B788)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>🍃</div>
          <div>
            <div style={{fontSize:9,fontWeight:700,letterSpacing:3,color:"#52B788",textTransform:"uppercase"}}>Smart Exit</div>
            {title&&<div style={{fontSize:17,fontWeight:700,color:"#e8f5ee",lineHeight:1.1}}>{title}</div>}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {hasAlert&&<div style={{fontSize:9,padding:"3px 10px",background:"rgba(239,68,68,0.15)",borderRadius:10,color:"#ef4444",border:"1px solid rgba(239,68,68,0.3)",animation:"pulse 1.5s infinite"}}>⚠ ALERT</div>}
          {subtitle&&<div style={{fontSize:11,color:"#3a5c47"}}>{subtitle}</div>}
          {data.plan&&data.plan!=="trial"&&<div style={{fontSize:9,padding:"2px 8px",background:"rgba(82,183,136,0.12)",borderRadius:10,color:"#52B788",border:"1px solid rgba(82,183,136,0.18)"}}>{PLANS.find(p=>p.id===data.plan)?.name}</div>}
        </div>
      </div>
      {notif&&<div style={{background:"linear-gradient(90deg,#1B4332,#2D6A4F)",color:"#74C69D",padding:"10px 18px",fontSize:13,fontWeight:700,textAlign:"center",animation:"fadeIn 0.25s ease"}}>✓ {notif}</div>}
      <div style={{flex:1,overflowY:"auto",padding:noPad?0:"20px 16px 110px",animation:"fadeIn 0.35s ease"}}>{children}</div>
      <div style={{position:"fixed",bottom:0,left:0,right:0,background:"rgba(4,9,6,0.98)",backdropFilter:"blur(20px)",borderTop:"1px solid rgba(82,183,136,0.1)",padding:"8px 2px 14px",display:"flex",justifyContent:"space-around",zIndex:200}}>
        {navItems.map(n=>(
          <button key={n.id} className="nhov" onClick={()=>setScreen(n.id)}
            style={{background:screen===n.id?"rgba(82,183,136,0.14)":"transparent",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"6px 6px",color:screen===n.id?(n.alert?"#ef4444":"#52B788"):(n.alert?"#ef4444":"#2e4d38"),position:"relative"}}>
            {n.alert&&<div style={{position:"absolute",top:2,right:4,width:7,height:7,borderRadius:"50%",background:"#ef4444",animation:"pulseBig 1.5s infinite"}}/>}
            <span style={{fontSize:16,lineHeight:1}}>{n.icon}</span>
            <span style={{fontSize:8,letterSpacing:0.5,textTransform:"uppercase",fontFamily:"Georgia,serif",whiteSpace:"nowrap"}}>{n.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // ── DASHBOARD ─────────────────────────────────────────────────────────────────
  if(screen===S.DASHBOARD){
    const cards=[
      {sc:S.CHECKLIST,icon:"✓",label:"Life Checklist",val:`${pct}% done`},
      {sc:S.VAULT,icon:"🔒",label:"Document Vault",val:`${data.vault.length} docs`},
      {sc:S.AI_GUIDE,icon:"✦",label:"AI Guide",val:"Ask anything",badge:"AI"},
      {sc:S.LEGACY,icon:"♡",label:"Legacy",val:"Stories & wishes"},
      {sc:S.LIFE_CHECK,icon:"🔴",label:"Life Check",val:`${data.notifyChain.length} in chain`,alert:hasAlert},
      {sc:S.SHARE,icon:"↗",label:"Share & Export",val:"Send to executor"},
    ];
    const urgent=data.checklist.filter(i=>!i.done&&["Legal","Financial"].includes(i.category)).slice(0,3);
    return(
      <Lay title="Dashboard" subtitle={data.profile.name?data.profile.name.split(" ")[0]:""}>
        {hasAlert&&(
          <div className="ihov" onClick={()=>setScreen(S.LIFE_CHECK)} style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.35)",borderRadius:16,padding:"14px 16px",marginBottom:18,cursor:"pointer",animation:"alertPulse 2s infinite"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"#ef4444",marginBottom:3}}>⚠ Unverified Life Check Alert</div>
                <div style={{fontSize:11,color:"#6b7280"}}>A life event has been reported for your account. Tap to respond.</div>
              </div>
              <span style={{color:"#ef4444",fontSize:18}}>→</span>
            </div>
          </div>
        )}
        <div style={{textAlign:"center",padding:"12px 0 24px"}}>
          <div style={{position:"relative",display:"inline-block",width:130,height:130}}>
            <svg width="130" height="130" style={{transform:"rotate(-90deg)"}}>
              <circle cx="65" cy="65" r="56" fill="none" stroke="rgba(82,183,136,0.09)" strokeWidth="8"/>
              <circle cx="65" cy="65" r="56" fill="none" stroke="url(#g1)" strokeWidth="8"
                strokeDasharray={`${2*Math.PI*56}`} strokeDashoffset={`${2*Math.PI*56*(1-pct/100)}`}
                strokeLinecap="round" style={{transition:"stroke-dashoffset 1.2s ease"}}/>
              <defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1B4332"/><stop offset="100%" stopColor="#74C69D"/>
              </linearGradient></defs>
            </svg>
            <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",textAlign:"center"}}>
              <div style={{fontSize:30,fontWeight:700,background:"linear-gradient(135deg,#52B788,#74C69D)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{pct}%</div>
              <div style={{fontSize:9,color:"#3a5c47",textTransform:"uppercase",letterSpacing:1}}>Life Ready</div>
            </div>
          </div>
          <div style={{fontSize:12,color:"#3a5c47",marginTop:10}}>{done} of {data.checklist.length} steps complete</div>
          {(!data.plan||data.plan==="trial")&&(
            <button className="abtn" onClick={()=>setScreen(S.PAYWALL)}
              style={{marginTop:14,padding:"9px 22px",background:"linear-gradient(135deg,#1B4332,#52B788)",borderRadius:24,color:"#fff",fontSize:11,fontWeight:700,boxShadow:"0 4px 18px rgba(82,183,136,0.22)"}}>
              Upgrade to unlock all features ✦
            </button>
          )}
        </div>
        {urgent.length>0&&(
          <div style={{background:"rgba(45,106,79,0.11)",border:"1px solid rgba(82,183,136,0.18)",borderRadius:14,padding:"13px 15px",marginBottom:18}}>
            <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:9}}>Needs Attention</div>
            {urgent.map(i=>(
              <div key={i.id} className="ihov" onClick={()=>setScreen(S.CHECKLIST)} style={{display:"flex",alignItems:"center",gap:9,padding:"6px 4px"}}>
                <div style={{width:5,height:5,borderRadius:"50%",background:"#52B788",flexShrink:0}}/>
                <span style={{fontSize:13,color:"#b7d9c5"}}>{i.label}</span>
              </div>
            ))}
          </div>
        )}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          {cards.map(c=>(
            <div key={c.sc} className="chov" onClick={()=>setScreen(c.sc)}
              style={{background:c.alert?"rgba(239,68,68,0.07)":"rgba(10,22,14,0.9)",border:`1px solid ${c.alert?"rgba(239,68,68,0.25)":"rgba(82,183,136,0.1)"}`,borderRadius:18,padding:"18px 14px",cursor:"pointer",boxShadow:"0 4px 18px rgba(0,0,0,0.3)",position:"relative"}}>
              {c.badge&&<div style={{position:"absolute",top:10,right:10,fontSize:8,padding:"2px 6px",background:"rgba(82,183,136,0.18)",borderRadius:8,color:"#52B788",border:"1px solid rgba(82,183,136,0.25)"}}>{c.badge}</div>}
              {c.alert&&<div style={{position:"absolute",top:10,right:10,width:8,height:8,borderRadius:"50%",background:"#ef4444",animation:"pulseBig 1.5s infinite"}}/>}
              <div style={{fontSize:22,marginBottom:8}}>{c.icon}</div>
              <div style={{fontSize:13,fontWeight:700,color:c.alert?"#fca5a5":"#d4ede0",marginBottom:3}}>{c.label}</div>
              <div style={{fontSize:11,color:c.alert?"rgba(239,68,68,0.6)":"#3a5c47"}}>{c.val}</div>
            </div>
          ))}
        </div>
        <div style={{marginTop:20,padding:"15px 16px",background:"rgba(45,106,79,0.07)",border:"1px solid rgba(82,183,136,0.08)",borderRadius:14}}>
          <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>Daily Reflection</div>
          <div style={{fontSize:13,color:"#4a7a5e",lineHeight:1.75,fontStyle:"italic"}}>"The best time to plan was yesterday. The second best time is today."</div>
        </div>
      </Lay>
    );
  }

  // ── PAYWALL ───────────────────────────────────────────────────────────────────
  if(screen===S.PAYWALL) return(
    <div style={{minHeight:"100vh",background:"#060d09",fontFamily:"Georgia,serif",color:"#e8f5ee"}}>
      <style>{GS}</style>
      <div style={{padding:"22px 18px 0",display:"flex",alignItems:"center",gap:12}}>
        <button onClick={()=>setScreen(data.plan?S.DASHBOARD:S.SPLASH)} style={{background:"transparent",border:"none",color:"#52B788",fontSize:22,cursor:"pointer",padding:0}}>←</button>
        <div style={{fontSize:11,color:"#52B788",letterSpacing:3,textTransform:"uppercase"}}>Choose Your Plan</div>
      </div>
      <div style={{padding:"24px 18px 120px",animation:"fadeIn 0.4s ease"}}>
        <div style={{textAlign:"center",marginBottom:34}}>
          <div style={{fontSize:28,fontWeight:700,marginBottom:10,lineHeight:1.3}}>Plan for the people<br/>who matter most</div>
          <div style={{fontSize:14,color:"#4a7a5e",lineHeight:1.8}}>Includes Life Check — the world's first<br/>verified death notification network.</div>
        </div>
        {PLANS.map(plan=>(
          <div key={plan.id} className="pcrd"
            style={{background:data.plan===plan.id?"linear-gradient(135deg,rgba(45,106,79,0.55),rgba(18,40,26,0.9))":"rgba(12,24,16,0.9)",border:`1px solid ${data.plan===plan.id?plan.color:"rgba(82,183,136,0.14)"}`,borderRadius:22,padding:"22px 18px",marginBottom:14,position:"relative"}}>
            {plan.tag&&<div style={{position:"absolute",top:-11,right:18,background:plan.color,color:"#061008",fontSize:10,fontWeight:700,padding:"3px 13px",borderRadius:20,letterSpacing:1}}>{plan.tag}</div>}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
              <div>
                <div style={{fontSize:21,fontWeight:700,color:"#e8f5ee"}}>{plan.name}</div>
                <div style={{fontSize:10,color:"#3a5c47",letterSpacing:1,textTransform:"uppercase",marginTop:2}}>Smart Exit {plan.name}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <span style={{fontSize:30,fontWeight:700,color:plan.color}}>{plan.price}</span>
                <span style={{fontSize:12,color:"#3a5c47"}}>{plan.period}</span>
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:18}}>
              {plan.features.map(f=>(
                <div key={f} style={{display:"flex",alignItems:"center",gap:9}}>
                  <span style={{color:plan.color,fontSize:13,flexShrink:0}}>✓</span>
                  <span style={{fontSize:13,color:"#b7d9c5"}}>{f}</span>
                </div>
              ))}
            </div>
            <button className="abtn" onClick={()=>{upd("plan",plan.id);note(`${plan.name} plan activated!`);setTimeout(()=>setScreen(S.DASHBOARD),500);}}
              style={{width:"100%",padding:"13px",background:data.plan===plan.id?"rgba(82,183,136,0.18)":`linear-gradient(135deg,#1B4332,${plan.color})`,borderRadius:12,color:data.plan===plan.id?plan.color:"#fff",fontSize:14,fontWeight:700,border:data.plan===plan.id?`1px solid ${plan.color}`:"none"}}>
              {data.plan===plan.id?"✓ Your Current Plan":`Start ${plan.name} →`}
            </button>
          </div>
        ))}
        <div style={{textAlign:"center",marginTop:10}}>
          <button onClick={()=>{upd("plan","trial");setScreen(S.DASHBOARD);}} style={{background:"transparent",border:"none",color:"#3a5c47",fontSize:13,cursor:"pointer",fontFamily:"Georgia,serif",textDecoration:"underline"}}>Continue with free trial →</button>
        </div>
        <div style={{display:"flex",justifyContent:"center",gap:24,marginTop:28}}>
          {["🔒 Encrypted","✓ Cancel anytime","★ 4.9 stars"].map(b=><div key={b} style={{fontSize:11,color:"#3a5c47"}}>{b}</div>)}
        </div>
      </div>
    </div>
  );

  // ── CHECKLIST ─────────────────────────────────────────────────────────────────
  if(screen===S.CHECKLIST){
    const cats=[...new Set(data.checklist.map(i=>i.category))];
    const tog=(id)=>upd("checklist",data.checklist.map(i=>i.id===id?{...i,done:!i.done}:i));
    return(
      <Lay title="Life Checklist" subtitle={`${pct}% complete`}>
        <div style={{height:4,background:"rgba(82,183,136,0.09)",borderRadius:2,marginBottom:22,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${pct}%`,background:"linear-gradient(90deg,#1B4332,#74C69D)",borderRadius:2,transition:"width 0.9s ease"}}/>
        </div>
        {cats.map(cat=>{
          const items=data.checklist.filter(i=>i.category===cat);
          const cdone=items.filter(i=>i.done).length;
          return(
            <div key={cat} style={{marginBottom:22}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:7,height:7,borderRadius:"50%",background:catColors[cat]}}/>
                  <div style={{fontSize:9,fontWeight:700,letterSpacing:2.5,textTransform:"uppercase",color:catColors[cat]}}>{cat}</div>
                </div>
                <div style={{fontSize:10,color:"#3a5c47"}}>{cdone}/{items.length}</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {items.map(item=>(
                  <div key={item.id} className="ihov" onClick={()=>tog(item.id)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 11px"}}>
                    <div style={{width:22,height:22,borderRadius:7,border:`2px solid ${item.done?catColors[cat]:"rgba(82,183,136,0.18)"}`,background:item.done?catColors[cat]:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all 0.2s"}}>
                      {item.done&&<span style={{color:"#060d09",fontSize:12,fontWeight:700}}>✓</span>}
                    </div>
                    <span style={{fontSize:14,color:item.done?"#3a5c47":"#d4ede0",textDecoration:item.done?"line-through":"none",transition:"all 0.2s"}}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </Lay>
    );
  }

  // ── VAULT ─────────────────────────────────────────────────────────────────────
  if(screen===S.VAULT){
    const types=["Will","Power of Attorney","Medical Directive","Insurance","Financial","Property","Other"];
    const tabs=["all",...types.slice(0,4)];
    const filtered=vTab==="all"?data.vault:data.vault.filter(d=>d.type===vTab);
    const addDoc=()=>{if(!newDoc.name)return;upd("vault",[...data.vault,{...newDoc,id:Date.now(),date:new Date().toLocaleDateString()}]);setNewDoc({name:"",type:"Will",notes:""});note("Document secured");};
    const remDoc=(id)=>{upd("vault",data.vault.filter(d=>d.id!==id));note("Removed");};
    return(
      <Lay title="Document Vault" subtitle={`${data.vault.length} secured`}>
        <div style={{display:"flex",gap:6,overflowX:"auto",marginBottom:16,paddingBottom:4}}>
          {tabs.map(t=>(
            <button key={t} className="tbtn" onClick={()=>setVTab(t)}
              style={{padding:"7px 13px",borderRadius:20,background:vTab===t?"#52B788":"rgba(82,183,136,0.09)",color:vTab===t?"#061008":"#4a7a5e",fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>
              {t==="all"?"All":t}
            </button>
          ))}
        </div>
        <div style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.1)",borderRadius:16,padding:15,marginBottom:16}}>
          <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:11}}>Add Document</div>
          <input value={newDoc.name} onChange={e=>setNewDoc(d=>({...d,name:e.target.value}))} placeholder="Document name..." style={{width:"100%",background:"rgba(0,0,0,0.35)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"10px 12px",color:"#e8f5ee",fontSize:14,marginBottom:8}}/>
          <select value={newDoc.type} onChange={e=>setNewDoc(d=>({...d,type:e.target.value}))} style={{width:"100%",background:"rgba(0,0,0,0.5)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"10px 12px",color:"#e8f5ee",fontSize:14,marginBottom:8}}>
            {types.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
          <textarea value={newDoc.notes} onChange={e=>setNewDoc(d=>({...d,notes:e.target.value}))} placeholder="Notes or physical location..." style={{width:"100%",background:"rgba(0,0,0,0.35)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:10,padding:"10px 12px",color:"#e8f5ee",fontSize:13,marginBottom:8,resize:"vertical",minHeight:52}}/>
          <button className="abtn" onClick={addDoc} style={{width:"100%",padding:"12px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:10,color:"#fff",fontSize:14,fontWeight:700}}>+ Secure Document</button>
        </div>
        {filtered.length===0?<div style={{textAlign:"center",padding:"36px 0",color:"#2e4d38",fontSize:14}}>No documents yet.</div>:(
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {filtered.map(doc=>(
              <div key={doc.id} className="chov" style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.1)",borderRadius:14,padding:"13px 14px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:15,fontWeight:700,color:"#d4ede0",marginBottom:5}}>{doc.name}</div>
                    <div style={{display:"flex",gap:8}}><span style={{fontSize:9,padding:"3px 8px",background:"rgba(82,183,136,0.1)",borderRadius:10,color:"#52B788"}}>{doc.type}</span><span style={{fontSize:10,color:"#2e4d38"}}>{doc.date}</span></div>
                    {doc.notes&&<div style={{fontSize:12,color:"#3a5c47",marginTop:5}}>{doc.notes}</div>}
                  </div>
                  <button onClick={()=>remDoc(doc.id)} style={{background:"transparent",border:"none",color:"#2e4d38",fontSize:18,cursor:"pointer",padding:"0 4px"}}>×</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Lay>
    );
  }

  // ── LEGACY ────────────────────────────────────────────────────────────────────
  if(screen===S.LEGACY){
    const fields=[
      {key:"messages",label:"Personal Messages to Loved Ones",ph:"Write messages for the people who matter most...",rows:5},
      {key:"stories",label:"Life Stories & Memories",ph:"Share your most cherished memories...",rows:4},
      {key:"recipes",label:"Family Recipes & Traditions",ph:"Recipes and traditions to pass forward...",rows:4},
      {key:"video",label:"Legacy Video Link",ph:"Paste a YouTube unlisted or Google Drive link...",rows:2},
    ];
    return(
      <Lay title="Your Legacy" subtitle="Your story, your way">
        <div style={{padding:"4px 0 18px",fontSize:13,color:"#3a5c47",lineHeight:1.8}}>Legacy transforms planning from paperwork into something human.</div>
        {fields.map(f=>(
          <div key={f.key} style={{marginBottom:18}}>
            <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>{f.label}</div>
            <textarea value={data.legacy[f.key]} onChange={e=>upd("legacy",{...data.legacy,[f.key]:e.target.value})} placeholder={f.ph} rows={f.rows}
              style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:12,padding:"13px 13px",color:"#e8f5ee",fontSize:14,resize:"vertical",lineHeight:1.7}}/>
          </div>
        ))}
        <button className="abtn" onClick={()=>note("Legacy saved ♡")} style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700}}>Save My Legacy ♡</button>
      </Lay>
    );
  }

  // ── AI GUIDE ──────────────────────────────────────────────────────────────────
  if(screen===S.AI_GUIDE){
    const locked=!data.plan||data.plan==="trial"||data.plan==="essential";
    return(
      <Lay title="AI Planning Guide" subtitle="Ask me anything" noPad>
        {locked?(
          <div style={{padding:"48px 20px",textAlign:"center"}}>
            <div style={{fontSize:52,marginBottom:22}}>✦</div>
            <div style={{fontSize:21,fontWeight:700,marginBottom:12}}>AI Guide is a Complete feature</div>
            <div style={{fontSize:14,color:"#4a7a5e",lineHeight:1.8,marginBottom:30}}>Get personalized planning guidance from an AI expert.</div>
            <button className="abtn" onClick={()=>setScreen(S.PAYWALL)} style={{padding:"14px 34px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:26,color:"#fff",fontSize:15,fontWeight:700}}>Upgrade to Complete →</button>
            <div style={{marginTop:18}}><button onClick={()=>upd("plan","complete")} style={{background:"transparent",border:"none",color:"#3a5c47",fontSize:12,cursor:"pointer",fontFamily:"Georgia,serif",textDecoration:"underline"}}>Try AI Guide now (demo)</button></div>
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",height:"calc(100vh - 128px)"}}>
            {data.aiChat.length===0&&(
              <div style={{padding:"18px 14px"}}>
                <div style={{fontSize:12,color:"#3a5c47",marginBottom:14,textAlign:"center"}}>Your personal planning guide.</div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {AI_STARTERS.map(q=>(
                    <button key={q} className="tbtn" onClick={()=>sendAi(q)} style={{padding:"12px 14px",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:12,color:"#b7d9c5",fontSize:13,textAlign:"left"}}>{q}</button>
                  ))}
                </div>
              </div>
            )}
            <div style={{flex:1,overflowY:"auto",padding:"12px 14px",display:"flex",flexDirection:"column",gap:12}}>
              {data.aiChat.map((msg,i)=>(
                <div key={i} className="amsg" style={{display:"flex",justifyContent:msg.role==="user"?"flex-end":"flex-start"}}>
                  {msg.role==="assistant"&&<div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#163d22,#52B788)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,flexShrink:0,marginRight:8,marginTop:2}}>✦</div>}
                  <div style={{maxWidth:"80%",padding:"12px 14px",borderRadius:msg.role==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px",background:msg.role==="user"?"linear-gradient(135deg,#2D6A4F,#3d8b68)":"rgba(10,22,14,0.95)",border:msg.role==="assistant"?"1px solid rgba(82,183,136,0.13)":"none",fontSize:13,lineHeight:1.7,color:msg.role==="user"?"#e8f5ee":"#c8e6d5",whiteSpace:"pre-wrap"}}>{msg.content}</div>
                </div>
              ))}
              {aiLoad&&(
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#163d22,#52B788)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>✦</div>
                  <div style={{padding:"12px 16px",background:"rgba(10,22,14,0.95)",border:"1px solid rgba(82,183,136,0.13)",borderRadius:"18px 18px 18px 4px",display:"flex",gap:5}}>
                    {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:"#52B788",animation:`dot 1.2s ${i*0.2}s infinite`}}/>)}
                  </div>
                </div>
              )}
              <div ref={chatRef}/>
            </div>
            <div style={{padding:"10px 12px 14px",borderTop:"1px solid rgba(82,183,136,0.09)",background:"rgba(4,9,6,0.97)",display:"flex",gap:9}}>
              <input value={aiIn} onChange={e=>setAiIn(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&sendAi()} placeholder="Ask about planning, wills, legacy..."
                style={{flex:1,background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.18)",borderRadius:12,padding:"12px 13px",color:"#e8f5ee",fontSize:14}}/>
              <button className="abtn" onClick={()=>sendAi()} style={{padding:"0 17px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:12,color:"#fff",fontSize:20,fontWeight:700}}>→</button>
            </div>
          </div>
        )}
      </Lay>
    );
  }

  // ── SHARE ─────────────────────────────────────────────────────────────────────
  if(screen===S.SHARE){
    const locked=!data.plan||data.plan==="trial";
    return(
      <Lay title="Share & Export" subtitle="Your executor packet">
        {locked?(
          <div style={{textAlign:"center",padding:"44px 16px"}}>
            <div style={{fontSize:52,marginBottom:18}}>↗</div>
            <div style={{fontSize:21,fontWeight:700,marginBottom:12}}>Sharing requires a paid plan</div>
            <button className="abtn" onClick={()=>setScreen(S.PAYWALL)} style={{padding:"14px 34px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:26,color:"#fff",fontSize:15,fontWeight:700}}>View Plans →</button>
          </div>
        ):(
          <>
            <div style={{display:"flex",gap:7,marginBottom:20}}>
              {["summary","full report","executor"].map(m=>(
                <button key={m} className="tbtn" onClick={()=>setSMode(m)} style={{padding:"8px 15px",borderRadius:20,background:sMode===m?"#52B788":"rgba(82,183,136,0.1)",color:sMode===m?"#061008":"#4a7a5e",fontSize:11,fontWeight:700,textTransform:"capitalize"}}>{m}</button>
              ))}
            </div>
            {sMode==="summary"&&(
              <div>
                <div style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.11)",borderRadius:18,padding:"18px",marginBottom:14}}>
                  {[{label:"Checklist",val:`${pct}% (${done}/${data.checklist.length})`},{label:"Documents",val:`${data.vault.length}`},{label:"Notify Chain",val:`${data.notifyChain.length} contacts`},{label:"Executor",val:data.profile.executor||"Not set"}].map(row=>(
                    <div key={row.label} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(82,183,136,0.07)"}}>
                      <span style={{fontSize:13,color:"#4a7a5e"}}>{row.label}</span>
                      <span style={{fontSize:13,fontWeight:700,color:"#52B788"}}>{row.val}</span>
                    </div>
                  ))}
                </div>
                <button className="abtn" onClick={copyExp} style={{width:"100%",padding:"14px",background:copied?"rgba(82,183,136,0.15)":"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:copied?"#52B788":"#fff",fontSize:14,fontWeight:700,border:copied?"1px solid #52B788":"none"}}>
                  {copied?"✓ Copied!":"Copy Full Report"}
                </button>
              </div>
            )}
            {sMode==="full report"&&(
              <div>
                <div style={{background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.1)",borderRadius:14,padding:"14px",marginBottom:14,maxHeight:340,overflowY:"auto"}}>
                  <pre style={{fontSize:11,color:"#4a7a5e",whiteSpace:"pre-wrap",lineHeight:1.75,fontFamily:"monospace",margin:0}}>{genExport()}</pre>
                </div>
                <button className="abtn" onClick={copyExp} style={{width:"100%",padding:"14px",background:copied?"rgba(82,183,136,0.15)":"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:copied?"#52B788":"#fff",fontSize:14,fontWeight:700,border:copied?"1px solid #52B788":"none"}}>
                  {copied?"✓ Copied!":"Copy to Clipboard"}
                </button>
              </div>
            )}
            {sMode==="executor"&&(
              <div>
                <div style={{background:"rgba(45,106,79,0.1)",border:"1px solid rgba(82,183,136,0.18)",borderRadius:16,padding:"18px",marginBottom:16}}>
                  <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>Your Executor</div>
                  {data.profile.executor?<><div style={{fontSize:17,fontWeight:700,color:"#e8f5ee",marginBottom:4}}>{data.profile.executor}</div><div style={{fontSize:13,color:"#4a7a5e"}}>{data.profile.executorEmail||"No email"}</div></>:<div style={{fontSize:13,color:"#3a5c47"}}>No executor set. Add one in Profile.</div>}
                </div>
                <button className="abtn" onClick={()=>note("Executor invitation sent (demo)")} style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:14,fontWeight:700}}>Send Executor Invitation</button>
              </div>
            )}
          </>
        )}
      </Lay>
    );
  }

  // ── EMERGENCY ─────────────────────────────────────────────────────────────────
  if(screen===S.EMERGENCY){
    const fields=[{k:"bloodType",l:"Blood Type",p:"e.g. O+, A-"},{k:"allergies",l:"Allergies",p:"Medications, foods..."},{k:"conditions",l:"Medical Conditions",p:"Chronic conditions..."},{k:"emergencyContact",l:"Emergency Contact",p:"Full name..."},{k:"emergencyPhone",l:"Emergency Phone",p:"Phone number..."},{k:"notes",l:"Notes for First Responders",p:"Critical info..."}];
    return(
      <Lay title="Emergency Info" subtitle="Always accessible">
        <div style={{background:"rgba(45,106,79,0.1)",border:"1px solid rgba(82,183,136,0.16)",borderRadius:12,padding:"11px 14px",marginBottom:18}}><div style={{fontSize:12,color:"#4a7a5e",lineHeight:1.75}}>⚠ Designed for rapid access by first responders or family in an emergency.</div></div>
        {fields.map(f=>(
          <div key={f.k} style={{marginBottom:13}}>
            <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>{f.l}</div>
            <input value={data.emergency[f.k]} onChange={e=>upd("emergency",{...data.emergency,[f.k]:e.target.value})} placeholder={f.p}
              style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.12)",borderRadius:10,padding:"12px 12px",color:"#e8f5ee",fontSize:14}}/>
          </div>
        ))}
        <button className="abtn" onClick={()=>note("Emergency info saved")} style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,marginTop:8}}>Save Emergency Info</button>
      </Lay>
    );
  }

  // ── PROFILE ───────────────────────────────────────────────────────────────────
  if(screen===S.PROFILE){
    const fields=[{k:"name",l:"Full Legal Name",p:"Your full legal name..."},{k:"email",l:"Email",p:"Your email..."},{k:"dob",l:"Date of Birth",p:"MM/DD/YYYY..."},{k:"phone",l:"Phone",p:"Your phone..."},{k:"executor",l:"Digital Executor Name",p:"Who manages your estate..."},{k:"executorEmail",l:"Executor Email",p:"Their email..."}];
    const planInfo=data.plan&&data.plan!=="trial"?PLANS.find(p=>p.id===data.plan):null;
    return(
      <Lay title="My Profile">
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"14px 0 22px"}}>
          <div style={{width:78,height:78,borderRadius:"50%",background:"linear-gradient(135deg,#163d22,#52B788)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,marginBottom:12,boxShadow:"0 0 36px rgba(82,183,136,0.18)"}}>
            {data.profile.name?data.profile.name[0].toUpperCase():"?"}
          </div>
          <div style={{fontSize:17,fontWeight:700,color:"#d4ede0"}}>{data.profile.name||"Your Name"}</div>
          {planInfo?<div style={{marginTop:6,fontSize:10,padding:"3px 12px",background:"rgba(82,183,136,0.13)",borderRadius:12,color:"#52B788",border:"1px solid rgba(82,183,136,0.22)"}}>Smart Exit {planInfo.name}</div>:<div style={{marginTop:6,fontSize:11,color:"#2e4d38"}}>Free Trial</div>}
          {data.lifeCheckEnabled&&<div style={{marginTop:6,fontSize:10,color:"#3a5c47"}}>🔴 Life Check Active</div>}
        </div>
        {fields.map(f=>(
          <div key={f.k} style={{marginBottom:13}}>
            <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>{f.l}</div>
            <input value={data.profile[f.k]} onChange={e=>upd("profile",{...data.profile,[f.k]:e.target.value})} placeholder={f.p}
              style={{width:"100%",background:"rgba(10,22,14,0.9)",border:"1px solid rgba(82,183,136,0.12)",borderRadius:10,padding:"12px 12px",color:"#e8f5ee",fontSize:14}}/>
          </div>
        ))}
        <button className="abtn" onClick={()=>note("Profile saved")} style={{width:"100%",padding:"14px",background:"linear-gradient(135deg,#2D6A4F,#52B788)",borderRadius:14,color:"#fff",fontSize:15,fontWeight:700,marginTop:8}}>Save Profile</button>
        <div style={{marginTop:22,background:"rgba(10,22,14,0.7)",border:"1px solid rgba(82,183,136,0.08)",borderRadius:16,padding:"15px"}}>
          <div style={{fontSize:9,color:"#52B788",letterSpacing:2,textTransform:"uppercase",marginBottom:11}}>Subscription</div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><div style={{fontSize:14,color:"#d4ede0",fontWeight:700}}>{planInfo?`Smart Exit ${planInfo.name}`:"Free Trial"}</div><div style={{fontSize:11,color:"#2e4d38",marginTop:2}}>{planInfo?planInfo.price+planInfo.period:"Limited features"}</div></div>
            <button className="abtn" onClick={()=>setScreen(S.PAYWALL)} style={{padding:"8px 15px",background:"rgba(82,183,136,0.12)",borderRadius:10,color:"#52B788",fontSize:11,fontWeight:700,border:"1px solid rgba(82,183,136,0.18)"}}>{planInfo?"Change":"Upgrade"}</button>
          </div>
        </div>
        <div style={{marginTop:16,textAlign:"center",fontSize:10,color:"#1e3324",lineHeight:1.9}}>Smart Exit · Life Ready Planning<br/><span style={{color:"#2a4030"}}>Data stored locally on this device.</span></div>
      </Lay>
    );
  }

  return null;
}

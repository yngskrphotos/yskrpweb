import {NextResponse} from "next/server";
const hits=new Map<string,number[]>();const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
export async function POST(req:Request){
const ip=req.headers.get("x-forwarded-for")?.split(",")[0]||"x";const now=Date.now();const h=(hits.get(ip)||[]).filter(t=>now-t<36e5);if(h.length>=5)return NextResponse.json({error:"Too many enquiries. Please try again later."},{status:429});hits.set(ip,[...h,now]);
let d:Record<string,string>;try{d=await req.json()}catch{return NextResponse.json({error:"Invalid request."},{status:400})}
if(d.website)return NextResponse.json({ok:true});
const L=(k:string,n=500)=>String(d[k]||"").slice(0,n);
if(!L("name").trim()||!/^\S+@\S+\.\S+$/.test(L("email"))||!L("type")||L("message",3000).trim().length<10||!d.consent)return NextResponse.json({error:"Please complete the required fields."},{status:422});
const {RESEND_API_KEY:key,CONTACT_TO:to,CONTACT_FROM:from}=process.env;
if(!key||!to||!from)return NextResponse.json({error:"Enquiries are temporarily unavailable. Please email directly."},{status:503});
const rows=[["Name",L("name")],["Email",L("email")],["Phone",L("phone")],["Type",L("type")],["Date",L("date")],["Location",L("location")],["Budget",L("budget")],["Details",L("message",3000)]];
const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[to],reply_to:L("email"),subject:`Shoot enquiry from ${L("name",80).replace(/[\r\n]/g," ")}`,html:rows.map(([a,b])=>`<p><b>${a}:</b> ${esc(b)}</p>`).join("")})});
if(!r.ok)return NextResponse.json({error:"Could not send your enquiry. Please try again or email directly."},{status:502});
return NextResponse.json({ok:true})}

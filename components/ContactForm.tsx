"use client";import {useState} from "react";
const F=({n,l,c,er}:{n:string;l:string;c:React.ReactNode;er:Record<string,string>})=><label className="grid gap-1.5 font-semibold">{l}{c}<span className="min-h-[1em] text-sm font-medium text-red">{er[n]}</span></label>;
export default function ContactForm({types,email}:{types:string[];email:string}){
const [st,setSt]=useState<"idle"|"busy"|"ok"|"fail">("idle");const [er,setEr]=useState<Record<string,string>>({});const [msg,setMsg]=useState("");
async function go(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f)) as Record<string,string>;const x:Record<string,string>={};
if(!d.name?.trim())x.name="Enter your name.";if(!/^\S+@\S+\.\S+$/.test(d.email||""))x.email="Enter a valid email address.";if(!d.type)x.type="Choose a type of photography.";if((d.message||"").trim().length<10)x.message="Tell me a little about the shoot.";if(!d.consent)x.consent="Please tick to agree.";
setEr(x);if(Object.keys(x).length)return;setSt("busy");
try{
 const endpoint=process.env.NEXT_PUBLIC_FORMSPREE_URL||"https://formspree.io/f/xqpbwyrb";
 const {website,...fields}=d;
 if(website){setSt("ok");return;}
 const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({...fields,_subject:"New YNGSKRPHOTOS enquiry"})});
 const j=await r.json().catch(()=>({}));
 if(r.ok){setSt("ok");f.reset()}else{setMsg(j.errors?.map((x:{message:string})=>x.message).join(" ")||"Your enquiry could not be sent. Please try again or email me directly.");setSt("fail")}
 }catch{setMsg("Could not reach the enquiry service. Please try again or email me directly.");setSt("fail")}}
if(st==="ok")return<div role="status" className="border-2 border-ink bg-card p-6"><h3>Enquiry sent</h3><p>Thanks. I’ll reply by email, usually within two working days.</p></div>;
return(<form onSubmit={go} noValidate className="grid min-w-0 max-w-3xl gap-3">
<F er={er} n="name" l="Full name" c={<input name="name" autoComplete="name"/>}/>
<div className="grid gap-3 sm:grid-cols-2"><F er={er} n="email" l="Email address" c={<input name="email" type="email" autoComplete="email"/>}/><F er={er} n="phone" l="Phone (optional)" c={<input name="phone" type="tel"/>}/></div>
<div className="grid gap-3 sm:grid-cols-2"><F er={er} n="type" l="Type of photography" c={<select name="type"><option value="">Choose one</option>{types.map(t=><option key={t}>{t}</option>)}</select>}/><F er={er} n="date" l="Preferred date" c={<input name="date" type="date"/>}/></div>
<div className="grid gap-3 sm:grid-cols-2"><F er={er} n="location" l="Shoot location" c={<input name="location"/>}/><F er={er} n="budget" l="Estimated budget" c={<select name="budget"><option>Not sure yet</option><option>Under £150</option><option>£150 to £300</option><option>£300 to £600</option><option>£600+</option></select>}/></div>
<F er={er} n="message" l="Project description" c={<textarea name="message" rows={5}/>}/>
<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"/>
<label className="flex items-start gap-3"><input type="checkbox" name="consent" className="mt-2 !w-auto"/><span>I agree to be contacted about this enquiry. My details will be used to respond to this enquiry. See the privacy policy for more information.</span></label><span className="text-sm text-red">{er.consent}</span>
{st==="fail"&&<p role="alert" className="font-semibold text-red">{msg} <a className="underline break-words" href={`mailto:${email}`}>{email}</a></p>}
<button className="btn w-fit" disabled={st==="busy"}>{st==="busy"?"Sending…":"Send enquiry"}</button></form>)}

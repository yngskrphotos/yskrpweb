"use client";import {useEffect,useRef} from "react";
export default function Paper({children,className=""}:{children:React.ReactNode;className?:string}){const r=useRef<HTMLDivElement>(null);
useEffect(()=>{const el=r.current;if(!el)return;const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){el.classList.add("in");io.disconnect()}},{threshold:.15});io.observe(el);return()=>io.disconnect()},[]);
return<div ref={r} style={{"--r":"-2.5deg"} as React.CSSProperties} className={`paper ${className}`}>{children}</div>}

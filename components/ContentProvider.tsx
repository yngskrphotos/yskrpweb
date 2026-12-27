"use client";
import {createContext,useContext,useEffect,useState} from "react";
import {cmsEnabled,fallback,emptyContent,getContent,type Content} from "@/lib/content";
const Context=createContext<{content:Content;loading:boolean;failed:boolean}>({content:fallback,loading:false,failed:false});
export function ContentProvider({children}:{children:React.ReactNode}){
 const [content,setContent]=useState<Content>(cmsEnabled?emptyContent:fallback);
 const [loading,setLoading]=useState(cmsEnabled);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  if(!cmsEnabled)return;
  let active=true;let busy=false;const controller=new AbortController();
  const refresh=async()=>{
   if(!active||busy)return;
   busy=true;
   // Abort a stalled request without preventing future refreshes.
   const request=new AbortController();
   const cancel=()=>request.abort();
   controller.signal.addEventListener("abort",cancel,{once:true});
   const timer=setTimeout(cancel,15000);
   try{const next=await getContent(request.signal);if(active){setContent(next);setFailed(false)}}
   catch(error){if(active){setFailed(true);console.warn("Portfolio refresh failed:",error)}}
   finally{clearTimeout(timer);controller.signal.removeEventListener("abort",cancel);busy=false;if(active)setLoading(false)}
  };
  const visible=()=>{if(document.visibilityState==="visible")void refresh()};
  void refresh();
  const interval=setInterval(visible,60000);
  document.addEventListener("visibilitychange",visible);
  window.addEventListener("focus",visible);
  return()=>{active=false;controller.abort();clearInterval(interval);document.removeEventListener("visibilitychange",visible);window.removeEventListener("focus",visible)};
 },[]);
 return <Context.Provider value={{content,loading,failed}}>{children}</Context.Provider>
}
export const useContent=()=>useContext(Context);

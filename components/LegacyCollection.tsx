"use client";
import {useEffect} from "react";
export default function LegacyCollection({slug}:{slug:string}){
 const destination=`/work/?project=${encodeURIComponent(slug)}`;
 useEffect(()=>{window.location.replace(destination)},[destination]);
 return <main className="mx-auto max-w-7xl px-5 py-16 md:px-12"><p>Opening collection…</p><a className="btn mt-6" href={destination}>View collection</a></main>;
}

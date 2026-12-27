"use client";
import {useContent} from "./ContentProvider";
import Nav from "./Nav";
import BrandLogo from "./BrandLogo";
export default function Shell({children}:{children:React.ReactNode}){
 const {content:{site}}=useContent();
 return <><Nav name={site.name} instagram={site.instagram}/>{children}
 <footer className="border-t-2 border-ink px-5 py-12 md:px-12"><div className="mx-auto grid max-w-7xl gap-5">
 <BrandLogo name={site.name} placement="footer"/>
 <ul className="flex flex-wrap gap-x-6 gap-y-2">{["portfolio","about","services","contact"].map(s=><li key={s}><a href={`/#${s}`} className="capitalize">{s}</a></li>)}<li><a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer">Instagram</a></li></ul>
 <p className="break-words">{site.email} · {site.location}, UK</p><ul className="flex flex-wrap gap-x-6 gap-y-2"><li>© {new Date().getFullYear()} {site.name}</li><li><a href="/privacy/">Privacy policy</a></li><li><a href="/terms/">Terms and conditions</a></li><li><a href="#top">Back to top</a></li></ul></div></footer></>
}

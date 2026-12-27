"use client";
import {useContent} from "@/components/ContentProvider";
import SelectedWork from "@/components/SelectedWork";
import Paper from "@/components/Paper";
import ContactForm from "@/components/ContactForm";
import {imageSize} from "@/lib/content";
const sec="px-5 py-20 md:px-12 md:py-32";const wrap="mx-auto max-w-7xl";
export default function Home(){
 const {content:{site,photos,projects},loading,failed}=useContent();
 const hero=site.heroPhoto||photos[0]?.src;
 return <main>
 <div className="hero relative grid min-h-[calc(100svh-64px)] items-end overflow-hidden border-b-2 border-ink px-5 pb-12 pt-16 md:px-12">
 {hero&&<img src={imageSize(hero,2000)} alt="" className="absolute inset-0 h-full w-full object-cover grayscale"/>}
 <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/70 to-transparent"/>
 <div className={`${wrap} relative w-full min-w-0`}><h1 className="xerox whitespace-pre-line">{site.heroHeading}</h1><p className="my-6 max-w-[34ch] text-xl font-medium">{site.tagline}</p><div className="flex flex-wrap gap-5"><a className="btn" href="#portfolio">Explore my work</a><a className="btn alt" href="#contact">Book a shoot</a></div></div></div>
 <section id="portfolio" className={`${sec} border-b-2 border-ink bg-card`}><div className={wrap}><h2>Selected work</h2>
 {loading&&<p className="mt-4 text-mute" role="status">Loading latest portfolio…</p>}
 {failed&&<p className="mt-4 text-mute" role="status">The latest portfolio could not be loaded. Please try again shortly.</p>}
 {(!failed||photos.length>0)&&<SelectedWork projects={projects} photos={photos} categories={site.categories} loading={loading}/>}
 </div></section>
 <section id="about" className={sec}><div className={`${wrap} grid items-center gap-12 ${site.aboutPhoto?"md:grid-cols-2":""}`}>
 {site.aboutPhoto&&<Paper><img src={imageSize(site.aboutPhoto,1000)} alt={site.owner} className="w-full border-[10px] border-[#f1f0ea] shadow-[6px_8px_0_rgba(0,0,0,.25)]"/></Paper>}
 <div className="max-w-3xl min-w-0"><h2>About</h2>{site.about.map((t,i)=><p key={i} className="mt-5">{t}</p>)}<dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">{Object.entries({...site.aboutDetails,Location:`${site.location}, UK`}).map(([k,v])=><div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="min-w-0 break-words text-mute">{v}</dd></div>)}</dl></div></div></section>
 <section id="services" className={`${sec} border-y-2 border-ink bg-card`}><div className={wrap}><h2>Services</h2><div className="mt-10 grid border-2 border-ink sm:grid-cols-2 lg:grid-cols-3">{site.services.map((s,i)=><article key={i} className="flex min-w-0 flex-col gap-2.5 border border-ink p-6"><h3>{s.title}</h3><p className="flex-1 text-mute">{s.desc}</p><b>{s.price}</b><a className="font-semibold text-red underline" href="#contact">Enquire</a></article>)}</div></div></section>
 {site.testimonials.length>0&&<section className={sec}><div className={wrap}><h2>Kind words</h2>{site.testimonials.map((t,i)=><blockquote key={i} className="mt-8 max-w-2xl text-2xl">{t.quote}<footer className="mt-2 text-base text-mute">{t.name}</footer></blockquote>)}</div></section>}
 <section id="contact" className={sec}><div className={`${wrap} grid items-start gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]`}><div className="min-w-0"><h2>Book a shoot</h2><ul className="mt-6 grid gap-1.5 break-words"><li>Email: <a className="underline" href={`mailto:${site.email}`}>{site.email}</a></li><li>Based in: {site.location}, UK</li><li>Instagram: <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer">@{site.instagram}</a></li>{site.whatsapp&&<li>WhatsApp: <a href={`https://wa.me/${site.whatsapp.replace(/\D/g,"")}`}>{site.whatsapp}</a></li>}</ul></div>
 <ContactForm types={site.services.map(s=>s.title)} email={site.email}/></div></section></main>
}

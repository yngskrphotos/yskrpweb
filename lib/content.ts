import localSite from "@/content/site.json";
import localPhotos from "@/content/photos.json";
import localProjects from "@/content/projects.json";

export type Photo={src:string;title:string;category:string;alt:string;description:string;width:number;height:number;project:string};
export type Project={slug:string;title:string;intro:string;cover:string};
export type Site={
  name:string;owner:string;location:string;email:string;instagram:string;whatsapp:string;
  tagline:string;heroHeading:string;heroPhoto:string;aboutPhoto:string;about:string[];
  aboutDetails:Record<string,string>;categories:string[];
  services:{title:string;desc:string;price:string}[];
  testimonials:{name:string;quote:string}[];
}
export type Content={site:Site;photos:Photo[];projects:Project[]};
export const fallback:Content={site:localSite,photos:localPhotos.photos,projects:localProjects.projects};
export const emptyContent:Content={site:{...fallback.site,heroPhoto:"",aboutPhoto:""},photos:[],projects:[]};
export const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "rp9ugv1h";
export const dataset=process.env.NEXT_PUBLIC_SANITY_DATASET||"production";
export const cmsEnabled=process.env.NEXT_PUBLIC_SANITY_ENABLED!=="false";
const imageURL=(field:string)=>field+".asset->url";
export const query=`{
 "site": *[_type=="siteSettings" && _id=="siteSettings"][0]{
 name,owner,location,email,instagram,whatsapp,tagline,heroHeading,
 "heroPhoto":select(heroPhoto->hidden==true || heroPhoto->category->hidden==true || heroPhoto->project->hidden==true=>null,heroPhoto->image.asset->url),
 "aboutPhoto":${imageURL("aboutPhoto")},about,aboutDetails,services,testimonials},
 "categories": *[_type=="category" && coalesce(hidden,false)==false]|order(order asc,title asc){_id,title},
 "photos": *[_type=="photo" && defined(image.asset) && coalesce(hidden,false)==false && coalesce(category->hidden,false)==false && defined(category->title) && (!defined(project._ref) || (defined(project->slug.current) && coalesce(project->hidden,false)==false))]|order(order asc,_createdAt desc){
 "src":image.asset->url,title,"category":category->title,alt,description,
 "width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height,
 "project":project->slug.current},
 "projects": *[_type=="project" && coalesce(hidden,false)==false && defined(slug.current)]|order(order asc,title asc){
 "slug":slug.current,title,intro,"cover":select(cover->hidden==true || cover->category->hidden==true || cover->project->hidden==true=>null,cover->image.asset->url)}
}`;
export async function getContent(signal:AbortSignal):Promise<Content>{
 const url=new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
 url.searchParams.set("query",query);url.searchParams.set("perspective","published");
 const res=await fetch(url,{signal,credentials:"omit",cache:"no-store"});
 if(!res.ok)throw new Error(`Sanity query failed (HTTP ${res.status})`);
 const {result}=await res.json();
 if(!result || !Array.isArray(result.photos) || !Array.isArray(result.projects) || !Array.isArray(result.categories)) throw new Error("Invalid Sanity response");
 // Published photos must be visible even before the siteSettings singleton is created.
 const {aboutDetails,...settings}=result.site||{};
 const site:Site={...fallback.site,...Object.fromEntries(Object.entries(settings).filter(([,v])=>v!=null)),
 aboutDetails:result.site?Object.fromEntries((aboutDetails||[]).map((d:{label:string;value:string})=>[d.label,d.value])):fallback.site.aboutDetails,
 heroPhoto:settings.heroPhoto||"",aboutPhoto:settings.aboutPhoto||"",
 categories:(result.categories||[]).map((c:{title:string})=>c.title),
 services:settings.services??(result.site?[]:fallback.site.services),testimonials:settings.testimonials||[],about:settings.about??(result.site?[]:fallback.site.about)};
 const photos:Photo[]=(result.photos||[]).filter((p:Photo)=>p.src).map((p:Photo)=>({...p,width:p.width||1200,height:p.height||800,description:p.description||"",project:p.project||""}));
 return {site,photos,projects:(result.projects||[]).map((p:Project)=>({...p,cover:photos.some(x=>x.project===p.slug&&x.src===p.cover)?p.cover:photos.find(x=>x.project===p.slug)?.src||""}))};
}
export function imageSize(src:string,width:number){return src.startsWith("https://cdn.sanity.io/")?`${src}?w=${width}&fit=max&auto=format&q=85`:src}

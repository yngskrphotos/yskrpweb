// One-time, retry-safe upload. Uses a short-lived Editor/Admin API token locally.
// Never store this token in the public site, source code, or GitHub repository.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const projectId=process.env.SANITY_PROJECT_ID||'rp9ugv1h';
const dataset=process.env.SANITY_DATASET||'production';
const token=process.env.SANITY_WRITE_TOKEN;
if(!token)throw new Error('Set SANITY_WRITE_TOKEN locally before importing. See README.');
const base=`https://${projectId}.api.sanity.io/v2025-02-19`;
const json=async f=>JSON.parse(await fs.readFile(path.join(root,'content',f),'utf8'));
const {photos}=await json('photos.json');const {projects}=await json('projects.json');const site=await json('site.json');
const safe=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const categoryId=s=>'category-'+safe(s);
const projectDocId=s=>'project-'+s;
const photoId=p=>'photo-'+safe(path.basename(p.src,'.webp'));
const reference=(_ref)=>({_type:'reference',_ref});
const headers={Authorization:`Bearer ${token}`};
async function api(url,options={}){
 const res=await fetch(url,{...options,headers:{...headers,...options.headers}});
 if(!res.ok)throw new Error(`${res.status}: ${(await res.text()).slice(0,450)}`);
 return res.json();
}
async function query(q){const url=new URL(`${base}/data/query/${dataset}`);url.searchParams.set('query',q);url.searchParams.set('perspective','published');return (await api(url)).result}
async function mutate(mutations){if(mutations.length)await api(`${base}/data/mutate/${dataset}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations})})}
const create=doc=>({createIfNotExists:doc});
const existing=new Set(await query('*[defined(_id)]._id'));
await mutate(site.categories.map((title,i)=>create({_id:categoryId(title),_type:'category',title,order:i,hidden:false})));
await mutate(projects.map((p,i)=>create({_id:projectDocId(p.slug),_type:'project',title:p.title,slug:{_type:'slug',current:p.slug},intro:p.intro,order:i,hidden:false})));
for(const [i,p] of photos.entries()){
 const id=photoId(p);
 if(existing.has(id)){console.log('Already exists:',p.title);continue}
 const bytes=await fs.readFile(path.join(root,'public',p.src));
 const url=new URL(`${base}/assets/images/${dataset}`);url.searchParams.set('filename',path.basename(p.src));
 const uploaded=await api(url,{method:'POST',headers:{'Content-Type':'image/webp'},body:bytes});
 await mutate([create({_id:id,_type:'photo',title:p.title,alt:p.alt,description:p.description,category:reference(categoryId(p.category)),...(p.project?{project:{...reference(projectDocId(p.project)),_weak:true}}:{}),image:{_type:'image',asset:reference(uploaded.document._id)},order:i,hidden:false})]);
 console.log(`${i+1}/${photos.length} imported: ${p.title}`);
}
// Only fill covers if still empty. Existing edits are not overwritten.
for(const p of projects){
 const cover=photos.find(x=>x.src===p.cover);
 if(cover)await mutate([{patch:{id:projectDocId(p.slug),setIfMissing:{cover:{...reference(photoId(cover)),_weak:true}}}}]);
}
const {categories,aboutDetails,heroPhoto,aboutPhoto,services,testimonials,...settings}=site;
const hero=photos.find(x=>x.src===heroPhoto);
await mutate([create({_id:'siteSettings',_type:'siteSettings',...settings,...(hero?{heroPhoto:{...reference(photoId(hero)),_weak:true}}:{}),aboutDetails:Object.entries(aboutDetails).map(([label,value],i)=>({_key:'detail'+i,_type:'detail',label,value})),services:services.map((s,i)=>({...s,_key:'service'+i,_type:'service'})),testimonials:testimonials.map((s,i)=>({...s,_key:'testimonial'+i,_type:'testimonial'}))})]);
console.log('Import complete. Open Studio and verify the content. Revoke the temporary token in Sanity Manage.');

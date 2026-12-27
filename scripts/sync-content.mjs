// One-time migration of local portfolio arrangement into existing Sanity docs.
// Default is a read-only preview. --apply commits a single guarded transaction.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const safe=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const photoId=p=>'photo-'+safe(path.basename(p.src,path.extname(p.src)));
const ref=(_ref,weak=false)=>({_type:'reference',_ref,...(weak?{_weak:true}:{})});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameRef=(a,b)=>a?._ref===b?._ref && Boolean(a?._weak)===Boolean(b?._weak);

export function planSync({photos,projects,categories},docs){
 const published=docs.filter(d=>!d._id.startsWith('drafts.')&&!d._id.startsWith('versions.'));
 const byId=new Map(published.map(d=>[d._id,d]));
 const drafts=new Set(docs.filter(d=>d._id.startsWith('drafts.')).map(d=>d._id.slice(7)));
 const mutations=[],changes=[],issues=[];
 const used=new Set();
 function resolve(type,id,match){
  const exact=byId.get(id);
  if(exact){if(exact._type!==type){issues.push('Wrong document type for '+id);return null}return exact}
  const matching=published.filter(d=>d._type===type&&match(d));
  if(matching.length>1){issues.push('Ambiguous existing '+type+': '+id);return null}
  return matching[0];
 }
 function queue(doc,desired,label,unset=[]){
  if(!doc)return;
  const set=Object.fromEntries(Object.entries(desired).filter(([k,v])=>v?._type==='reference'?!sameRef(doc[k],v):!same(doc[k],v)));
  const remove=unset.filter(k=>doc[k]!==undefined);
  if(!Object.keys(set).length&&!remove.length)return;
  if(drafts.has(doc._id)){issues.push('Publish or discard the draft before syncing: '+label);return}
  if(!doc._rev){issues.push('Missing revision: '+label);return}
  changes.push({label,fields:{...set,...Object.fromEntries(remove.map(k=>[k,'(remove)']))}});
  mutations.push({patch:{id:doc._id,ifRevisionID:doc._rev,...(Object.keys(set).length?{set}:{}),...(remove.length?{unset:remove}:{})}});
 }
 function create(doc,label){
  if(drafts.has(doc._id)){issues.push('Publish or discard the draft before syncing: '+label);return}
  changes.push({label,fields:{create:doc}});
  mutations.push({create:doc});
 }
 function unique(values,kind){if(new Set(values).size!==values.length)issues.push('Duplicate '+kind+' in local JSON.')}
 unique(photos.map(photoId),'photo document IDs');
 unique(photos.map(p=>p.src),'photo paths');
 unique(projects.map(p=>p.slug),'project slugs');
 const names=[...new Set([...categories,...photos.map(p=>p.category)])];
 unique(names.map(safe),'category IDs');
 const catIds=new Map();
 for(const [order,title] of names.entries()){
  if(typeof title!=='string'||!safe(title)){issues.push('Missing category name');continue}
  const id='category-'+safe(title);
  const doc=resolve('category',id,d=>d.title?.trim().toLowerCase()===title.trim().toLowerCase());
  catIds.set(title,doc?._id||id);
  if(doc)queue(doc,{title,order},'Category: '+title);
  else if(doc!==null)create({_id:id,_type:'category',title,order,hidden:false},'Category: '+title);
 }
 const projectIds=new Map(),projectDocs=new Map();
 for(const p of projects){
  if(typeof p.slug!=='string'||!/^[a-z0-9][a-z0-9_-]*$/i.test(p.slug)){issues.push('Invalid project slug: '+p.slug);continue}
  const id='project-'+p.slug;
  const doc=resolve('project',id,d=>d.slug?.current===p.slug);
  projectIds.set(p.slug,doc?._id||id);projectDocs.set(p.slug,doc);
 }
 const photoDocs=new Map();
 for(const [order,p] of photos.entries()){
  const id=photoId(p),doc=byId.get(id);
  // Only match the exact seeded ID, not a title that might identify another photo.
  if(!doc||doc._type!=='photo'||!doc.image?.asset?._ref){issues.push('Missing published imported photo: '+id);continue}
  if(used.has(id)){issues.push('Duplicate photo: '+id);continue}used.add(id);
  photoDocs.set(p.src,doc);
  const category=catIds.get(p.category),project=p.project?projectIds.get(p.project):undefined;
  if(!category||p.project&&!project){issues.push('Unknown category/project for '+p.src);continue}
  queue(doc,{category:ref(category),order,...(project?{project:ref(project,true)}:{})},'Photo: '+p.title,project?[]:['project']);
 }
 for(const [order,p] of projects.entries()){
  const doc=projectDocs.get(p.slug),id=projectIds.get(p.slug);
  if(!id)continue;
  const cover=p.cover?photoDocs.get(p.cover):undefined;
  if(p.cover&&(!cover||photos.find(x=>x.src===p.cover)?.project!==p.slug)){issues.push('Cover must identify an imported photo in project '+p.slug);continue}
  const desired={title:p.title,slug:{_type:'slug',current:p.slug},intro:p.intro||'',order,...(cover?{cover:ref(cover._id,true)}:{})};
  if(doc)queue(doc,desired,'Project: '+p.title,cover?[]:['cover']);
  else if(doc!==null)create({_id:id,_type:'project',hidden:false,...desired},'Project: '+p.title);
 }
 // Create category/project documents first so references resolve in the transaction.
 return {mutations:[...mutations.filter(m=>m.create),...mutations.filter(m=>m.patch)],changes,issues};
}

async function main(){
 const args=process.argv.slice(2);
 if(args.some(x=>x!=='--apply'))throw new Error('Usage: npm run sync:content [-- --apply]');
 const token=process.env.SANITY_WRITE_TOKEN;
 if(!token)throw new Error('Set SANITY_WRITE_TOKEN locally first (see README).');
 const projectId=process.env.SANITY_PROJECT_ID||'rp9ugv1h';
 const dataset=process.env.SANITY_DATASET||'production';
 if(!/^[a-z0-9]+$/.test(projectId)||!/^[a-z0-9_-]+$/.test(dataset))throw new Error('Invalid project ID or dataset.');
 const json=async file=>JSON.parse(await fs.readFile(path.join(root,'content',file),'utf8'));
 const [{photos},{projects},{categories}]=await Promise.all(['photos.json','projects.json','site.json'].map(json));
 const base=`https://${projectId}.api.sanity.io/v2025-02-19`;
 async function request(url,options={}){
  const response=await fetch(url,{...options,headers:{Authorization:`Bearer ${token}`,...options.headers}});
  if(!response.ok)throw new Error(`Sanity returned ${response.status}: ${(await response.text()).slice(0,500)}`);
  return response.json();
 }
 const url=new URL(`${base}/data/query/${dataset}`);
 url.searchParams.set('perspective','raw');
 url.searchParams.set('query','*[_type in ["photo","project","category"]]{_id,_rev,_type,title,slug,intro,order,category,project,cover,image{asset}}');
 const {result}=await request(url);
 if(!Array.isArray(result))throw new Error('Unexpected Sanity response.');
 const plan=planSync({photos,projects,categories},result);
 console.log(`Target: ${projectId}/${dataset} | ${photos.length} local photographs | ${projects.length} collections`);
 for(const c of plan.changes)console.log(c.label,JSON.stringify(c.fields));
 if(plan.issues.length){console.error(plan.issues.map(s=>'STOP: '+s).join('\n'));throw new Error('Nothing written. Resolve the issues before applying.');}
 if(!plan.mutations.length){console.log('Already synchronised. Nothing to change.');return}
 console.log(`${plan.mutations.length} documents to change. Existing image assets, visibility, photo text, site settings, and unlisted photos are preserved.`);
 if(!args.includes('--apply')){console.log('Preview only. To apply: npm run sync:content -- --apply');return}
 // Keep a private metadata backup for manual recovery; never includes token or image bytes.
 const backup=path.join(root,`sanity-sync-backup-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
 await fs.writeFile(backup,JSON.stringify({projectId,dataset,documents:result},null,2),{flag:'wx',mode:0o600});
 const mutate=new URL(`${base}/data/mutate/${dataset}`);mutate.searchParams.set('visibility','sync');
 await request(mutate,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mutations:plan.mutations})});
 console.log('Synchronised. Backup: '+backup+'\nRefresh the live website. Manage future changes in Sanity Studio.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 main().catch(error=>{console.error(error.message);process.exitCode=1});
}

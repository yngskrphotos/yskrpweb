import assert from 'node:assert/strict';
import {test} from 'node:test';
import {planSync} from '../scripts/sync-content.mjs';
const ref=(_ref,weak=false)=>({_type:'reference',_ref,...(weak?{_weak:true}:{})});
const fixture=()=>{
 const local={categories:['Sports','Events'],projects:[{slug:'game',title:'New game',intro:'Collection',cover:'/photos/a.webp'}],photos:[{src:'/photos/a.webp',title:'A',category:'Events',project:'game'},{src:'/photos/b.webp',title:'B',category:'Sports',project:''}]};
 const docs=[{_id:'category-sports',_type:'category',_rev:'1',title:'Sports',order:0,hidden:true},{_id:'category-events',_type:'category',_rev:'1',title:'Events',order:1},{_id:'project-game',_type:'project',_rev:'2',title:'Old game',slug:{_type:'slug',current:'game'},intro:'Old',order:8,cover:ref('photo-b',true),hidden:true},{_id:'photo-a',_type:'photo',_rev:'3',title:'Studio title',category:ref('category-sports'),order:7,image:{asset:ref('image-original')},hidden:true},{_id:'photo-b',_type:'photo',_rev:'4',category:ref('category-sports'),project:ref('project-game',true),image:{asset:ref('image-b')},order:2},{_id:'studio-only',_type:'photo',_rev:'5',image:{asset:ref('image-extra')}}];
 return {local,docs};
};
test('moves existing photos, adjusts covers/order, preserves images, visibility and extra photos',()=>{
 const {local,docs}=fixture();const plan=planSync(local,docs);
 assert.deepEqual(plan.issues,[]);
 const a=plan.mutations.find(m=>m.patch?.id==='photo-a').patch;
 assert.deepEqual(a.set,{category:ref('category-events'),order:0,project:ref('project-game',true)});
 assert.equal(a.ifRevisionID,'3');
 const b=plan.mutations.find(m=>m.patch?.id==='photo-b').patch;
 assert.deepEqual(b.unset,['project']);
 const p=plan.mutations.find(m=>m.patch?.id==='project-game').patch;
 assert.deepEqual(p.set.cover,ref('photo-a',true));assert.equal(p.set.title,'New game');
 assert.ok(!plan.mutations.some(m=>m.patch?.id==='studio-only'));
 for(const m of plan.mutations){const patch=m.patch;if(patch){assert.ok(!('hidden' in (patch.set||{})));assert.ok(!('image' in (patch.set||{})));const d=docs.find(x=>x._id===patch.id);Object.assign(d,patch.set);for(const field of patch.unset||[])delete d[field];}}
 assert.equal(planSync(local,docs).mutations.length,0);
});
test('stops on missing photo or unpublished edit',()=>{
 const {local,docs}=fixture();
 assert.ok(planSync(local,docs.filter(d=>d._id!=='photo-b')).issues.some(s=>s.includes('Missing published')));
 docs.push({_id:'drafts.photo-a',_type:'photo'});
 assert.ok(planSync(local,docs).issues.some(s=>s.includes('draft')));
});
test('new category and project created without touching assets',()=>{
 const {local,docs}=fixture();
 local.categories.push('Portrait');local.photos[0].category='Portrait';
 local.projects[0].slug='portrait';local.photos[0].project='portrait';
 const plan=planSync(local,docs);assert.deepEqual(plan.issues,[]);
 assert.equal(plan.mutations[0].create._id,'category-portrait');
 assert.equal(plan.mutations[1].create._id,'project-portrait');
});

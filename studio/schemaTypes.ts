import {defineType,defineField,defineArrayMember} from 'sanity'
const order=defineField({name:'order',title:'Display order',type:'number',initialValue:100,description:'Lower numbers appear first.'})
const hidden=defineField({name:'hidden',title:'Hide from website',type:'boolean',initialValue:false})
const title=()=>defineField({name:'title',type:'string',validation:R=>R.required()})
const category=defineType({name:'category',title:'Category',type:'document',fields:[title(),order,hidden]})
const project=defineType({name:'project',title:'Project / shoot',type:'document',fields:[
 title(),
 defineField({name:'slug',title:'URL identifier',type:'slug',options:{source:'title',maxLength:96},validation:R=>R.required()}),
 defineField({name:'intro',title:'Project story',type:'text',rows:4}),
 defineField({name:'cover',title:'Cover photograph',description:'This is the single photograph shown for this project in Selected Work. Choose your favourite image from the shoot.',type:'reference',to:[{type:'photo'}],weak:true}),
 order,hidden
],preview:{select:{title:'title',media:'cover.image'}}})
const photo=defineType({name:'photo',title:'Photograph',type:'document',fields:[
 defineField({name:'image',title:'Upload photograph',type:'image',options:{hotspot:true},validation:R=>R.required()}),
 title(),
 defineField({name:'category',type:'reference',to:[{type:'category'}],validation:R=>R.required()}),
 defineField({name:'project',title:'Project / shoot (optional)',type:'reference',to:[{type:'project'}],weak:true}),
 defineField({name:'alt',title:'Image accessibility description',type:'string',description:'Describe what the photo actually shows.',validation:R=>R.required()}),
 defineField({name:'description',title:'Caption / story (optional)',type:'text',rows:3}),order,hidden
],preview:{select:{title:'title',subtitle:'category.title',media:'image'}}})
const settings=defineType({name:'siteSettings',title:'Website settings',type:'document',groups:[
 {name:'brand',title:'Brand & hero',default:true},{name:'about',title:'About'},{name:'services',title:'Services & prices'},{name:'contact',title:'Contact'},{name:'testimonials',title:'Testimonials'}
],fields:[
 defineField({name:'name',title:'Business name',type:'string',group:'brand',validation:R=>R.required()}),
 defineField({name:'owner',title:'Photographer name',type:'string',group:'brand',validation:R=>R.required()}),
 defineField({name:'heroHeading',title:'Homepage heading',type:'text',rows:2,group:'brand',validation:R=>R.required()}),
 defineField({name:'tagline',type:'text',rows:2,group:'brand',validation:R=>R.required()}),
 defineField({name:'heroPhoto',title:'Homepage hero photograph',type:'reference',to:[{type:'photo'}],weak:true,group:'brand'}),
 defineField({name:'aboutPhoto',title:'Photographer portrait',type:'image',options:{hotspot:true},group:'about'}),
 defineField({name:'about',title:'About paragraphs',type:'array',group:'about',of:[defineArrayMember({type:'text',rows:4})]}),
 defineField({name:'aboutDetails',title:'About details',type:'array',group:'about',of:[defineArrayMember({name:'detail',type:'object',fields:[defineField({name:'label',type:'string',validation:R=>R.required()}),defineField({name:'value',type:'text',rows:3,validation:R=>R.required()})],preview:{select:{title:'label',subtitle:'value'}}})]}),
 defineField({name:'services',type:'array',group:'services',of:[defineArrayMember({name:'service',type:'object',fields:[title(),defineField({name:'desc',title:'Description',type:'text',rows:3,validation:R=>R.required()}),defineField({name:'price',type:'string',validation:R=>R.required()})],preview:{select:{title:'title',subtitle:'price'}}})]}),
 defineField({name:'email',type:'string',group:'contact',validation:R=>R.required().email()}),
 defineField({name:'location',type:'string',group:'contact',validation:R=>R.required()}),
 defineField({name:'instagram',title:'Instagram handle (without @)',type:'string',group:'contact'}),
 defineField({name:'whatsapp',title:'WhatsApp number (international format)',type:'string',group:'contact'}),
 defineField({name:'testimonials',type:'array',group:'testimonials',of:[defineArrayMember({name:'testimonial',type:'object',fields:[defineField({name:'name',title:'Client name',type:'string',validation:R=>R.required()}),defineField({name:'quote',type:'text',rows:4,validation:R=>R.required()})]})]})
],preview:{select:{title:'name'}}})
export const schemaTypes=[settings,photo,project,category]

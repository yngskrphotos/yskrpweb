import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name:'yngskrphotos',title:'YNGSKRPHOTOS · Admin',
  projectId:'rp9ugv1h',dataset:'production',
  plugins:[structureTool({structure:(S)=>S.list().title('Manage website').items([
    S.listItem().title('Website, services & contact').id('siteSettings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    S.divider(),
    S.documentTypeListItem('photo').title('Photographs'),
    S.documentTypeListItem('project').title('Projects / shoots'),
    S.documentTypeListItem('category').title('Categories'),
  ])})],
  schema:{types:schemaTypes,templates:(items)=>items.filter(item=>item.schemaType!=='siteSettings')},
  document:{
    actions:(actions,ctx)=>ctx.schemaType==='siteSettings'?actions.filter(a=>!['delete','duplicate','unpublish'].includes(a.action||'')):actions
  }
})

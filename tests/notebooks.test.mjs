import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkspace, parseWorkspace } from '../lib/model.ts';
import { initializeNotebook, initializeNotebooks } from '../lib/notebooks.ts';
import { isRichText, plainToRichText, richTextPlainText, safeDocLink, safeImageSource } from '../lib/rich-text.ts';
import { flushDocJobs, trackDocJob } from '../lib/doc-editor-jobs.ts';
import { getSchema } from '@tiptap/core';
import { createDocExtensions } from '../lib/doc-editor-extensions.ts';
const now='2026-11-27T10:00:00.000Z';
const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l1sAAAAASUVORK5CYII=';
test('1.5 workspaces get exactly one notebook per project without changing tasks or colors',()=>{
  const legacy=createWorkspace();const before=structuredClone(legacy);
  const next=initializeNotebooks(legacy,now);assert.equal(next.projects.length,legacy.projects.length);
  for(const project of next.projects){assert.deepEqual(project.docSections,[{id:'general',name:'Chung'}]);assert.equal(project.docs.length,1);assert.equal(project.docs[0].title,'Tổng quan');assert.equal(project.docs[0].sectionId,'general');}
  assert.deepEqual(next.tasks,before.tasks);assert.deepEqual(next.statusColors,before.statusColors);assert.deepEqual(legacy,before);
  assert.strictEqual(initializeNotebooks(next,now),next);assert.deepEqual(parseWorkspace(next),next);
});
test('legacy plaintext including markup and line breaks is retained literally in the general section',()=>{
  const legacy=createWorkspace(),page={id:'old',title:'API',content:'Dòng 1\n<script>alert(1)</script>\nDòng 3',createdAt:now,updatedAt:now};
  legacy.projects[0].docs=[page];const upgraded=initializeNotebooks(legacy,now);const restored=upgraded.projects[0].docs[0];
  assert.equal(restored.content,page.content);assert.equal(restored.updatedAt,now);assert.equal(restored.sectionId,'general');assert.equal(upgraded.projects[0].docs.length,1);
  const json=plainToRichText(restored.content);assert(isRichText(json));assert.equal(richTextPlainText(json),page.content);assert.equal(json.content[1].content[0].type,'text');
});
test('deleted default pages stay deleted and renamed projects keep their notes and sections',()=>{
  const data=initializeNotebooks(createWorkspace(),now);data.projects[0].docs=[];
  assert.deepEqual(initializeNotebook(data.projects[0],now).docs,[]);
  data.projects[1].name='Dự án đã đổi tên';assert.equal(initializeNotebooks(data).projects[1].docs[0].title,'Tổng quan');
});
test('rich formatting, tables, checklist, links and embedded image survive full backup validation',()=>{
  const data=initializeNotebooks(createWorkspace(),now);const project=data.projects[0];project.docSections.push({id:'api',name:'API'});
  const rich={type:'doc',content:[{type:'heading',attrs:{level:2,textAlign:'left',indent:0},content:[{type:'text',text:'API dự án',marks:[{type:'textStyle',attrs:{color:'#1d4ed8',fontSize:'20px',fontFamily:'Segoe UI'}}]}]},{type:'taskList',content:[{type:'taskItem',attrs:{checked:true},content:[{type:'paragraph',content:[{type:'text',text:'Đã kiểm tra',marks:[{type:'bold'},{type:'highlight',attrs:{color:'#fef08a'}}]}]}]}]},{type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',attrs:{colspan:1,rowspan:1,colwidth:[150]},content:[{type:'paragraph',content:[{type:'text',text:'Mã'}]}]},{type:'tableCell',attrs:{colspan:1,rowspan:1,colwidth:null},content:[{type:'paragraph',content:[{type:'text',text:'Tài liệu',marks:[{type:'link',attrs:{href:'https://example.com/api',target:'_blank',rel:'noopener noreferrer nofollow',class:null}}]}]}]}]}]},{type:'image',attrs:{src:pixel,alt:'Ảnh minh họa',title:null,width:640,height:null}},{type:'paragraph'}]};
  assert(isRichText(rich));project.docs[0]={...project.docs[0],sectionId:'api',richText:rich,content:richTextPlainText(rich)};
  const restored=parseWorkspace(JSON.parse(JSON.stringify(data)));assert.deepEqual(restored, data);assert(restored.projects[0].docs[0].content.includes('Đã kiểm tra'));
});
test('invalid sections, dangling pages and duplicate identifiers are rejected before replacement',()=>{
  const data=initializeNotebooks(createWorkspace(),now);
  for(const mutate of [p=>p.docSections.push({...p.docSections[0]}),p=>p.docs[0].sectionId='missing',p=>p.docSections[0].name='',p=>p.docsInitialized='yes',p=>p.docs.push({...p.docs[0]})]){const bad=structuredClone(data);mutate(bad.projects[0]);assert.throws(()=>parseWorkspace(bad));}
});
test('executable URLs, remote image trackers, unsafe styles and unknown editor nodes are refused',()=>{
  for(const href of ['javascript:alert(1)','data:text/html,hello','file:///C:/secret','https://example.com/\nscript'])assert(!safeDocLink(href));
  assert(safeDocLink('https://example.com/a?q=1'));assert(safeDocLink('mailto:test@example.com'));
  for(const src of ['https://example.com/tracker.png','data:image/svg+xml;base64,PHN2Zz4=','file:///C:/secret.png'])assert(!safeImageSource(src));assert(safeImageSource(pixel));
  const base=plainToRichText('Safe');
  for(const node of [{type:'script',content:[]},{type:'image',attrs:{src:'https://example.com/a.png'}},{type:'paragraph',attrs:{onclick:'bad'}},{type:'paragraph',content:[{type:'text',text:'X',marks:[{type:'link',attrs:{href:'javascript:alert(1)'}}]}]},{type:'paragraph',content:[{type:'text',text:'X',marks:[{type:'textStyle',attrs:{fontFamily:'Arial; background:url(https://bad)'}}]}]}])assert(!isRichText({...base,content:[node]}));
  const bad=initializeNotebooks(createWorkspace(),now);bad.projects[0].docs[0].richText={type:'script'};assert.throws(()=>parseWorkspace(bad));
});
test('editor nesting and text are bounded without accepting cyclic or malformed payloads',()=>{
  assert(!isRichText(plainToRichText('x'.repeat(100001))));
  assert(!isRichText(plainToRichText('x'.repeat(99999)+'\n\n')), 'Structural line breaks also count toward the legacy plaintext limit.');
  let content=plainToRichText('nested');for(let i=0;i<30;i++)content={type:'doc',content:[{type:'blockquote',content:content.content}]};assert(!isRichText(content));
  const cyclic={type:'doc',content:[]};cyclic.content.push(cyclic);assert(!isRichText(cyclic));assert(!isRichText({type:'doc',content:[{type:'table',content:[]}]}));
});
test('native close barrier waits for image work started before closing',async()=>{
  let finish;let committed=false;const work=new Promise(resolve=>{finish=()=>{committed=true;resolve();};});trackDocJob(work);let closed=false;
  const close=flushDocJobs().then(()=>{closed=true;});await Promise.resolve();assert(!closed);finish();await close;assert(committed&&closed);
});
test('actual installed editor schema emits pages accepted by backup/storage validation',()=>{
  const schema=getSchema(createDocExtensions());
  const text=schema.text('Liên kết tài liệu',[schema.marks.link.create({href:'https://example.com/api'}),schema.marks.textStyle.create({color:'#1d4ed8',fontSize:'18px',fontFamily:'Arial'}),schema.marks.highlight.create({color:'#fef08a'})]);
  const paragraph=schema.nodes.paragraph.create({textAlign:'center',indent:1},text);
  const row=schema.nodes.tableRow.create(null,[schema.nodes.tableHeader.createAndFill(),schema.nodes.tableCell.createAndFill()]);
  const task=schema.nodes.taskList.create(null,[schema.nodes.taskItem.create({checked:true},schema.nodes.paragraph.create(null,schema.text('Cần đối chiếu')))]);
  const image=schema.nodes.image.create({src:pixel,width:128,alt:'Ảnh'});
  const doc=schema.nodes.doc.create(null,[paragraph,schema.nodes.table.create(null,[row]),task,image]);
  assert(isRichText(doc.toJSON()),'Current Tiptap attrs must remain portable, including align and link title defaults.');
  const data=initializeNotebooks(createWorkspace(),now);data.projects[0].docs[0].richText=doc.toJSON();data.projects[0].docs[0].content=richTextPlainText(doc.toJSON());assert.deepEqual(parseWorkspace(JSON.parse(JSON.stringify(data))),JSON.parse(JSON.stringify(data)));
});

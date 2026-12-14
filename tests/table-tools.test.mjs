import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {mergeCells,splitCell,TableMap} from '@tiptap/pm/tables';
import {history,undo,redo} from '@tiptap/pm/history';
import {createDocExtensions} from '../lib/doc-editor-extensions.ts';
import {tableContext,selectTableRectangle,formatSelectedCells,setSelectedColumnWidth,setSelectedRowHeight} from '../lib/table-formatting.ts';
import {isRichText,richTextPlainText} from '../lib/rich-text.ts';
import {createWorkspace,parseWorkspace} from '../lib/model.ts';
import {initializeNotebooks} from '../lib/notebooks.ts';
const schema=getSchema(createDocExtensions());
function fixture(){
  const table=schema.nodes.table.create(null,Array.from({length:3},(_,r)=>schema.nodes.tableRow.create(null,Array.from({length:3},(_,c)=>(r===0?schema.nodes.tableHeader:schema.nodes.tableCell).create(null,schema.nodes.paragraph.create(null,schema.text(`${r+1}:${c+1}`)))))));
  const doc=schema.nodes.doc.create(null,[table,schema.nodes.paragraph.create()]);
  return EditorState.create({schema,doc,selection:TextSelection.create(doc,4),plugins:[history()]});
}
test('a precise rectangular selection supports merge, undo, redo and split without losing cell text',()=>{
  let state=fixture();state=state.apply(selectTableRectangle(state,0,0,1,1));assert.equal(tableContext(state).cells.length,4);
  const original=state.doc.toJSON(),dispatch=tr=>{state=state.apply(tr);};
  assert(mergeCells(state,dispatch));let context=tableContext(state);assert.equal(context.cells[0].node.attrs.colspan,2);assert.equal(context.cells[0].node.attrs.rowspan,2);
  assert(isRichText(state.doc.toJSON()));const merged=state.doc.toJSON();assert(undo(state,dispatch));assert.deepEqual(state.doc.toJSON(),original);assert(redo(state,dispatch));assert.deepEqual(state.doc.toJSON(),merged);
  state=state.apply(selectTableRectangle(state,0,0,0,0));
  assert(splitCell(state,dispatch));assert.equal(new Set(TableMap.get(state.doc.child(0)).map).size,9);
  for(let r=1;r<=3;r++)for(let c=1;c<=3;c++)assert(richTextPlainText(state.doc.toJSON()).includes(`${r}:${c}`));
});
test('formatting a cell range changes only selected cells and their paragraph alignment',()=>{
  let state=fixture();state=state.apply(selectTableRectangle(state,0,0,0,1));
  state=state.apply(formatSelectedCells(state,{align:'center',verticalAlign:'middle',backgroundColor:'#ddd6fe',borderColor:'#7c3aed',borderStyle:'dashed',borderWidth:2,cellPadding:12}));
  for(let col=0;col<2;col++){const cell=state.doc.child(0).child(0).child(col);assert.equal(cell.attrs.backgroundColor,'#ddd6fe');assert.equal(cell.child(0).attrs.textAlign,'center');assert.equal(cell.attrs.verticalAlign,'middle');assert.equal(cell.attrs.borderWidth,2);}
  assert.equal(state.doc.child(0).child(0).child(2).attrs.backgroundColor,null);assert.equal(state.doc.child(0).child(1).child(0).attrs.backgroundColor,null);
  assert(isRichText(state.doc.toJSON()));
});
test('column sizing is consistent across rows and supports automatic width with partially measured merged cells',()=>{
  let state=fixture();state=state.apply(setSelectedColumnWidth(state,180));
  for(let row=0;row<3;row++){assert.deepEqual(state.doc.child(0).child(row).child(0).attrs.colwidth,[180]);assert.equal(state.doc.child(0).child(row).child(1).attrs.colwidth,null);}
  state=state.apply(selectTableRectangle(state,0,0,0,1));assert(mergeCells(state,tr=>{state=state.apply(tr);}));
  assert(isRichText(state.doc.toJSON()),'Zero is a supported unknown-column-width sentinel after merging.');
  state=state.apply(setSelectedColumnWidth(state,220));assert.deepEqual(tableContext(state).cells[0].node.attrs.colwidth,[220,220]);
  state=state.apply(setSelectedColumnWidth(state,null));assert.equal(tableContext(state).cells[0].node.attrs.colwidth,null);
});
test('row sizing affects selected logical rows, respects content and can return to automatic height',()=>{
  let state=fixture();state=state.apply(selectTableRectangle(state,0,0,1,1));state=state.apply(setSelectedRowHeight(state,96));
  assert.equal(state.doc.child(0).child(0).attrs.rowHeight,96);assert.equal(state.doc.child(0).child(1).attrs.rowHeight,96);assert.equal(state.doc.child(0).child(2).attrs.rowHeight,null);
  state=state.apply(setSelectedRowHeight(state,null));assert.equal(state.doc.child(0).child(0).attrs.rowHeight,null);assert(isRichText(state.doc.toJSON()));
});
test('advanced table layout and colors survive the actual workspace backup validator',()=>{
  let state=fixture();state=state.apply(formatSelectedCells(state,{backgroundColor:'#fef08a',borderColor:'#2563eb',borderStyle:'dotted',borderWidth:3,cellPadding:0,verticalAlign:'bottom'}));state=state.apply(setSelectedRowHeight(state,120));state=state.apply(setSelectedColumnWidth(state,240));
  const data=initializeNotebooks(createWorkspace());data.projects[0].docs[0].richText=state.doc.toJSON();data.projects[0].docs[0].content=richTextPlainText(state.doc.toJSON());
  const restored=parseWorkspace(JSON.parse(JSON.stringify(data)));assert.deepEqual(restored,JSON.parse(JSON.stringify(data)));
  const reopened=schema.nodeFromJSON(restored.projects[0].docs[0].richText);assert.equal(reopened.child(0).child(0).attrs.rowHeight,120);assert.equal(reopened.child(0).child(0).child(0).attrs.backgroundColor,'#fef08a');
});
test('invalid ranges, unsafe styles and invalid sizes are rejected without changing the document',()=>{
  const state=fixture(),before=state.doc.toJSON();
  for(const args of [[-1,0,1,1],[0,0,3,1],[0,0,1,10],[0.5,0,1,1]])assert.equal(selectTableRectangle(state,...args),null);
  for(const value of [-1,1,3001,NaN])assert.equal(setSelectedColumnWidth(state,value),null);
  for(const value of [-1,1,601,NaN])assert.equal(setSelectedRowHeight(state,value),null);
  for(const patch of [{backgroundColor:'url(https://example.com/track)'},{borderStyle:'solid;position:fixed'},{borderWidth:99},{rowHeight:2},{verticalAlign:'expression(bad)'}]){
    const json=structuredClone(before);Object.assign(json.content[0].content[0].content[0].attrs,patch);assert(!isRichText(json));
  }
  assert.deepEqual(state.doc.toJSON(),before);
});

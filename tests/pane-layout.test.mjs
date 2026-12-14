import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePaneSizes,paneDefaults,fitNotebookPanes,PANE_LIMITS} from '../lib/pane-layout.ts';

test('pane preferences reject malformed values, unknown panes and unbounded widths',()=>{
  for(const value of [null,[],false,'wide'])assert.deepEqual(normalizePaneSizes(value),{});
  assert.deepEqual(normalizePaneSizes({sidebar:'300',details:Infinity,notebooks:NaN,other:400}),{});
  assert.deepEqual(normalizePaneSizes({sidebar:-200,details:9000,notebooks:190.7,pages:250}),{sidebar:180,details:800,notebooks:191,pages:250});
});
test('wide and narrow defaults retain a usable initial workspace',()=>{
  assert.equal(paneDefaults(1920).sidebar,240);assert.equal(paneDefaults(1100).sidebar,220);
  for(const width of [960,1100,1500,1920])for(const [id,value]of Object.entries(paneDefaults(width))){assert(value>=PANE_LIMITS[id].min);assert(value<=PANE_LIMITS[id].max);}
});
test('notebook panes fit a shrinking window without losing editor space or saved preferences',()=>{
  for(const available of [240,390,540,600,760,1000,1600])for(const tree of [150,205,360])for(const pages of [140,225,400])for(const visible of [true,false]){
    const fit=fitNotebookPanes(available,tree,pages,visible);
    assert(fit.tree>=0&&fit.pages>=0);assert(fit.tree+fit.pages+fit.editor<=available);
    assert(fit.editor>=Math.min(220,available));assert(fit.treeMax>=fit.tree&&fit.pagesMax>=fit.pages);
    if(!visible)assert.equal(fit.tree,0);
  }
  const wide=fitNotebookPanes(1400,330,350,true);assert.equal(wide.tree,330);assert.equal(wide.pages,350);
  fitNotebookPanes(600,330,350,true);assert.deepEqual(fitNotebookPanes(1400,330,350,true),wide);
});

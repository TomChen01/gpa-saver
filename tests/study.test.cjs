'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {execFileSync:run}=require('node:child_process')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const {notes}=require('../scripts/text.cjs')
function build(out,...modes){
  run(process.execPath,['scripts/study.cjs','references/example.json',out,...modes],{cwd:root,stdio:'pipe'})
}
function temporary(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gpa-saver-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  return dir
}
test('render only requested formats and embed the figure and math',t=>{
  const out=temporary(t)
  build(out,'handout','sheet')
  assert.deepEqual(fs.readdirSync(out).sort(),['handout.html','sheet.html'])
  const html=fs.readFileSync(path.join(out,'handout.html'),'utf8')
  for(const marker of ['data:image/png;base64,','data:font/woff2;base64,','class="katex"'])assert.ok(html.includes(marker))
  assert.doesNotMatch(html,/url\(fonts\/|<video|<audio/)
})
test('keep practice separate and solutions closed on load',t=>{
  const out=temporary(t)
  build(out,'practice')
  const p=path.join(out,'practice.html'),html=fs.readFileSync(p,'utf8')
  assert.equal(html.match(/<details>/g).length,2)
  assert.doesNotMatch(html,/<details open/)
  assert.throws(()=>build(out,'practice'))
  assert.equal(fs.readFileSync(p,'utf8'),html)
})
test('escape prose and reject unfinished math',()=>{
  assert.equal(notes('<b>hi</b>'),'<p>&lt;b&gt;hi&lt;/b&gt;</p>')
  assert.throws(()=>notes('missing $x'),/Unpaired/)
})

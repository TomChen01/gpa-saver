'use strict'
const fs=require('node:fs'),path=require('node:path'),{execFileSync:run}=require('node:child_process')
const {ok,str,esc,styles,notes}=require('./text.cjs')
const [input,output,...modes]=process.argv.slice(2)
ok(input&&output&&modes.length&&modes.every(m=>['handout','practice','sheet','audio'].includes(m)),'node scripts/study.cjs INPUT.json OUTPUT_DIR handout|practice|sheet|audio ...')
const c=JSON.parse(fs.readFileSync(input,'utf8')),root=path.dirname(path.resolve(input)),out=path.resolve(output)
ok(c.lessons?.length&&str(c.title)&&str(c.code),'Missing course details')
fs.mkdirSync(out,{recursive:true})
const ui={handout:'Handout',practice:'Practice',sheet:'Quick reference',reveal:'Show solution',retry:'Review again',got:'Got it',mistakes:'Review marked',all:'All questions',empty:'Nothing marked yet',...c.ui}
function figure(f){
 const type={'.png':'png','.jpg':'jpeg','.jpeg':'jpeg','.webp':'webp'}[path.extname(f.src).toLowerCase()]
 ok(type&&str(f.alt),'Use PNG/JPEG/WebP and supply alt text')
 return '<figure><img alt="'+esc(f.alt)+'" src="data:image/'+type+';base64,'+fs.readFileSync(path.resolve(root,f.src)).toString('base64')+'"><figcaption>'+esc(f.alt)+'</figcaption></figure>'
}
function practice(q,i){
 return '<div class="question"><h3>'+i+' · '+esc(q.title)+'</h3>'+notes(q.prompt)+(q.figures||[]).map(figure).join('')+'<textarea aria-label="'+esc(q.title)+'"></textarea><details><summary>'+esc(ui.reveal)+'</summary>'+notes(q.solution)+'<button data-state="again">'+esc(ui.retry)+'</button><button data-state="done">'+esc(ui.got)+'</button></details></div>'
}
const script=`let review=false
const items=[...document.querySelectorAll('.question')]
function filter(){
 let n=0
 for(let item of items){let marked=item.dataset.status==='again';item.hidden=review&&!marked;if(marked)n++}
 for(let el of document.querySelectorAll('article,section'))el.hidden=review&&!el.querySelector('.question:not([hidden])')
 document.getElementById('count').textContent=n
 document.getElementById('empty').hidden=!review||n>0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const item=b.closest('.question')
 if(item){
   item.dataset.status=b.dataset.state
   for(let btn of item.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn===b))
 }else{
   review=b.id==='review'
   for(let d of document.querySelectorAll('details'))d.open=false
 }
 filter()
})`
function html(mode){
 let n=0
 const body=c.lessons.map(l=>{
  const sections=l.sections.map(s=>{
   let content=mode==='practice'?(s.questions||[]).map(q=>practice(q,++n)).join(''):mode==='sheet'?notes(s.sheet):notes(s.notes)+(s.figures||[]).map(figure).join('')
   if(!content)return ''
   return '<article><small>'+esc(s.source||((s.chapter||l.label)+' · p. '+s.p))+'</small><h2>'+esc(mode==='practice'?(s.practiceTitle||ui.practice):s.title)+'</h2>'+content+'</article>'
  }).join('')
  return sections?'<section><h1>'+esc(l.name)+'</h1>'+sections+'</section>':''
 }).join('')
 ok(body,'No content for '+mode)
 const bar=mode==='practice'?'<nav><button id="all">'+esc(ui.all)+'</button><button id="review">'+esc(ui.mistakes)+' · <span id="count">0</span></button></nav><p hidden id="empty">'+esc(ui.empty)+'</p>':''
 return '<!doctype html><html lang="'+esc(c.lang||'en')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(c.title+' · '+ui[mode])+'</title><style>'+styles()+fs.readFileSync(path.join(__dirname,'../assets/study.css'),'utf8')+'</style><body class="'+mode+'"><main><header>'+esc(c.code+'　 /　'+ui[mode])+'</header>'+bar+body+'</main>'+(mode==='practice'?'<script>'+script+'</script>':'')+'</body></html>'
}
function audio(){
 let total=0
 for(const [i,l] of c.lessons.entries()){
   const segments=l.audioSteps||l.sections.flatMap(s=>s.steps||[])
   ok(segments.length,'Audio needs voiced steps')
   const target=path.join(out,'track-'+String(i+1).padStart(2,'0')+'.mp3')
   const dir=fs.mkdtempSync(path.join(out,'.sound-')),raw=path.join(dir,'track.pcm')
   try{
     for(const st of segments){
       ok(str(st.audio),'Missing audio')
       let pcm=run('ffmpeg',['-nostdin','-v','error','-i',path.resolve(root,st.audio),'-ar','24000','-ac','1','-f','s16le','-'],{maxBuffer:32e6})
       ok(pcm.length>5760&&pcm.some(x=>x!==0),'Empty audio')
       let pause=st.pause??.32
       ok(Number.isFinite(pause)&&pause>=0&&pause<=300,'Check pause')
       fs.appendFileSync(raw,pcm);fs.appendFileSync(raw,Buffer.alloc(2*Math.round(24000*pause)))
     }
     run('ffmpeg',['-nostdin','-v','error','-n','-f','s16le','-ar','24000','-ac','1','-i',raw,'-c:a','libmp3lame','-b:a','96k',target])
     run('ffmpeg',['-nostdin','-v','error','-xerror','-i',target,'-f','null','-'])
     total+=Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',target]))
   }finally{fs.rmSync(dir,{recursive:true,force:true})}
 }
 ok(Number.isFinite(total)&&(c.maxSeconds==null||total<=c.maxSeconds),'Check audio duration: '+total)
 console.log('Audio',total.toFixed(2)+'s')
}
for(const mode of new Set(modes)){
 if(mode==='audio')audio()
 else fs.writeFileSync(path.join(out,mode+'.html'),html(mode),{flag:'wx'})
 console.log('OK',mode)
}

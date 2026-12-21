'use strict'
const fs=require('node:fs'),path=require('node:path'),{execFileSync:run}=require('node:child_process')
const read=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
const asset=f=>read(path.join(__dirname,'../assets',f))
const {ok,str,esc,notes,math,styles}=require('./text.cjs')
const js=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const time=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':')
const stamp=t=>'<button class="stamp" title="从这里播放" data-t="'+t+'">▶ '+time(t)+'</button>'
function inspect(file){
 const data=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}))
 const [v,a]=['video','audio'].map(k=>data.streams.find(s=>s.codec_type===k))
 ok(v&&a&&v.codec_name==='h264'&&a.codec_name==='aac','Use an H.264/AAC MP4: '+file)
 const dur=Number(data.format.duration)
 ok(dur>0&&Math.abs(Number(v.duration)-Number(a.duration))<.5,'Invalid stream lengths: '+file)
 run('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,'-map','0:v:0','-map','0:a:0','-fps_mode','passthrough','-f','null','-'])
 return dur
}
function makePage(c,root){
 const catalog=[],css=styles()
 const books=c.lessons.map(l=>{
    const {label,name,file,dur}=l
    const index=l.sections.map(({p,t,title,chapter})=>({p,t,title,k:chapter||label}))
    const slides=l.slides||index.map(({p,t,k})=>({p,t,k}))
    catalog.push({label,name,file,dur,index,slides})
    return '<div class="book" hidden>'+l.sections.map(s=>{
      const cues=(s.steps||[]).filter(step=>step.eq||step.note).map(step=>'<h4>'+stamp(step.t)+'<span>'+esc(step.label)+'</span></h4>'+(step.eq?math(step.eq,true):'')+(step.note?notes(step.note):'')).join('')
      const figs=(s.figures||[]).map(f=>{
        let ext=path.extname(f.src).toLowerCase(),type={'.png':'png','.jpg':'jpeg','.jpeg':'jpeg','.webp':'webp'}[ext]
        ok(type,'Use PNG/JPG/WebP')
        let t=f.step!==undefined?s.steps[f.step].t:f.t??s.t
        ok(t>=0&&t<dur,'Invalid figure time')
        return '<button class="thumb" data-fig="'+t+'"><img loading="lazy" alt="'+esc(f.alt)+'" src="data:image/'+type+';base64,'+b64(path.resolve(root,f.src))+'"><span>'+esc(f.alt)+'　⤢</span></button>'
      }).join('')
      return '<article><div class="heading">'+stamp(s.t)+'<small>'+esc(s.chapter||label)+'　/　P. '+esc(String(s.p))+(s.en?'　·　'+esc(s.en):'')+'</small></div><h3>'+esc(s.title)+'</h3>'+notes(s.notes)+(s.showSteps===false?'':cues)+(figs?'<div class="gallery">'+figs+'</div>':'')+'</article>'
    }).join('')+'</div>'
 }).join('')
 const repl={code:esc(c.code),title:esc(c.title),css,notes:books,data:js(catalog)+',courseId='+js(c.id),js:asset('player.js')}
 return '<!doctype html>'+asset('player.html').replace(/@(code|title|css|notes|data|js)@/g,(_,x)=>repl[x])
}
function order(items,dur){
 ok(items.length&&items[0].t===0,'First time must be 0')
 let last=-1
 for(const a of items){
   ok(Number.isFinite(a.t)&&a.t>last&&a.t<dur&&a.p!=null,'Missing page or invalid timestamp '+a.t)
   last=a.t
 }
}
async function main(){
 const [mode,input,output]=process.argv.slice(2)
 ok(['film','page','all','check'].includes(mode)&&input&&output,'node scripts/build.cjs film|page|all|check COURSE.json OUTPUT_DIR')
 const root=path.dirname(path.resolve(input)),out=path.resolve(output),c=JSON.parse(read(input))
 ok([c.code,c.title,c.id].every(str)&&c.lessons?.length,'Supply code, title, id and lessons')
 fs.mkdirSync(out,{recursive:true})
 let names=new Set(),total=0
 for(const l of c.lessons){
   ok(str(l.label)&&str(l.name)&&str(l.file)&&/^[^/\\\x00-\x1f]+\.mp4$/i.test(l.file)&&!names.has(l.file.toLowerCase()),'Invalid or duplicate lesson file')
   names.add(l.file.toLowerCase())
   ok(l.sections?.length,'Missing sections')
   const target=path.join(out,l.file),render=!l.existing&&['all','film'].includes(mode)
   if(render)ok(!fs.existsSync(target),'Keep existing movie, choose a fresh output: '+target)
   for(const s of l.sections){
     ok(str(s.title)&&s.p!=null,'Missing title or page')
     if(mode!=='film'){ok(str(s.notes),'Missing notes: '+s.title);notes(s.notes)}
     if(render){
       ok(s.steps?.length,'Missing steps')
       for(const step of s.steps){
         ok(str(step.label)&&str(step.caption)&&!/[\r\n]/.test(step.caption),'Need a short one-line caption and label')
         if(step.eq)math(step.eq,true)
         if(step.pause!=null)ok(Number.isFinite(step.pause)&&step.pause>=0&&step.pause<=300,'Invalid pause')
         for(const r of [...(step.focus||[]),...(step.mask||[])])ok(r.length===4&&r.every(x=>Number.isFinite(x)&&x>=0)&&r[0]+r[2]<=1&&r[1]+r[3]<=1,'Bad slide rectangle')
       }
     }
   }
 }
 for(const l of c.lessons){
   const target=path.join(out,l.file)
   if(!l.existing&&['all','film'].includes(mode)){
     const tmp=fs.mkdtempSync(path.join(out,'.render-')),temp=path.join(tmp,'ready.mp4')
     try{
       await require('./film.cjs')(c,l,root,temp)
       l.dur=inspect(temp);fs.copyFileSync(temp,target,fs.constants.COPYFILE_EXCL)
     }finally{fs.rmSync(tmp,{recursive:true,force:true})}
   }else l.dur=inspect(target)
   order(l.sections,l.dur)
   if(l.slides)order(l.slides,l.dur)
   for(let j=0;j<l.sections.length;j++){
     const s=l.sections[j];let t=s.t-.001
     for(const a of s.steps||[]){ok(Number.isFinite(a.t)&&a.t>t&&a.t>=s.t&&a.t<(l.sections[j+1]?.t??l.dur),'Invalid cue: '+a.label);t=a.t}
   }
   total+=l.dur;console.log(l.file,l.dur.toFixed(2)+'s',l.sections.length+' sections')
 }
 const write=(name,data)=>fs.writeFileSync(path.join(out,name),data,{flag:'wx'})
 if(['all','film'].includes(mode)){
   const timeline=structuredClone(c)
   for(const l of timeline.lessons)for(const s of l.sections){
     for(const f of s.figures||[])f.src=path.relative(out,path.resolve(root,f.src))
     delete s.slide
     for(const a of s.steps||[]){delete a.audio;delete a.slide;delete a.say}
   }
   write('timeline.json',JSON.stringify(timeline,null,2))
 }
 if(c.maxSeconds!=null)ok(total<=c.maxSeconds,'Over time limit: '+total.toFixed(2)+'s. Edit and rebuild in a new directory.')
 if(mode!=='film'){
   const page=makePage(c,root)
   if(mode==='check')ok(page===read(path.join(out,'index.html')),'Rebuild the page from the final manifest')
   else write('index.html',page)
 }
 console.log('OK',mode,total.toFixed(2)+'s')
}
main().catch(e=>{console.error(e.message);process.exitCode=1})

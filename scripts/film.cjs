'use strict'
const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const {execFileSync:run}=require('node:child_process')
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
const {mathjax}=require('mathjax-full/js/mathjax.js')
const {TeX}=require('mathjax-full/js/input/tex.js')
const {SVG}=require('mathjax-full/js/output/svg.js')
const {liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js')
const {RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js')
const {AllPackages}=require('mathjax-full/js/input/tex/AllPackages.js')
const adapter=liteAdaptor()
RegisterHTMLHandler(adapter)
const tex=mathjax.document('',{InputJax:new TeX({packages:AllPackages.filter(x=>['base','ams','newcommand','textmacros','boldsymbol'].includes(x))}),OutputJax:new SVG({fontCache:'none'})})
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const font='"Noto Sans CJK SC","Microsoft YaHei","PingFang SC","Heiti TC","Source Han Sans SC","WenQuanYi Micro Hei",sans-serif'
if(process.env.COURSE_FONT)check(GlobalFonts.registerFromPath(process.env.COURSE_FONT,'CourseFace'),'Unreadable COURSE_FONT')
const face=process.env.COURSE_FONT?'"CourseFace",'+font:font
const ink='#12343c',mint='#91e0ce'
async function frame(course,lesson,sec,i,root){
 const cv=createCanvas(1920,1080),ctx=cv.getContext('2d'),step=sec.steps[i]
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function line(s,x,y,w,sz,color=ink,align='left',min=24){
   ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color
   for(;sz>=min;sz--){ctx.font=sz+'px '+face;if(ctx.measureText(s).width<=w){ctx.fillText(s,x,y);return}}
   throw Error('Shorten text or split at sentence boundary: '+s)
 }
 async function math(eq,x,y,w,h,color){
   const markup=adapter.outerHTML(tex.convert(eq,{display:true}))
   check(!/data-mjx-error|data-mml-node="merror"/.test(markup),'Bad TeX: '+eq)
   const fragment=markup.slice(markup.indexOf('<svg'),markup.indexOf('</svg>')+6)
   const [,,mw,mh]=fragment.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number)
   const scale=Math.min(w/mw,h/mh,.062)
   check(scale>=.027,'Split long equation: '+eq)
   const width=Math.ceil(mw*scale),height=Math.ceil(mh*scale)
   const svg=fragment.replace(/width="[^"]+" height="[^"]+"/,'width="'+width*2+'" height="'+height*2+'"').replaceAll('currentColor',color)
   const img=await loadImage(Buffer.from(svg))
   ctx.drawImage(img,x+(w-width)/2,y+(h-height)/2,width,height)
 }
 box(0,0,1920,1080,'#102932');box(0,0,1380,980,'white')
 const slide=step.slide||sec.slide
 if(slide){
   const img=await loadImage(fs.readFileSync(path.resolve(root,slide)))
   const r=Math.min(1356/img.width,956/img.height),w=r*img.width,h=r*img.height,x=(1380-w)/2,y=(980-h)/2
   ctx.drawImage(img,x,y,w,h)
   for(const [a,b,c,d] of step.mask||[])box(x+a*w,y+b*h,c*w,d*h,'#ffffff')
   for(const [a,b,c,d] of step.focus||[]){
     ctx.strokeStyle='#cf770e';ctx.lineWidth=5;ctx.strokeRect(x+a*w,y+b*h,c*w,d*h)
     box(x+a*w,y+b*h,c*w,d*h,'#ffcb441f')
   }
 }else{
   box(0,0,1380,980,'#f7f8f3');box(75,83,90,9,'#0d8474')
   line(sec.en||lesson.name,75,152,1220,38,'#087567')
   line(sec.title,75,255,1220,61)
   line(step.label,75,420,1220,42,'#2a5b5e')
   if(step.eq) await math(step.eq,85,490,1210,240,ink)
   else line(step.caption,690,610,1220,52,ink,'center',32)
   line(lesson.name,75,885,1220,30,'#506e71')
 }
 line(course.code,1416,58,235,30,mint)
 line(lesson.label,1880,58,224,26,'#ffffff','right')
 box(1416,106,462,2,'#36535c')
 line(sec.en||lesson.name,1416,166,465,37,'#ffffff')
 line(sec.title,1416,245,465,31,'#ffda92', 'left',22)
 const start=Math.max(0,i-2)
 for(let j=start;j<=i;j++){
   const s=sec.steps[j],y=321+(j-start)*190
   if(i===j){box(1408,y,482,177,'#1d4149');box(1408,y,7,177,mint)}
   line(s.label,1437,y+35,430,27,mint,'left',21)
   if(s.eq)await math(s.eq,1430,y+59,434,105,'#ffffff')
 }
 line((i+1)+' / '+sec.steps.length,1416,938,150,25,mint)
 line('P. '+sec.p,1870,938,255,25,'#fff','right')
 box(0,980,1920,100,'#071e28')
 line(step.caption,960,1029,1820,44,'#ffffff','center',33)
 return cv.toBuffer('image/png')
}
async function render(course,lesson,root,target){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lesson-'))
 const audio=path.join(tmp,'track.pcm'),fd=fs.openSync(audio,'wx')
 let ticks=0,frames=[],chapters=[],number=0
 const rate=24000,bpt=rate*2/25
 try{
   for(const sec of lesson.sections){
     sec.t=ticks/25
     for(let i=0;i<sec.steps.length;i++){
       const step=sec.steps[i]
       check(step.audio,'Missing audio for '+step.label+' — run voice.py or attach a recording')
       step.t=ticks/25
       const pcm=run('ffmpeg',['-nostdin','-v','error','-i',path.resolve(root,step.audio),'-ac','1','-ar',String(rate),'-f','s16le','-'],{maxBuffer:16e6})
       check(pcm.length>.12*rate*2&&pcm.some(x=>x!==0),'Empty audio for '+step.label)
       const count=Math.ceil(pcm.length/bpt)+Math.ceil((step.pause??.32)*25)
       fs.writeFileSync(fd,pcm);fs.writeFileSync(fd,Buffer.alloc(count*bpt-pcm.length))
       const name='frame-'+(++number)+'.png'
       fs.writeFileSync(path.join(tmp,name),await frame(course,lesson,sec,i,root))
       frames.push('file '+name+'\nduration '+(count/25))
       ticks+=count
     }
     const title=sec.title.replace(/[\\;#=]/g,s=>'\\'+s).replace(/[\r\n]/g,' ')
     chapters.push('[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round(sec.t*1000)+'\nEND='+ticks*40+'\nTITLE='+title)
   }
   frames.push('file frame-'+number+'.png')
   fs.writeFileSync(path.join(tmp,'frames.txt'),frames.join('\n')+'\n')
   fs.writeFileSync(path.join(tmp,'chapters.txt'),';FFMETADATA1\n'+chapters.join('\n')+'\n')
   run('ffmpeg',['-nostdin','-v','error','-n','-f','concat','-i','frames.txt','-f','s16le','-ar',String(rate),'-ac','1','-i',audio,'-f','ffmetadata','-i','chapters.txt','-map','0:v','-map','1:a','-map_chapters','2','-c:v','libx264','-preset','veryfast','-crf','15','-threads','4','-pix_fmt','yuv420p','-bf','0','-g','10','-fps_mode','vfr','-c:a','aac','-b:a','96k','-movflags','+faststart',target],{cwd:tmp})
 }finally{fs.closeSync(fd);fs.rmSync(tmp,{recursive:true,force:true})}
}
module.exports=render

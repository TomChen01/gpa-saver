'use strict'
const fs=require('node:fs'),path=require('node:path'),katex=require('katex')
const read=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
const str=x=>typeof x==='string'&&x.trim().length>0
const ok=(test,msg)=>{if(!test)throw Error(msg)}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const math=(tex,displayMode)=>{const html=katex.renderToString(tex,{displayMode,output:'html',trust:false,strict:'error',maxSize:20});return displayMode?'<div class="equation">'+html+'</div>':html}
function notes(source){
 ok(str(source),'Missing text')
 return source.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>{
   if(t.startsWith('$$')&&t.endsWith('$$'))return math(t.slice(2,-2),true)
   const parts=t.split('$')
   ok(parts.length%2===1,'Unpaired $ in notes: '+t)
   return '<p>'+parts.map((s,i)=>i%2?math(s,false):esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')).join('')+'</p>'
 }).join('')
}
function styles(){
 const dist=path.dirname(require.resolve('katex'))
 const css=read(path.join(dist,'katex.min.css')).replace(/src:url\(fonts\/([^)]+\.woff2)\)[^}]+/g,(_,f)=>'src:url(data:font/woff2;base64,'+b64(path.join(dist,'fonts',f))+') format("woff2")')
 ok(!css.includes('url(fonts/'),'KaTeX fonts missing')
 return '/* '+read(path.join(dist,'../LICENSE'))+' */\n'+css
}
module.exports={ok,str,esc,notes,math,styles}

'use strict'
const $=id=>document.getElementById(id),v=$('video'),books=[...document.querySelectorAll('.book')],reader=$('reader'),key='course-video.'+courseId,files={}
let saveData={};try{saveData=JSON.parse(localStorage.getItem(key))||{}}catch{}
let pos=saveData.pos||{},id=-1,cur,slide=-1,idx=-1,articles,ready=false,pending=0,seq=0,last=0
const time=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':'),icon=(d,fill=false)=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'
const skip=sign=>'<svg width="24" height="24" viewBox="0 0 24 24"><path transform="translate(12 12) scale('+sign+',1) translate(-12 -12)" d="M15 5H10a8.5 8.5 0 1 0 9 4M11 2l4 3-4 3" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"/><text x="11.8" y="17.6" fill="currentColor" text-anchor="middle" font-size="10" font-weight="600">10</text></svg>'
$('back').innerHTML=skip(-1);$('forward').innerHTML=skip(1)
$('full').innerHTML=icon('M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15')
function showPlay(){ $('play').innerHTML=v.paused?icon('M6 4L20 12L6 20Z',true):icon('M6 4H9V20H6ZM15 4H18V20H15Z',true)}
function vol(){let x=v.muted?0:v.volume;$('volume').value=x;$('volume').style.setProperty('--pct',100*x+'%');$('mute').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(x?'M16 9Q19 12 16 15M19 6Q25 12 19 18':'M16 10L21 15M21 10L16 15'))}
function store(){if(id<0)return;if(ready)pos[cur.file]=v.ended?0:v.currentTime;try{localStorage.setItem(key,JSON.stringify({file:cur.file,pos,rate:+$('speed').value,auto:$('auto').checked,volume:v.volume,muted:v.muted}))}catch{}}
function options(sel,list){sel.replaceChildren(...list.map((s,i)=>new Option(s,i)))}
function focusNote(){if(idx<0)return;reader.scrollTop+=articles[idx].getBoundingClientRect().top-reader.getBoundingClientRect().top}
function sync(t){$('now').textContent=time(t);$('seek').value=t;$('seek').style.setProperty('--pct',Math.min(t/cur.dur*100,100)+'%')
 let s=Math.max(0,cur.slides.findLastIndex(p=>p.t<=t+.002)),n=Math.max(0,cur.index.findLastIndex(p=>p.t<=t+.002))
 if(s!==slide){slide=s;$('before').disabled=!s;$('after').disabled=s===cur.slides.length-1;$('page').value=s}
 if(n!==idx){if(idx>=0)articles[idx].classList.remove('current');idx=n;articles[idx].classList.add('current');$('outline').value=n;if($('follow').checked)focusNote()}
}
function start(){v.play().catch(()=>showPlay())}
function jump(t,play=false){let x=Math.max(0,Math.min(t,cur.dur-.01));if(ready)v.currentTime=x;else pending=x;sync(x);if(play)start()}
function page(n){if(cur.slides[n])jump(cur.slides[n].t+.08)}
function choose(n,play=false){
 if(!course[n])return;store();ready=false;v.pause();id=n;cur=course[n];let token=++seq;slide=idx=-1;pending=+pos[cur.file]||0;if(pending>=cur.dur-1)pending=0
 books.forEach((b,i)=>{b.hidden=i!==id;$('nav').children[i].classList.toggle('active',i===id);b.querySelector('.current')?.classList.remove('current')})
 let tab=$('nav').children[id];$('nav').scrollLeft=tab.offsetLeft-$('nav').offsetLeft-16
 articles=books[id].children;reader.scrollTop=0;$('tag').textContent=cur.label;$('title').textContent=cur.name;$('dur').textContent=time(Math.round(cur.dur));$('seek').max=cur.dur;$('err').hidden=true
 let next=course[id+1];$('next').disabled=!next;$('next').textContent=next?'下一讲　'+next.label+' · '+next.name+'  ›':''
 options($('page'),cur.slides.map(p=>p.k+'　·　第 '+p.p+' 页　'+time(p.t)))
 options($('outline'),cur.index.map(p=>time(p.t)+'　'+p.title))
 v.onloadedmetadata=()=>{if(token!==seq)return;v.playbackRate=+$('speed').value;if(pending>0)v.currentTime=pending;ready=true;sync(pending);store()}
 v.src=files[cur.file]||encodeURIComponent(cur.file);v.load();v.playbackRate=+$('speed').value;sync(pending);if(!$('follow').checked)focusNote();if(play)start()
}
course.forEach((c,i)=>{let b=document.createElement('button');b.textContent=c.label;b.title=c.name;b.onclick=()=>choose(i,!v.paused);$('nav').appendChild(b)})
for(const x of [.75,1,1.1,1.25,1.5,1.75,2,2.5,3])$('speed').add(new Option(x+'×',x))
$('speed').value=saveData.rate||1;$('auto').checked=!!saveData.auto;v.volume=saveData.volume??1;v.muted=!!saveData.muted
$('speed').onchange=()=>{v.playbackRate=+$('speed').value;store()};$('auto').onchange=store
$('play').onclick=v.onclick=()=>v.paused?start():v.pause()
$('back').onclick=()=>jump(v.currentTime-10);$('forward').onclick=()=>jump(v.currentTime+10)
$('mute').onclick=()=>{if(!v.volume){v.volume=.8;v.muted=false}else v.muted=!v.muted}
$('volume').oninput=e=>{v.muted=false;v.volume=+e.target.value};v.onvolumechange=()=>{vol();store()}
$('seek').oninput=e=>jump(+e.target.value);$('seek').onchange=store
$('page').onchange=e=>page(+e.target.value);$('before').onclick=()=>page(slide-1);$('after').onclick=()=>page(slide+1);$('next').onclick=()=>choose(id+1,true)
$('follow').onchange=()=>{if($('follow').checked)focusNote()}
for(let ev of ['wheel','touchmove','keydown'])reader.addEventListener(ev,e=>{if(ev!=='keydown'||['ArrowUp','ArrowDown','PageUp','PageDown','End','Home'].includes(e.key))$('follow').checked=false},{passive:true})
reader.addEventListener('pointerdown',e=>{if(e.target===reader)$('follow').checked=false})
$('outline').onchange=e=>{jump(cur.index[+e.target.value].t+.08);focusNote()}
reader.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-t'))jump(+b.dataset.t+.08,true)
 if(b.hasAttribute('data-fig')){let im=b.querySelector('img');$('large').src=im.src;$('caption').textContent=$('large').alt=im.alt;$('jumpto').onclick=()=>{$('zoom').close();jump(+b.dataset.fig+.08,true)};$('zoom').showModal()}}
$('close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()}
$('full').onclick=async()=>{let box=$('player');if(document.fullscreenElement)return document.exitFullscreen();if(box.classList.contains('wide'))return box.classList.remove('wide');try{await box.requestFullscreen()}catch{box.classList.add('wide')}}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('player').classList.remove('wide');if(e.altKey||e.metaKey||e.ctrlKey||$('zoom').open||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(v.currentTime+(e.key==='ArrowRight'?10:-10))}})
v.ontimeupdate=()=>{if(!ready)return;sync(v.currentTime);if(Date.now()-last>1000){store();last=Date.now()}}
v.onplay=showPlay;v.onpause=()=>{showPlay();if(ready)store()};v.onseeked=()=>{if(ready){sync(v.currentTime);store()}}
v.onended=()=>{store();if($('auto').checked&&id+1<course.length)choose(id+1,true)}
v.onerror=()=>{$('err').hidden=false}
$('pick').onchange=e=>{for(let f of e.target.files)files[f.name]=URL.createObjectURL(f);if(files[cur.file])choose(id)}
window.addEventListener('pagehide',store);document.addEventListener('visibilitychange',store)
choose(Math.max(0,course.findIndex(c=>c.file===saveData.file)));showPlay();vol();v.controls=false

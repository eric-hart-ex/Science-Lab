// Shared Science-Lab player. No local recording leaves this browser.
(()=>{
 const base=new URL('.',document.currentScript.src)
 const host=document.createElement('div')
 document.body.append(host)
 const ui=host.attachShadow({mode:'open'})
 ui.innerHTML=`<style>
 :host{position:fixed;right:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:9999;color:#eef8ff;font:14px/1.6 system-ui,sans-serif}
 button,label{background:#122940;border:1px solid #3a6175;color:#a6f5e3;border-radius:20px;padding:7px 13px;font:inherit;cursor:pointer}
 button:hover,label:hover{border-color:#86f1d6}#panel{position:absolute;bottom:48px;right:0;width:min(265px,80vw);background:#0b1c31fa;border:1px solid #365772;padding:15px;border-radius:15px;box-shadow:0 12px 35px #02091177}
 .row{display:flex;align-items:center;justify-content:space-between;gap:8px}input{width:100%;margin:12px 0;accent-color:#74e9cf}small{display:block;color:#a9bfd5;overflow-wrap:anywhere;margin:8px 0}#main{box-shadow:0 4px 15px #04122677}#close{padding:1px 9px}#toggle{background:#75e5ce;color:#092031}
 @media(max-width:600px){:host{bottom:8px;right:8px}#main{font-size:12px;padding:5px 9px}}
 </style><div id="panel" hidden><div class="row"><strong>背景音乐 · 顺序循环</strong><button id="close" aria-label="收起">×</button></div><small id="name">正在加载</small>
 <div class="row"><button id="toggle">播放</button><button id="choose">选择音乐</button></div>
 <div class="row" style="margin:10px 0"><button id="default">从首曲播放</button><button id="next">下一首</button></div><input id="file" type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a" hidden>
 <div class="row"><span>音量</span><output id="vol"></output></div><input id="volume" type="range" min="0" max="100" aria-label="背景音乐音量">
 <small id="note">本地音乐仅保存在当前浏览器。</small></div>
 <button id="main" aria-expanded="false" aria-label="背景音乐设置">♫ 音乐</button>`
 const el=id=>ui.getElementById(id),key='ScienceLab.audio.v1.',player=new Audio()
 function read(k,d){try{return localStorage.getItem(key+k)??d}catch{return d}}
 function save(k,v){try{localStorage.setItem(key+k,v)}catch{}}
 let enabled=true,waiting=false,ready=false,url='',ticket=0,stamp=0
 const songs=[['first.m4a','一生何求 — 温兆伦'],['background.mp3','借漫天的雪 · DJEva版 — 张太保']]
 let index=0,local=false
 function position(){try{const p=JSON.parse(sessionStorage.getItem(key+'queue2'));if(p&&[0,1].includes(p.index)&&Number.isFinite(p.time))return p}catch{}return {index:0,time:0}}
 function persist(t){try{sessionStorage.setItem(key+'queue2',JSON.stringify({index,time:t}))}catch{}}
 player.loop=false
 player.preload='auto';player.autoplay=true
 function display(){
 el('main').textContent=!ready?'♫ 选音乐':waiting?'♫ 点击页面开启音乐':player.paused?'♫ 已暂停':'♫ 播放中'
 el('toggle').textContent=player.paused?'播放':'暂停'
 }
 function open(on){el('panel').hidden=!on;el('main').setAttribute('aria-expanded',String(on))}
 function volume(){player.volume=Number(el('volume').value)/100;el('vol').textContent=el('volume').value+'%'}
 el('volume').value=Number(read('volume','18'))||18;volume()
 el('volume').oninput=()=>{volume();save('volume',el('volume').value)}
 function dbFile(file){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('ScienceLabAudio',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('tracks')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{
 const db=req.result,tx=db.transaction('tracks',file?'readwrite':'readonly'),store=tx.objectStore('tracks')
 const job=file?store.put(file,'bg'):store.get('bg')
 tx.oncomplete=()=>{db.close();resolve(job.result)}
 tx.onabort=()=>{db.close();reject(tx.error)}
 }
 })
 }
 function remember(){if(ready&&Number.isFinite(player.currentTime))local?save('time',player.currentTime):persist(player.currentTime)}
 async function play(){
 if(!enabled||!ready)return
 waiting=false
 try{await player.play()}catch(err){
 if(err.name==='AbortError')return
 waiting=err.name==='NotAllowedError'
 if(!waiting)el('note').textContent='无法播放此格式，请换一首 MP3 或 WAV。'
 }
 display()
 }
 function source(file,resume){
 player.pause();player.autoplay=enabled
 if(url)URL.revokeObjectURL(url)
 url=file?URL.createObjectURL(file):''
 local=!!file;player.loop=local
 const offset=resume?(local?Number(read('time','0')):position().time):0
 if(!local)persist(offset)
 el('name').textContent=file?.name||((index+1)+' / 2　'+songs[index][1])
 player.src=url||new URL(songs[index][0],base).href;ready=true
 player.onloadedmetadata=()=>{if(resume&&player.duration>0)player.currentTime=offset%player.duration}
 display();play()
 }
 el('file').onchange=()=>{
 const file=el('file').files[0];if(!file)return
 ticket++;enabled=true;save('time',0);source(file,false)
 save('track','local');dbFile(file).then(()=>el('note').textContent='已保存在此浏览器，切换专题可续播。').catch(()=>el('note').textContent='浏览器未允许保存，本次仅在当前页播放。')
 el('file').value=''
 }
 el('choose').onclick=()=>el('file').click()
 el('toggle').onclick=()=>{
 if(!ready){el('file').click();return}
 enabled=player.paused;player.autoplay=enabled
 if(enabled)play();else{waiting=false;player.pause();remember();display()}
 }
 el('main').onclick=()=>{if(waiting)play();open(el('panel').hidden)}
 el('close').onclick=()=>open(false)
 document.addEventListener('click',e=>{if(!e.composedPath().includes(host)){open(false);if(waiting)play()}})
 for(const event of ['pointerdown','pointerup','touchend'])document.addEventListener(event,e=>{if(waiting&&!e.composedPath().includes(host))play()},{capture:true,passive:true})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false);else if(waiting&&!e.repeat)play()})
 player.onplaying=()=>{waiting=false;display()}
 player.onpause=display
 player.ontimeupdate=()=>{if(Date.now()-stamp>2000){remember();stamp=Date.now()}}
 window.addEventListener('pagehide',()=>{remember();player.pause()})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 document.addEventListener('fullscreenchange',()=>{const f=document.fullscreenElement;if(f&&!f.contains(host))f.append(host);else if(!f)document.body.append(host)})
 function switchSong(n){
 ticket++;index=n;enabled=true;save('track','default')
 el('note').textContent='两首顺序循环，切换专题继续播放。';source(null,false)
 }
 el('default').onclick=()=>switchSong(0)
 el('next').onclick=()=>switchSong(local?0:1-index)
 player.onended=()=>{if(!local&&enabled)switchSong(1-index)}
 async function init(){
 index=position().index
 
 const token=ticket
 const file=read('track','default')==='local'?await dbFile().catch(()=>null):null
 if(token===ticket)source(file,true)
 }
 init()
})()
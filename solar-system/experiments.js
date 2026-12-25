// Interactive experiments share the V1 clock, ephemeris and selected planet.
;(()=>{
const panel=$('work'),main=document.querySelector('main'),bar=$('modules'),clock=$('timePanel'),parent=clock.parentNode
let tab=0,tick=-Infinity,paint=()=>{},action=()=>{},pid=3
const planets=bodies.slice(1,9),val=id=>+V(id),html=(id,s)=>$(id).innerHTML=s
const opt=(v,l)=>'<option value="'+v+'">'+l+'</option>'
const pick=(id,ids)=>'<select aria-label="选择天体" id="'+id+'">'+ids.map(i=>opt(i,bodies[i][0])).join('')+'</select>'
const grid=(title,desc,controls)=>'<div class="cells"><div><h2>'+title+'</h2><p>'+desc+'</p><canvas id="plot" width="840" height="510"></canvas></div><div>'+controls+'<div class="box" id="answer"></div></div></div>'
const facts=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const num=(x,n=2)=>Number(x).toLocaleString('zh-CN',{maximumFractionDigits:n})
function pen(){
 let c=$('plot').getContext('2d');c.clearRect(0,0,840,510)
 for(let j=1;j<150;j++)dot2(c,j*137%840,j*j*23%510,.8,'#87a5d755')
 function stroke(points,color='#53759a',w=1.5,fill=''){c.beginPath();for(let p of points)c.lineTo(...p);if(fill){c.closePath();c.fillStyle=fill;c.fill()}c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 function label(x,y,t,col='#dbeaff',size=21,align='center'){c.fillStyle=col;c.textAlign=align;c.font=size+'px system-ui';c.fillText(t,x,y)}
 return {c,stroke,label}
}
const wrap=a=>(a%T+T)%T
function ecc(M,e){let u=wrap(M),E=e>.8?Math.PI:u;for(let j=0;j<14;j++)E-=(E-e*sin(E)-u)/(1-e*cos(E));return E}
function kepler(){
 panel.innerHTML=grid('01　同样的时间，走过多远？','太阳位于左焦点。青色和金色扇区各从近日点、远日点开始，覆盖相同时间。','<div class="tools">'+pick('kep',[1,2,3,4,5,6,7,8,9])+'<button id="ellipse">高偏心率 0.8</button><button id="circle">正圆</button></div><label>半长轴 a（AU） <input id="axis" type="number" min=".1" max="100" step="any"></label> <button id="build">创建自定义行星</button><div class="row"><label for="ecc">偏心率 e</label><b id="ev"></b></div><input type="range" id="ecc" min="0" max=".9" step=".0001"><label>每段天数 <select id="interval">'+[5,10,30,60].map(n=>opt(n,n+' 天')).join('')+'</select></label> <button id="peri">回近日点</button>')+'<p>第一定律 · 轨道是椭圆，太阳在焦点之一。第二定律 · 相同时间扫过相同面积。第三定律 · 忽略行星质量，T² = a³（年、AU）。日距和速度按理想二体轨道计算。</p><small>此处为独立教学轨道，借用下方时钟的时间差。更改参数后从近日点出发。短周期轨道的扇区最多画半圈，避免重叠。1 AU ≈ 1.496 亿公里。</small>'
 let epoch=time,a,e
 function apply(){a=clamp(val('axis')||1,.1,100);$('axis').value=a;e=val('ecc');epoch=time}
 function preset(){let i=val('kep');select(i);$('axis').value=bodies[i][13];$('ecc').value=fix(states[i].e,4);apply()}
 $('kep').value=selected||3;preset();$('kep').onchange=preset;$('interval').value=30
 $('build').onclick=apply;$('ecc').oninput=apply;$('peri').onclick=()=>epoch=time
 $('ellipse').onclick=()=>{$('ecc').value=.8;apply()};$('circle').onclick=()=>{$('ecc').value=0;apply()}
 paint=()=>{
 const {c,stroke,label}=pen(),b=a*sqrt(1-e*e),P=365.256*a**1.5,dt=min(val('interval'),P/2),M=T*(time-epoch)/day/P,E=ecc(M,e),r=a*(1-e*cos(E)),s=min(300,192*a/b),x=420-s*e,pt=u=>[420-s*cos(u),255+s*b/a*sin(u)]
 stroke(Array.from({length:301},(_,i)=>pt(i*T/300)),'#819bc3',2)
 stroke([[420-s,255],[420+s,255]]);stroke([[420,255],[420,255-s*b/a]])
 function area(start,color){
 let points=Array.from({length:201},(_,i)=>pt(ecc(start+T*dt*i/(P*200),e)))
 stroke([[x,255],...points],color,2,color+'42')
 return points.slice(1).reduce((sum,p,i)=>sum+hypot(p[0]-points[i][0],p[1]-points[i][1]),0)*a/s
 }
 let near=area(0,'#71e6cf'),far=area(Math.PI,'#ffc177')
 dot2(c,x,255,13,'#ffb849');dot2(c,840-x,255,4,'#eee')
 label(x,227,e?'太阳':'太阳 · 两焦点重合','#ffbf6a');if(e>.1)label(840-x,290,'焦点二')
 label(420-s-28,309,'近日点','#71e6cf');label(420+s+28,309,'远日点','#ffc177')
 dot2(c,...pt(E),9,'#fff')
 label(420,36,'a = '+num(a,4)+' AU    ·    b = '+num(b,4)+' AU')
 label(420,486,'T = '+num(P,2)+' 天    ·    当前日距 '+num(r,4)+' AU')
 put('ev',fix(e,4))
 html('answer','<strong>'+num(P/365.256,4)+' 年 / 圈</strong><p>近 '+num(a*(1-e),4)+' AU　远 '+num(a*(1+e),4)+' AU<br>当前速度 '+num(29.7847*sqrt(2/r-1/a))+' km/s</p>各取 '+num(dt,3)+' 天，扫过面积均为 <b>'+num(Math.PI*a*b*dt/P,6)+' AU²</b><p>近端弧长约 '+num(near,5)+' AU<br>远端弧长约 '+num(far,5)+' AU</p>')
 }
}
function travelDuration(sec){return sec<60?num(sec)+' 秒':sec<86400?Math.floor(sec/3600)+' 时 '+Math.floor(sec%3600/60)+' 分 '+Math.floor(sec%60)+' 秒':sec<31557600?num(sec/86400)+' 天':num(sec/31557600)+' 年'}
function light(){
 panel.innerHTML=grid('02　从太阳出发','点击太阳发射。用 24 秒回放一次到海王星的旅程。各行星以发射瞬间的日距排列。','<label>旅行速度 <select id="velocity">'+[[5/3600,'步行 · 5 km/h'],[100/3600,'汽车 · 100 km/h'],[.25,'客机 · 900 km/h'],[7.9,'第一宇宙速度 · 7.9 km/s'],[17,'旅行者 1 号参考 · 17 km/s'],[2997.92458,'1% 光速'],[29979.2458,'10% 光速'],[299792.458,'光速']].map(x=>opt(...x)).join('')+'</select></label><div class="tools"><button id="launch">重新发射</button><button id="hold">暂停旅程</button></div><label>已走距离</label><input id="progress" type="range" min="0" max="10000" value="0">')+'<small>按固定距离、匀速直线计算，不模拟引力、加速与绕行。画面为线性距离轴，内行星标注上下错开。发射后调整时钟不会改变本次距离。</small>'
 let fraction=0,last=0,active=true,dist=[],launchDate
 function reset(){fraction=0;last=performance.now();active=true;dist=states.slice(1,9).map(s=>len(s.p)*AU);launchDate=stamp(time);put('hold','暂停旅程')}
 $('velocity').value='299792.458';$('launch').onclick=reset;$('velocity').onchange=reset
 $('plot').onclick=e=>{let b=$('plot').getBoundingClientRect();if((e.clientX-b.left)/b.width<.13)reset()}
 $('hold').onclick=()=>{if(fraction>=1)return reset();active=!active;last=performance.now();put('hold',active?'暂停旅程':'继续旅程')}
 $('progress').oninput=()=>{fraction=val('progress')/10000;active=false;put('hold','继续旅程')}
 reset()
 paint=now=>{
 if(active){fraction=clamp(fraction+max(0,now-last)/24000,0,1);if(fraction===1){active=false;put('hold','再来一次')}}last=now;$('progress').value=fraction*10000
 let {c,stroke,label}=pen(),speed=val('velocity'),maxD=dist[7],end=60+720*fraction
 label(420,50,'已旅行 '+travelDuration(maxD*fraction/speed),'#ffc576',26)
 stroke([[60,250],[780,250]]);stroke([[60,250],[end,250]],'#ffca74',5)
 sphere(c,60,250,24,0)
 let rows=''
 dist.forEach((v,j)=>{let x=60+720*v/maxD,y=105+j%4*78,jx=j<4?102:x+25,arr=v<=maxD*fraction
 stroke([[x,250],[jx,y]],arr?'#70e1c4':'#3e5b7c')
 sphere(c,jx,y,10,j+1);label(jx,y+32,planets[j][0],arr?'#70e1c4':'#aac0d7')
 rows+='<div class="row '+(arr?'arrival':'')+'"><span>'+(arr?'● ':'○ ')+planets[j][0]+'</span><span>'+travelDuration(v/speed)+'</span></div>'
 })
 dot2(c,end,250,7,'white');label(420,455,num(maxD*fraction/1e8,3)+' 亿公里 · '+num(fraction*100)+'%')
 html('answer','<small>快照 '+launchDate+'　北京</small>'+rows)
 }
}
const stamp=t=>new Date(t+tz).toISOString().slice(0,16).replace('T',' ')
function age(){
 panel.innerHTML='<h2>03　如果用行星公转来记年龄</h2><div class="tools"><label>出生日期 <input id="birth" type="date" min="1800-01-01" value="1996-01-01"></label><button id="birthday">查看出生当天的太阳系</button><button id="today">以今天为准</button></div><div id="years" class="age"></div><small>年龄按出生日期北京时间零点至模拟时刻计算。下次生日按平均恒星公转周期累加，并非公历周年或精确轨道回归。日期仅在本页计算。</small>'
 let birth=()=>Date.parse(V('birth')+'T00:00:00+08:00')
 $('birthday').onclick=()=>{let t=birth();if(t>=low&&t<=high){jump(t);overview(90);experiment(1);openLab(0)}}
 $('today').onclick=()=>jump(Date.now())
 paint=()=>{let t=birth(),n=(time-t)/day
 $('birthday').disabled=!(t>=low&&t<=high)
 if(!Number.isFinite(t)||t<low||n<0)return put('years','请检查日期，出生日期应在 1800 年之后且不晚于模拟时刻。')
 html('years','<p>截至 '+stamp(time)+'，已度过 <strong>'+num(n,1)+'</strong> 个地球日。</p>'+facts(['行星','当地年长（天）','已转圈数 / 当地年龄','下次行星生日（北京）'],planets.map(b=>[b[0],num(b[10],3),fix(n/b[10],4),stamp(t+(Math.floor(n/b[10])+1)*day*b[10])])))
 }
}

function seasons(){
 panel.innerHTML=grid('04　自转轴和季节','左侧光线来自太阳。白线是自转轴，青线是赤道，金点是太阳直射点。改变倾角，观察极昼和极夜。',pick('seasonP',[1,2,3,4,5,6,7,8])+'<div class="tools" id="presets">'+[0,23.44,45,90,177].map(n=>'<button>'+n+'°</button>').join('')+'</div><div class="row"><label for="ob">自转轴倾角</label><b id="obv"></b></div><input id="ob" type="range" min="0" max="180" step=".01"><div class="row"><label for="latitude">观测纬度</label><b id="lv"></b></div><input id="latitude" type="range" min="-90" max="90" value="39.9" step=".1"><div class="tools"><button id="real">按星历</button><button id="marsYear">地球换火星轨道</button></div><label>季节相位 · 从北半球春分算起</label><input id="seasonPhase" type="range" min="0" max="360" step=".1">')+'<p id="seasonInfo"></p><small>日照按平行光和球体计算，单位为一个自转周期的受光占比，忽略大气、地形与公转期间的变化。四季描述天文分段，不等同气候。以自转角动量所指半球为北，逆转行星的北极约定可能与地理命名不同。</small>'
 let real=true,mars=false,start=time,phase=0
 function set(){pid=val('seasonP');select(pid);$('ob').value=bodies[pid][11];real=true;mars=false}
 $('seasonP').value=selected>0&&selected<9?selected:3;set()
 $('seasonP').onchange=set;$('real').onclick=set
 $('presets').onclick=e=>{if(e.target.tagName==='BUTTON')$('ob').value=parseFloat(e.target.textContent)}
 $('marsYear').onclick=()=>{$('seasonP').value=3;set();real=false;mars=true;start=time;phase=0}
 $('seasonPhase').oninput=()=>{real=false;phase=val('seasonPhase');start=time;setPlaying(false)}
 paint=()=>{
 const ob=val('ob'),lat=val('latitude'),period=bodies[mars?4:pid][10],s=states[pid]
 let lon
 if(real){
 let pole=A.RotationAxis(bodies[pid][1],new Date(time)),axis=mul(vec(A.RotateVector(rot,pole.north)),bodies[pid][9]<0?-1:1)
 let sun=mul(unit(s.p),-1),normal=unit(cross(s.p,s.v)),tangent=cross(normal,sun)
 lon=wrap(atan2(dot(axis,sun),dot(axis,tangent)))/rad
 }else lon=wrap((phase+360*(time-start)/day/period)*rad)/rad
 if(document.activeElement!==$('seasonPhase')||playing)$('seasonPhase').value=lon
 let dec=Math.asin(sin(ob*rad)*sin(lon*rad)),phi=lat*rad,U=sin(phi)*sin(dec),B=cos(phi)*cos(dec)
 let f=abs(B)<1e-10?abs(U)<1e-10?.5:U>0?1:0:acos(clamp(-U/B,-1,1))/Math.PI
 const {c,stroke,label}=pen(),x=445,y=250,r=168,ang=ob*rad
 label(425,40,'直射纬度 '+fix(dec/rad)+'°　·　季节相位 '+fix(lon,1)+'°')
 for(let j=0;j<5;j++){let Y=135+j*52;stroke([[36,Y],[245,Y],[231,Y-8],[245,Y],[231,Y+8]],'#fbc774',2)}
 dot2(c,x,y,r,'#14283d');c.save();c.beginPath();c.arc(x,y,r,0,T);c.clip();c.fillStyle=bodies[pid][2];c.fillRect(x-r,y-r,r,2*r);c.restore()
 // Project the spin axis onto the Sun–orbit-normal plane.
 const nx=-sin(dec),ny=-cos(ang),nz=sin(ang)*cos(lon*rad),ex=-ny,ey=nx,H=hypot(ex,ey)
 function parallel(p,col){
 let list=[]
 for(let j=0;j<=144;j++){let t=T*j/144,cosP=cos(p),sinP=sin(p)
 let dx=H<1e-8?cos(t):ex/H*cos(t)-nx/H*nz*sin(t),dy=H<1e-8?sin(t):ey/H*cos(t)-ny/H*nz*sin(t)
 list.push([x+r*(nx*sinP+cosP*dx),y+r*(ny*sinP+cosP*dy)])}
 stroke(list,col,2)
 }
 parallel(0,'#50ffe0');parallel(phi,'#ffb35f')
 stroke([[x-205,y],[x+205,y]],'#a7bbd9',1)
 stroke([[x-195*nx,y-195*ny],[x+195*nx,y+195*ny]],'white',3)
 label(x+201*nx,y+201*ny+7,'N')
 dot2(c,x-r,y,8,'#ffe36f');label(420,485,'白昼 '+fix(f*100,1)+'%　　黑夜 '+fix(100-f*100,1)+'%','#84eed7')
 put('obv',ob+'°');put('lv',lat+'°')
 let j=Math.floor(lon/90)%4
 html('answer','<strong>'+(f===1?'极昼':f===0?'极夜':'白昼 '+fix(f*100,1)+'%')+'</strong><p>'+(ob===0||ob===180?'无倾角导致的四季变化':'北半球 · '+'春夏秋冬'[j]+'　南半球 · '+'秋冬春夏'[j])+'</p>一年约 '+num(period)+' 天　'+(pid===3?'约 '+fix(f*24,1)+' 小时日照':''))
 put('seasonInfo',(mars?'换轨实验 · 按火星平均年长，四等分每季约 172 天。':real?'星历相位 · 使用所选行星的自转轴和日心位置。':'教学相位 · 按平均角速度运行。')+' 橙线是观测纬圈，水平灰线为轨道面侧投影。'+(ob>90?'自转方向相对公转逆向。':''))
 }
}
const satellites={
 3:[['月球',384400,27.32166]],
 4:[['火卫一',9376,.319],['火卫二',23463,1.263]],
 5:[['木卫一',421800,1.769],['木卫二',671100,3.551],['木卫三',1070400,7.155],['木卫四',1882700,16.689]],
 6:[['土卫二',238000,1.37],['土卫五',527000,4.518],['土卫六',1221870,15.945],['土卫八',3560800,79.32]],
 7:[['天卫五',129900,1.413],['天卫一',191000,2.52],['天卫二',266000,4.144],['天卫三',436000,8.706],['天卫四',584000,13.46]],
 8:[['海卫一',354800,-5.877],['海卫二',5513400,360.14]],
 9:[['冥卫一',19596,6.387],['冥卫三',48694,24.85],['冥卫二',64738,38.2]]
}
function moons(){
 panel.innerHTML=grid('06　行星身边的小世界','俯视卫星轨道。点右侧名称看周期和轨道尺度，负向绕行示范海卫一的逆行。',pick('hostP',Object.keys(satellites))+'<label> <input type="checkbox" id="linear"> 等比例轨道半径</label><div class="tools"><button id="hourly">1 小时 / 秒</button><button id="daily">1 天 / 秒</button></div><div id="satlist" class="tools"></div>')+'<p id="satnote"></p><small>以平均轨道尺度和恒星周期作圆轨道教学演示，初始角度为示意，非实时卫星位置。默认半径开平方压缩，天体大小放大。冥王星系统以主星为相对原点。水星、金星没有已知天然卫星。<a href="https://ssd.jpl.nasa.gov/sats/orbits.html">JPL 卫星资料</a></small>'
 let id=0
 function setup(){pid=val('hostP');select(pid);id=0;html('satlist',satellites[pid].map(([n],i)=>'<button data-s="'+i+'">'+n+'</button>').join(''))}
 $('hostP').value=satellites[selected]?selected:5;setup();$('hostP').onchange=setup
 $('satlist').onclick=e=>{if(e.target.dataset.s!=null)id=+e.target.dataset.s}
 $('hourly').onclick=()=>{$('speed').value=3600;setPlaying(true)}
 $('daily').onclick=()=>{$('speed').value=86400;setPlaying(true)}
 paint=()=>{
 let {c,label}=pen(),list=satellites[pid],R=list.at(-1)[1]
 let radius=d=>C('linear')?d/R*212:36+176*sqrt(d/R)
 let core=C('linear')?min(26,radius(list[0][1])*.6):35
 sphere(c,420,254,core,pid)
 list.forEach(([n,d,p],i)=>{
 let r=radius(d),t=(time/day-10957.5)/p*T+i*2.39,x=420+r*cos(t),y=254-r*sin(t)
 c.beginPath();c.arc(420,254,r,0,T);c.strokeStyle=i===id?'#77e8cd':'#32516e';c.lineWidth=1.5;c.stroke()
 dot2(c,x,y,i===id?8:5,i===id?'#ffcd81':'#dde6f8')
 label(x,y-12,n,i===id?'#ffcd81':'#b9d1f1',18)
 $('satlist').children[i].classList.toggle('active',i===id)
 })
 let [n,d,p]=list[id];html('answer','<strong>'+n+'</strong>　'+(p<0?'逆行':'顺行')+'<p>轨道半长轴约 '+num(d)+' km<br>公转周期约 '+abs(p)+' 天</p>平均轨道速度约 '+fix(T*d/(abs(p)*86400))+' km/s')
 put('satnote',({3:'月球的恒星月约 27.3 天，月相循环约 29.5 天。',4:'火卫一绕火星一圈比火星自转一圈还快。',5:'前三颗伽利略卫星的公转周期接近 1∶2∶4。',6:'土卫六拥有浓厚的大气层。',7:'这些卫星随天王星倾斜的赤道面运行，此处从轨道上方观察。',8:'海卫一相对于海王星自转方向逆行。',9:'冥王星和冥卫一彼此潮汐锁定。'})[pid])
 }
}


function focusBelt(inner){
 $('scale').selectedIndex=0
 $('belt').checked=$('paths').checked=true
 experiment(1);overview(inner?90:45);select(inner?4:9)
 if(inner)goal=1.85
 dirty=true
}
$('farView').onclick=()=>focusBelt(false)
$('beltView').onclick=()=>focusBelt(true)
function openLab(i){
 tab=i
 let detail=i!==0&&i!==5
 panel.hidden=!detail;main.hidden=detail;$('dwarf').hidden=i!==5
 document.querySelector('.lesson').hidden=detail
 Array.from(bar.children).forEach((el,j)=>el.classList.toggle('active',i===j))
 panel.innerHTML='';paint=()=>{}
 if(!states.length)update()
 if(detail){
 panel.after(clock)
 const init=[null,kepler,light,age,seasons,null,moons][i]
 init();paint(performance.now())
 }else{
 parent.append(clock)
 if(i===5)focusBelt(false)
 resize();buttons();dirty=true
 }
}
Array.from(bar.children).forEach((el,i)=>el.onclick=()=>openLab(i))
$('reset').addEventListener('click',()=>openLab(0))
function loop(now){
 if(!panel.hidden&&now-tick>[0,50,32,350,65,0,50][tab]){paint(now);tick=now}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
})()
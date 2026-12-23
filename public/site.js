const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');
 e.target.querySelectorAll('[data-n]').forEach(b=>{const m=b.dataset.n.match(/^(\d+)(\D*)$/);if(still||!m)return;let t0;const f=t=>{t0??=t;const k=Math.min((t-t0)/1400,1);b.textContent=Math.round(m[1]*k)+m[2];if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}),{threshold:.08});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
if(!still&&matchMedia('(hover:hover)').matches)document.querySelectorAll('.tilt').forEach(c=>{
 c.onmousemove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateZ(8px)`};
 c.onmouseleave=()=>c.style.transform=''});
(async()=>{
const cv=document.getElementById('gl');if(!cv)return;
const list=document.getElementById('trips'),D=JSON.parse(document.getElementById('globe-data').textContent),LAND=await(await fetch('/land.json')).json();
const T=D.places;let ry=-.2,rx=.3,goal=null,drag=null;
[...list.children].forEach((b,i)=>b.onclick=()=>{[...list.children].forEach((x,j)=>x.classList.toggle('on',i===j));goal=[-T[i].lon*Math.PI/180,T[i].lat*Math.PI/180*.7]});
if(!window.THREE){cv.remove();return}
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){cv.remove();return}
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(35,1,.1,100);C.position.z=3.7;const G=new THREE.Group();S.add(G);
const v=(la,lo,r=1)=>{la*=Math.PI/180;lo*=Math.PI/180;return new THREE.Vector3(r*Math.cos(la)*Math.sin(lo),r*Math.sin(la),r*Math.cos(la)*Math.cos(lo))};
G.add(new THREE.Mesh(new THREE.SphereGeometry(.985,48,48),new THREE.MeshBasicMaterial({color:0x131d3a})));
const p=[];for(let i=0;i<LAND.length;i+=2)p.push(v(LAND[i]/10,LAND[i+1]/10));
G.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(p),new THREE.PointsMaterial({color:0xd9c49a,size:.017})));
const dot=(la,lo,col,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s,16,16),new THREE.MeshBasicMaterial({color:col}));m.position.copy(v(la,lo,1.01));G.add(m);return m};
const hm=dot(D.home.lat,D.home.lon,0x2fae5a,.035),movers=[];
T.forEach(t=>{dot(t.lat,t.lon,0xee6a1f,.024);const a=v(D.home.lat,D.home.lon),b=v(t.lat,t.lon),m=a.clone().add(b).normalize().multiplyScalar(1+a.distanceTo(b)*.45);
 const c=new THREE.QuadraticBezierCurve3(a,m,b);G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(64)),new THREE.LineBasicMaterial({color:0xee6a1f,transparent:true,opacity:.7})));
 const s=new THREE.Mesh(new THREE.SphereGeometry(.014,8,8),new THREE.MeshBasicMaterial({color:0xffffff}));G.add(s);movers.push([c,s,Math.random()])});
const size=()=>{const w=cv.clientWidth;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,w,false)};size();addEventListener('resize',size);
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];goal=null;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;ry+=(e.clientX-drag[0])*.006;rx=Math.max(-1,Math.min(1,rx+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
(function loop(t){requestAnimationFrame(loop);
 if(goal){ry+=Math.atan2(Math.sin(goal[0]-ry),Math.cos(goal[0]-ry))*.06;rx+=(goal[1]-rx)*.06}else if(!drag&&!still)ry+=.0018;
 G.rotation.set(rx,ry,0);if(!still){hm.scale.setScalar(1+.3*Math.sin(t/300));movers.forEach(([c,s,o])=>s.position.copy(c.getPoint((t/3500+o)%1)))}R.render(S,C)})(0);
})();

// waving flag of Niger, drawn column by column (no library needed)
(()=>{const c=document.getElementById('flag');if(!c)return;const x=c.getContext('2d'),f=document.createElement('canvas');f.width=252;f.height=216;const g=f.getContext('2d');
['#e05206','#fff','#0db02b'].forEach((col,i)=>{g.fillStyle=col;g.fillRect(0,i*72,252,72)});g.fillStyle='#e05206';g.beginPath();g.arc(126,108,31,0,7);g.fill();
const draw=t=>{x.clearRect(0,0,280,260);x.fillStyle='#d9c49a';x.fillRect(8,6,6,250);
 for(let i=0;i<252;i+=2){const a=i/252,p=i/34-t/260,y=20+Math.sin(p)*14*a;x.drawImage(f,i,0,2,216,14+i,y,2.5,216);
  const s=Math.cos(p)*a*.22;x.fillStyle=s>0?`rgba(255,255,255,${s})`:`rgba(0,0,0,${-s})`;x.fillRect(14+i,y,2,216)}
 if(!still)requestAnimationFrame(draw)};draw(0)})();

// motion: progress bar, active menu, staggered cards, cursor glow, typing roles, sand particles, photo viewer
(()=>{const bar=document.getElementById('progress'),links=[...document.querySelectorAll('nav div a')];
const onScroll=()=>{bar.style.transform=`scaleX(${scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`;
 links.forEach(a=>{const s=document.querySelector(a.hash);if(s){const r=s.getBoundingClientRect();a.classList.toggle('on',r.top<innerHeight/2&&r.bottom>innerHeight/2)}})};
addEventListener('scroll',onScroll,{passive:true});onScroll();
document.querySelectorAll('.rv .card,.rv figure,.rv .trip,.chips span').forEach(e=>{e.style.setProperty('--d',([...e.parentNode.children].indexOf(e)%4)*.12+'s');e.classList.add('pop')});
document.querySelectorAll('.card').forEach(c=>c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}));
const dlg=document.createElement('dialog'),big=new Image();dlg.append(big);document.body.append(dlg);dlg.onclick=()=>dlg.close();
document.querySelectorAll('figure img').forEach(i=>i.parentNode.onclick=()=>{big.src=i.src;big.alt=i.alt;dlg.showModal()});
if(still)return;
const role=document.querySelector('.role');if(role){const list=role.dataset.roles.split('·').map(s=>s.trim()).filter(Boolean);let i=0,n=0,dir=1;
 const type=()=>{n+=dir;role.textContent=list[i].slice(0,n);let wait=dir>0?55:28;if(n>=list[i].length){dir=-1;wait=1700}else if(n<=0){dir=1;i=(i+1)%list.length}setTimeout(type,wait)};if(list.length>1){role.textContent='';type()}}
const c=document.getElementById('sky');if(!c)return;const x=c.getContext('2d');let w,h;const size=()=>{w=c.width=c.clientWidth;h=c.height=c.clientHeight};size();addEventListener('resize',size);
const P=Array.from({length:innerWidth<700?45:100},()=>[Math.random()*w,Math.random()*h,Math.random()*1.7+.4,Math.random()*.35+.08]);
(function loop(){requestAnimationFrame(loop);if(scrollY>h)return;x.clearRect(0,0,w,h);
 P.forEach(p=>{p[0]+=p[3];p[1]-=p[3]*.35;if(p[0]>w)p[0]=0;if(p[1]<0)p[1]=h;x.fillStyle=`rgba(231,200,150,${p[2]/3.4})`;x.beginPath();x.arc(p[0],p[1],p[2],0,7);x.fill()})})()})();

// parallax banner, back to top, message form
(()=>{const top=document.getElementById('top'),ban=document.querySelector('.banner');
const run=()=>{top.classList.toggle('show',scrollY>700);if(ban&&!still){const r=ban.getBoundingClientRect();ban.style.setProperty('--py',(r.top+r.height/2-innerHeight/2)*-.08+'px')}};
addEventListener('scroll',run,{passive:true});run();top.onclick=()=>scrollTo({top:0,behavior:still?'auto':'smooth'});
const f=document.getElementById('mail');if(f)f.onsubmit=async e=>{e.preventDefault();const out=f.querySelector('[role=status]'),btn=f.querySelector('button');btn.disabled=true;out.textContent='Sending...';
 try{const r=await fetch('/api/message',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});const x=await r.json();if(!r.ok)throw new Error(x.error);out.textContent='';showThanks(f)}
 catch(x){out.textContent='Not sent: '+x.message}btn.disabled=false}})();

function showThanks(f){const d=new FormData(f),mk=(t,c,x)=>{const e=document.createElement(t);e.className=c;e.textContent=x;return e};
 const box=mk('div','thanks','');box.setAttribute('role','status');box.tabIndex=-1;
 const again=mk('button','btn','Send another message');again.type='button';again.onclick=()=>{box.remove();f.classList.remove('sent')};
 box.append(mk('div','tick','\u2713'),mk('h3','','Thank you, '+d.get('name')+'!'),mk('p','','Your message "'+d.get('subject')+'" has been received.'),mk('p','','Your email: '+d.get('email')),again);
 f.reset();f.classList.add('sent');f.append(box);box.focus({preventScroll:true});box.scrollIntoView({block:'center'})}
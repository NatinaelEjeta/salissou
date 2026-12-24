const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const P=p=>path.join(__dirname,p),PORT=process.env.PORT||3000,PASS=process.env.ADMIN_PASSWORD;
// On Vercel everything is kept in a private Blob store; on your PC it stays in data/ and uploads/
const cloud=!!(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID);
const blob=cloud?require('@vercel/blob'):null;
const DEF=require('./data/content.default.json'),LAND=require('./data/land.json');
const local=n=>P(n.startsWith('uploads/')?n:'data/'+n);
async function load(n){
 if(cloud){const r=await blob.get(n,{access:'private',useCache:false});return r&&r.stream?Buffer.from(await new Response(r.stream).arrayBuffer()):null}
 return fs.existsSync(local(n))?fs.readFileSync(local(n)):null}
async function save(n,data){
 if(cloud)return blob.put(n,data,{access:'private',allowOverwrite:true,addRandomSuffix:false});
 if(process.env.VERCEL)throw new Error('NOSTORE');
 fs.mkdirSync(path.dirname(local(n)),{recursive:true});fs.writeFileSync(local(n),data)}
const getJSON=async(n,d)=>{const x=await load(n);return x?JSON.parse(x):d};
const putJSON=(n,v)=>save(n,JSON.stringify(v,null,1));
const read=()=>getJSON('content.json',DEF);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^(https?:\/\/|mailto:|tel:|\/uploads\/|#)/i.test(String(u||'').trim())?esc(String(u).trim()):'';
const img=(u,alt,extra='')=>url(u)?`<img src="${url(u)}" alt="${esc(alt)}" loading="lazy" ${extra}>`:'';
const cards=a=>`<div class="grid">${(a||[]).map(i=>`<div class="card tilt">${img(i.photo,i.title)}<h3>${esc(i.title)}</h3><p class="pre">${esc(i.text)}</p></div>`).join('')}</div>`;
const sec=(id,s,body)=>s&&s.show!==false?`<section id="${id}"><div class="wrap rv"><h2>${esc(s.title)}</h2>${body}</div></section>`:'';
const FLAG='<svg class="flag" viewBox="0 0 7 6" role="img" aria-label="Flag of Niger"><path fill="#e05206" d="M0 0h7v2H0z"/><path fill="#fff" d="M0 2h7v2H0z"/><path fill="#0db02b" d="M0 4h7v2H0z"/><circle fill="#e05206" cx="3.5" cy="3" r=".85"/></svg>';
function page(d){
 const social=(d.social||[]).filter(s=>url(s.link)).map(s=>`<a href="${url(s.link)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('');
 const h=d.hero,w=d.world,ev=(d.events.items||[]).filter(e=>e.published!==false).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const places=(w.places||[]).map(p=>({lat:+p.lat||0,lon:+p.lon||0}));
 const nav=[['about','About',d.about],['events','Events',ev.length&&d.events],['world','Global',w],['gallery','Gallery',d.gallery],['contact','Contact',d.contact]].filter(n=>n[2]&&n[2].show!==false).map(n=>`<a href="#${n[0]}">${n[1]}</a>`).join('');
 return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.site.pageTitle)}</title><meta name="description" content="${esc(d.site.description)}"><meta property="og:title" content="${esc(d.site.pageTitle)}"><meta property="og:description" content="${esc(d.site.description)}"><meta property="og:image" content="${url(d.hero.photo)}"><link rel="icon" href="data:image/svg+xml,${encodeURIComponent(FLAG.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'))}"><link rel="stylesheet" href="/style.css"></head><body>
<nav><div class="wrap"><b class="brand">${FLAG}${esc(d.site.logo)}</b><div>${nav}</div></div></nav>
<div id="loader" aria-hidden="true">${FLAG}<b>${esc(d.site.logo)}</b></div>
<div id="progress"></div>
<header class="hero"><canvas id="sky" aria-hidden="true"></canvas><div class="aura"></div><div class="wrap hg"><div class="intro">
<span class="tag">${esc(h.tagline)}</span>
<h1>${String(h.name).split(/\s+/).map((n,i)=>`<span class="word"><span style="--i:${i}">${esc(n)}</span></span>`).join(' ')}</h1>
<div class="role" aria-label="${esc(h.subtitle)}" data-roles="${esc(h.subtitle)}">${esc(String(h.subtitle).split('·')[0])}</div>
<p>${esc(h.subtitle)}</p>
<a class="btn p" href="#contact">${esc(h.button1)}</a><a class="btn" href="#impact">${esc(h.button2)}</a><div class="social">${social}</div></div>
<div class="stage"><div class="orbit"></div><div class="tilt port">${img(h.photo,h.name)}</div>
<div class="badge b1"><canvas id="flag" width="280" height="260" role="img" aria-label="Waving flag of Niger"></canvas></div>
${(d.impact.numbers||[]).slice(-1).concat((d.impact.numbers||[]).slice(0,1)).map((n,i)=>`<div class="badge b${i+2}"><b>${esc(n.number)}</b><small>${esc(n.label)}</small></div>`).join('')}</div></div>
<a class="scroll" href="#about" aria-label="Scroll down"></a></header>
<div class="marquee" aria-hidden="true"><div>${[0,1].map(()=>(d.expertise.tags||[]).map(t=>`<span>${esc(t)}</span>`).join('')).join('')}</div></div>

${ev.length?sec('events',d.events,`<div class="grid">${ev.map(e=>`<article class="card tilt">${img(e.photo,e.title)}<div class="date">${esc(e.date)} ${e.place?'· '+esc(e.place):''}</div><h3>${esc(e.title)}</h3><p class="pre">${esc(e.text)}</p>${url(e.link)?`<p><a href="${url(e.link)}" target="_blank" rel="noopener">Read more →</a></p>`:''}</article>`).join('')}</div>`):''}
${d.about.show!==false?`<section id="about"><div class="wrap two rv"><div><h2>${esc(d.about.title)}</h2><p class="pre">${esc(d.about.text)}</p></div><div class="tilt ph">${img(d.about.photo,d.about.title)}</div></div></section>`:''}
${sec('roles',d.roles,cards(d.roles.items))}
${sec('impact',d.impact,`<div class="stats">${d.impact.numbers.map(n=>`<div class="card stat"><b data-n="${esc(n.number)}">${esc(n.number)}</b><span>${esc(n.label)}</span></div>`).join('')}</div>${cards(d.impact.items)}`)}
${url((d.gallery.items[0]||{}).photo)?`<div class="banner"><img src="${url(d.gallery.items[0].photo)}" alt="" loading="lazy"><div class="wrap rv"><blockquote>${esc(String(d.footer.text).split('\n')[0])}</blockquote><cite>${esc(h.name)}</cite></div></div>`:''}
${sec('world',w,`<div class="globe"><canvas id="gl" aria-label="3D globe"></canvas><div id="trips">${(w.places||[]).map(p=>`<button class="trip"><b>${esc(p.year)}</b>${esc(p.country)}<small>${esc(p.text)}</small></button>`).join('')}</div></div>`)}
${sec('gallery',d.gallery,`<div class="gal">${d.gallery.items.map(g=>`<figure class="tilt">${img(g.photo,g.caption)}<figcaption>${esc(g.caption)}</figcaption></figure>`).join('')}</div>`)}
${sec('journey',d.journey,cards(d.journey.items))}
${sec('expertise',d.expertise,`<div class="chips">${d.expertise.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><p style="color:var(--mute);margin-top:18px">${esc(d.expertise.note)}</p>`)}
${(d.extraSections||[]).map((x,i)=>sec('extra'+i,x,`${img(x.photo,x.title,'style="max-width:640px;border-radius:16px;margin-bottom:20px"')}<p class="pre">${esc(x.text)}</p>`)).join('')}
${sec('contact',d.contact,`<div class="grid">${d.contact.items.map(c=>{const t=url(c.link)?'a':'div';return `<${t} class="card tilt"${t==='a'?` href="${url(c.link)}"`:''}><h3>${esc(c.label)}</h3><p>${esc(c.value)}</p></${t}>`}).join('')}</div><form id="mail" class="card"><h3>Send a message</h3><div class="row"><input name="name" placeholder="Your name" aria-label="Your name" maxlength="100" required><input name="email" type="email" placeholder="Your email" aria-label="Your email" maxlength="150" required></div><input name="subject" placeholder="Subject" aria-label="Subject" maxlength="150" required><textarea name="message" placeholder="Your message" aria-label="Your message" maxlength="4000" required></textarea><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"><button class="btn p">Submit</button><span role="status"></span></form>`)}
<footer><div class="wrap"><div class="fg"><div>${FLAG}<h3>${esc(h.name)}</h3><p>${esc(h.tagline)}</p></div><div><h4>Explore</h4>${nav}</div><div><h4>Connect</h4><div class="social">${social}</div>${d.contact.items.filter(c=>url(c.link)).map(c=>`<a href="${url(c.link)}">${esc(c.value)}</a>`).join('')}</div></div>
<div class="base"><div class="pre">${esc(d.footer.text)}</div><a class="admin" href="/admin" rel="nofollow">Admin login</a></div></div></footer>
<button id="top" aria-label="Back to top">↑</button>
<script type="application/json" id="globe-data">${JSON.stringify({home:{lat:+w.home.lat||0,lon:+w.home.lon||0},places}).replace(/</g,'\\u003c')}</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script><script src="/site.js"></script></body></html>`}
const send=(res,code,body,type='application/json',h={})=>{res.writeHead(code,{'Content-Type':type,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',...h});res.end(typeof body==='object'&&!Buffer.isBuffer(body)?JSON.stringify(body):body)};
const body=(req,max)=>new Promise((ok,no)=>{let n=0,c=[];req.on('data',d=>{n+=d.length;if(n>max){no(new Error('too large'));req.destroy()}else c.push(d)});req.on('end',()=>{try{ok(JSON.parse(Buffer.concat(c)))}catch(e){no(e)}})});
const hash=s=>crypto.createHash('sha256').update(String(s)).digest();
const scrypt=(p,salt)=>crypto.scryptSync(String(p),salt,64);
const same=(x,y)=>x.length===y.length&&crypto.timingSafeEqual(x,y);
const envOk=()=>!!PASS&&PASS.length>=8;
const check=async p=>{const x=await getJSON('auth.json');if(x)return same(scrypt(p,x.salt),Buffer.from(x.hash,'hex'));return envOk()&&same(hash(p),hash(PASS))};
// login cookies are signed, because Vercel does not keep sessions in memory
const key=async()=>{const x=await getJSON('auth.json');return x?x.hash:envOk()?scrypt(PASS,'session'):null};
const sign=(k,t)=>crypto.createHmac('sha256',k).update(t).digest('hex');
const cookie=(req,v,age)=>({'Set-Cookie':'sid='+v+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(req.headers['x-forwarded-proto']==='https'?'; Secure':'')});
const newCookie=async req=>{const t=String(Date.now());return cookie(req,t+'.'+sign(await key(),t),86400)};
const authed=async req=>{const m=/(?:^|; )sid=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie||'');if(!m)return false;
 const k=await key();if(!k||!same(Buffer.from(m[2]),Buffer.from(sign(k,m[1]))))return false;
 return Date.now()-m[1]<864e5&&+m[1]>(await getJSON('session.json',{since:0})).since};
const ip=req=>String(process.env.VERCEL&&req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',')[0];
const blocked=async(k,ms)=>{const r=(await getJSON('limits.json',{}))[k];return !!r&&r.n>=5&&Date.now()-r.t<ms};
const count=async(k,ms)=>{const all=await getJSON('limits.json',{});for(const x in all)if(Date.now()-all[x].t>9e5)delete all[x];
 const r=all[k]&&Date.now()-all[k].t<ms?all[k]:{n:0,t:Date.now()};r.n++;all[k]=r;await putJSON('limits.json',all)};
// reject a save that would break the public page
const valid=(a,b)=>Array.isArray(b)?Array.isArray(a):b&&typeof b==='object'?!!a&&typeof a==='object'&&Object.keys(b).every(k=>valid(a[k],b[k])):typeof a!=='object';
const TYPES={'.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'};
const HTML='text/html; charset=utf-8';
http.createServer(async(req,res)=>{try{
 const u=req.url.split('?')[0];
 if(req.method==='GET'){
  if(u==='/')return send(res,200,page(await read()),HTML);
  if(u==='/admin')return send(res,200,fs.readFileSync(path.join(__dirname,'public','admin.html')),HTML);
  if(u==='/land.json')return send(res,200,LAND);
  const f=/^\/(style\.css|site\.js|fonts\/[\w-]+\.woff2)$/.exec(u);
  if(f&&fs.existsSync(P('public/'+f[1])))return send(res,200,fs.readFileSync(P('public/'+f[1])),TYPES[path.extname(u)]);
  const m=/^\/uploads\/([\w-]+\.jpg)$/.exec(u);
  if(m){const p=P('public/uploads/'+m[1]),img=fs.existsSync(p)?fs.readFileSync(p):await load('uploads/'+m[1]);
   if(img)return send(res,200,img,'image/jpeg',{'Cache-Control':'public, max-age=31536000, immutable'})}
  if(u==='/api/content'||u==='/api/messages'){if(!await authed(req))return send(res,401,{error:'login'});return send(res,200,u==='/api/content'?await read():await getJSON('messages.json',[]))}
  return send(res,404,'Not found','text/plain');
 }
 if(req.method!=='POST'||!String(req.headers['content-type']).startsWith('application/json'))return send(res,405,{error:'method'});
 if(u==='/api/message'){
  const k='msg '+ip(req);if(await blocked(k,6e5))return send(res,429,{error:'Too many messages. Try again later.'});
  const m=await body(req,3e4),clip=(v,n)=>String(v||'').trim().slice(0,n);
  if(m.website)return send(res,200,{ok:1});
  const item={id:crypto.randomUUID(),date:new Date().toISOString(),name:clip(m.name,100),email:clip(m.email,150),subject:clip(m.subject,150),message:clip(m.message,4000)};
  if(!item.name||!item.message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email))return send(res,400,{error:'Please fill in your name, a valid email and a message'});
  const list=await getJSON('messages.json',[]);if(list.length>=1000)return send(res,503,{error:'The inbox is full'});
  await putJSON('messages.json',[item,...list]);await count(k,6e5);return send(res,200,{ok:1});
 }
 if(u==='/api/login'){
  const k='login '+ip(req);if(await blocked(k,9e5))return send(res,429,{error:'Too many tries. Wait 15 minutes.'});
  const {password}=await body(req,2e3);
  if(!envOk()&&!await getJSON('auth.json'))return send(res,500,{error:'ADMIN_PASSWORD is not set (8 or more characters)'});
  if(!await check(password)){await count(k,9e5);return send(res,401,{error:'Wrong password'})}
  return send(res,200,{ok:1},undefined,await newCookie(req));
 }
 if(!await authed(req))return send(res,401,{error:'Please log in again'});
 if(u==='/api/logout'){await putJSON('session.json',{since:Date.now()});return send(res,200,{ok:1},undefined,cookie(req,'',0))}
 if(u==='/api/password'){
  const k='pass '+ip(req);if(await blocked(k,9e5))return send(res,429,{error:'Too many tries. Wait 15 minutes.'});
  const {current,next}=await body(req,2e3);
  if(!await check(current)){await count(k,9e5);return send(res,400,{error:'Current password is wrong'})}
  if(typeof next!=='string'||next.length<8)return send(res,400,{error:'New password needs at least 8 characters'});
  const salt=crypto.randomBytes(16).toString('hex');
  await putJSON('auth.json',{salt,hash:scrypt(next,salt).toString('hex')});
  return send(res,200,{ok:1},undefined,await newCookie(req));
 }
 if(u==='/api/content'){
  const d=await body(req,2e6);if(!valid(d,DEF))return send(res,400,{error:'Content is incomplete'});
  const old=await load('content.json');if(old)await save('content.backup.json',old);
  await putJSON('content.json',d);return send(res,200,{ok:1});
 }
 if(u==='/api/messages/delete'){const {id}=await body(req,1e3);await putJSON('messages.json',(await getJSON('messages.json',[])).filter(m=>m.id!==id));return send(res,200,{ok:1})}
 if(u==='/api/upload'){
  const {data}=await body(req,4e6),img=Buffer.from(String(data).split(',').pop(),'base64');
  if(!(img[0]===0xff&&img[1]===0xd8))return send(res,400,{error:'Not a photo'});
  const name=Date.now()+'-'+crypto.randomBytes(4).toString('hex')+'.jpg';
  await save('uploads/'+name,img);return send(res,200,{url:'/uploads/'+name});
 }
 send(res,404,{error:'Not found'});
}catch(e){console.error(e);if(!res.headersSent)send(res,500,{error:e.message==='NOSTORE'?'Storage is not connected. Add a Blob store in Vercel.':'Request failed'})}}).listen(PORT,()=>console.log('Website: http://localhost:'+PORT+'   Admin: http://localhost:'+PORT+'/admin'));

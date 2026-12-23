const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const P=p=>path.join(__dirname,p),PORT=process.env.PORT||3000,PASS=process.env.ADMIN_PASSWORD;
const AUTH=P('data/auth.json');
if(!fs.existsSync(AUTH)&&(!PASS||PASS.length<8)){console.error('Set ADMIN_PASSWORD (at least 8 characters) before starting.');process.exit(1)}
const FILE=P('data/content.json');
if(!fs.existsSync(FILE))fs.copyFileSync(P('data/content.default.json'),FILE);
const read=()=>JSON.parse(fs.readFileSync(FILE,'utf8'));
const sessions=new Map(),fails=new Map();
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
const authed=req=>{const t=/(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie||'');return !!t&&sessions.get(t[1])>Date.now()};
const hash=s=>crypto.createHash('sha256').update(String(s)).digest();
const scrypt=(p,salt)=>crypto.scryptSync(String(p),salt,64);
// his own password (data/auth.json) replaces ADMIN_PASSWORD once he sets it
const check=p=>{if(!fs.existsSync(AUTH))return crypto.timingSafeEqual(hash(p),hash(PASS));const x=JSON.parse(fs.readFileSync(AUTH,'utf8'));return crypto.timingSafeEqual(scrypt(p,x.salt),Buffer.from(x.hash,'hex'))};
// reject a save that would break the public page
const valid=(a,b)=>Array.isArray(b)?Array.isArray(a):b&&typeof b==='object'?!!a&&typeof a==='object'&&Object.keys(b).every(k=>valid(a[k],b[k])):typeof a!=='object';
const files={'/style.css':['public/style.css','text/css'],'/site.js':['public/site.js','text/javascript'],'/admin.js':['public/admin.js','text/javascript'],'/admin':['public/admin.html','text/html; charset=utf-8'],'/land.json':['data/land.json','application/json'],...Object.fromEntries(fs.readdirSync(P('public/fonts')).map(f=>['/fonts/'+f,['public/fonts/'+f,'font/woff2']]))};
const MSG=P('data/messages.json');
const msgs=()=>fs.existsSync(MSG)?JSON.parse(fs.readFileSync(MSG,'utf8')):[];
const saveMsgs=l=>fs.writeFileSync(MSG,JSON.stringify(l,null,1));
http.createServer(async(req,res)=>{try{
 const u=req.url.split('?')[0];
 if(req.method==='GET'){
  if(u==='/')return send(res,200,page(read()),'text/html; charset=utf-8');
  if(files[u])return send(res,200,fs.readFileSync(P(files[u][0])),files[u][1]);
  const m=/^\/uploads\/([\w-]+\.(jpg|png|webp))$/.exec(u);
  if(m&&fs.existsSync(P('uploads/'+m[1])))return send(res,200,fs.readFileSync(P('uploads/'+m[1])),'image/'+(m[2]==='jpg'?'jpeg':m[2]));
  if(u==='/api/content')return authed(req)?send(res,200,read()):send(res,401,{error:'login'});
  if(u==='/api/messages')return authed(req)?send(res,200,msgs()):send(res,401,{error:'login'});
  return send(res,404,'Not found','text/plain');
 }
 if(req.method!=='POST'||!String(req.headers['content-type']).startsWith('application/json'))return send(res,405,{error:'method'});
 if(u==='/api/message'){
  const key='msg'+req.socket.remoteAddress,r=fails.get(key),f=r&&Date.now()-r.t<6e5?r:{n:0,t:Date.now()};
  if(f.n>=5)return send(res,429,{error:'Too many messages. Try again later.'});
  const m=await body(req,3e4),clip=(v,n)=>String(v||'').trim().slice(0,n);
  if(m.website)return send(res,200,{ok:1});
  const item={id:crypto.randomUUID(),date:new Date().toISOString(),name:clip(m.name,100),email:clip(m.email,150),subject:clip(m.subject,150),message:clip(m.message,4000)};
  if(!item.name||!item.message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email))return send(res,400,{error:'Please fill in your name, a valid email and a message'});
  const list=msgs();if(list.length>=1000)return send(res,503,{error:'The inbox is full'});
  saveMsgs([item,...list]);fails.set(key,{n:f.n+1,t:f.t});return send(res,200,{ok:1});
 }
 if(u==='/api/login'){
  const ip=req.socket.remoteAddress,f=fails.get(ip)||{n:0,t:0};
  if(f.n>=5&&Date.now()-f.t<9e5)return send(res,429,{error:'Too many tries. Wait 15 minutes.'});
  const {password}=await body(req,2e3);
  if(!check(password)){fails.set(ip,{n:f.n+1,t:Date.now()});return send(res,401,{error:'Wrong password'})}
  fails.delete(ip);const sid=crypto.randomBytes(32).toString('hex');sessions.set(sid,Date.now()+864e5);
  const secure=req.headers['x-forwarded-proto']==='https'?'; Secure':'';
  return send(res,200,{ok:1},undefined,{'Set-Cookie':`sid=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400${secure}`});
 }
 if(!authed(req))return send(res,401,{error:'Please log in again'});
 if(u==='/api/password'){
  const ip=req.socket.remoteAddress,f=fails.get(ip)||{n:0,t:0};
  if(f.n>=5&&Date.now()-f.t<9e5)return send(res,429,{error:'Too many tries. Wait 15 minutes.'});
  const {current,next}=await body(req,2e3);
  if(!check(current)){fails.set(ip,{n:f.n+1,t:Date.now()});return send(res,400,{error:'Current password is wrong'})}
  if(typeof next!=='string'||next.length<8)return send(res,400,{error:'New password needs at least 8 characters'});
  const salt=crypto.randomBytes(16).toString('hex');
  fs.writeFileSync(AUTH,JSON.stringify({salt,hash:scrypt(next,salt).toString('hex')}));
  fails.delete(ip);const mine=/(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie)[1];
  for(const k of sessions.keys())if(k!==mine)sessions.delete(k);
  return send(res,200,{ok:1});
 }
 if(u==='/api/content'){
  const d=await body(req,2e6);
  if(!valid(d,JSON.parse(fs.readFileSync(P('data/content.default.json'),'utf8'))))return send(res,400,{error:'Content is incomplete'});
  fs.copyFileSync(FILE,P('data/content.backup.json'));
  fs.writeFileSync(FILE+'.tmp',JSON.stringify(d,null,1));fs.renameSync(FILE+'.tmp',FILE);return send(res,200,{ok:1});
 }
 if(u==='/api/messages/delete'){const {id}=await body(req,1e3);saveMsgs(msgs().filter(m=>m.id!==id));return send(res,200,{ok:1})}
 if(u==='/api/logout'){sessions.delete(/(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie)[1]);return send(res,200,{ok:1},undefined,{'Set-Cookie':'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'})}
 if(u==='/api/upload'){
  const {data}=await body(req,8e6),b=Buffer.from(String(data).split(',').pop(),'base64');
  if(!(b[0]===0xff&&b[1]===0xd8))return send(res,400,{error:'Not a photo'});
  const name=Date.now()+'-'+crypto.randomBytes(4).toString('hex')+'.jpg';
  fs.writeFileSync(P('uploads/'+name),b);return send(res,200,{url:'/uploads/'+name});
 }
 send(res,404,{error:'Not found'});
}catch(e){console.error(e);if(!res.headersSent)send(res,400,{error:'Request failed'})}}).listen(PORT,()=>console.log(`Website: http://localhost:${PORT}   Admin: http://localhost:${PORT}/admin`));

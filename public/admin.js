const $=id=>document.getElementById(id);let data,dirty=false;const open=new Set(['events']);let all=false;const routine=['events','gallery','contact','social'];
const api=async(u,b)=>{const r=await fetch(u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});const j=await r.json();if(!r.ok)throw new Error(j.error);return j};
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c.filter(x=>x!=null));return e};
const names={site:'Website name & search',hero:'Top of page (main photo)',about:'About me',roles:'Leadership roles',impact:'Impact numbers',events:'Events & news (post here)',world:'Globe: countries visited',gallery:'Photo gallery',journey:'Experience & education',expertise:'Expertise',extraSections:'Add your own sections',contact:'Contacts',social:'Social media',footer:'Bottom of page',show:'Show this section',lat:'Latitude',lon:'Longitude',link:'Link (https://, mailto: or tel:)',items:'Items',text:'Text'};
const label=k=>names[k]||k.replace(/([A-Z0-9])/g,' $1').replace(/^./,c=>c.toUpperCase());
// empty templates for new list entries
const card={title:'',text:'',photo:''};
const blank={'roles.items':card,'impact.items':card,'journey.items':card,'impact.numbers':{number:'',label:''},'events.items':{title:'',date:'',place:'',text:'',photo:'',link:'',published:true},'world.places':{year:'',country:'',text:'',lat:0,lon:0},'gallery.items':{photo:'',caption:''},'expertise.tags':'','contact.items':{label:'',value:'',link:''},social:{name:'Facebook',link:'https://'},extraSections:{show:true,title:'',text:'',photo:''}};
const change=()=>{dirty=true;$('msg').textContent='Not saved yet'};
async function shrink(file){const bmp=await createImageBitmap(file),k=Math.min(1,1600/Math.max(bmp.width,bmp.height)),c=el('canvas',{width:bmp.width*k,height:bmp.height*k}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}
function field(obj,k,path){
 const v=obj[k],box=el('div');
 if(typeof v==='boolean'){box.append(el('label',{},el('input',{type:'checkbox',checked:v,onchange:e=>{obj[k]=e.target.checked;change()}}),' '+label(k)));return box}
 box.append(el('label',{textContent:typeof k==='number'?'':label(k)}));
 if(k==='photo'){
  const pic=el('img',{src:v||'',hidden:!v,alt:''});
  const up=el('input',{type:'file',accept:'image/*',onchange:async e=>{if(!e.target.files[0])return;try{$('msg').textContent='Uploading photo…';const r=await api('/api/upload',{data:await shrink(e.target.files[0])});obj[k]=r.url;pic.src=r.url;pic.hidden=false;change()}catch(x){$('msg').textContent='Photo failed: '+x.message}}});
  box.append(pic,up,el('button',{type:'button',textContent:'Remove photo',onclick:()=>{obj[k]='';pic.hidden=true;up.value='';change()}}));return box}
 const long=k==='text'||k==='subtitle'||(typeof v==='string'&&v.length>70);
 const inp=el(long?'textarea':'input',{oninput:e=>{obj[k]=typeof v==='number'?Number(e.target.value):e.target.value;change()}});
 if(!long){inp.type=k==='date'?'date':typeof v==='number'?'number':'text';if(inp.type==='number')inp.step='any'}
 inp.value=v;box.append(inp);
 return box}
function node(obj,k,path){
 const v=obj[k];
 if(Array.isArray(v)){
  const box=el('div',{},el('label',{textContent:typeof k==='string'?label(k):''}));
  v.forEach((it,i)=>{
   const inner=typeof it==='object'?Object.keys(it).map(f=>node(it,f,path+'.'+f)):[field(v,i,path)];
   const move=d=>{const j=i+d;if(j<0||j>=v.length)return;[v[i],v[j]]=[v[j],v[i]];change();render()};
   box.append(el('div',{className:'item'},...inner,el('div',{},el('button',{type:'button',textContent:'↑ Up',onclick:()=>move(-1)}),el('button',{type:'button',textContent:'↓ Down',onclick:()=>move(1)}),el('button',{type:'button',textContent:'Delete',onclick:()=>{if(confirm('Delete this item?')){v.splice(i,1);change();render()}}}))))});
  box.append(el('button',{type:'button',textContent:'+ Add',onclick:()=>{v.push(structuredClone(blank[path]??''));change();render()}}));
  return box}
 if(v&&typeof v==='object')return el('div',{},...Object.keys(v).map(f=>node(v,f,path+'.'+f)));
 return field(obj,k,path)}
function render(){
 const y=scrollY;$('app').replaceChildren(el('h1',{textContent:'Edit your website'}),el('button',{type:'button',textContent:all?'Show routine parts only':'Show all settings',onclick:()=>{all=!all;render()}}),...(all?Object.keys(data):routine).map(k=>el('details',{open:open.has(k),ontoggle:e=>e.target.open?open.add(k):open.delete(k)},el('summary',{textContent:label(k)}),node(data,k,k))));scrollTo(0,y)}
async function load(){try{data=await api('/api/content');$('login').hidden=true;$('bar').hidden=false;render()}catch{$('login').hidden=false}}
$('login').onsubmit=async e=>{e.preventDefault();try{await api('/api/login',{password:$('pw').value});$('err').textContent='';if(data){$('login').hidden=true;$('app').hidden=false;$('bar').hidden=false}else load()}catch(x){$('err').textContent=x.message}};
$('save').onclick=async()=>{try{await api('/api/content',data);dirty=false;$('msg').textContent='Saved. Your website is updated.'}catch(x){$('msg').textContent='Not saved: '+x.message;if(/log in/.test(x.message)){$('login').hidden=false;$('app').hidden=true;$('bar').hidden=true}}};
onbeforeunload=e=>{if(dirty)e.preventDefault()};load();

// change password box (shown only when logged in)
(()=>{const inp=(ph,auto)=>el('input',{type:'password',placeholder:ph,required:true,minLength:auto==='new-password'?8:0,autocomplete:auto});
const cur=inp('Current password','current-password'),n1=inp('New password (8 or more characters)','new-password'),n2=inp('Repeat new password','new-password'),out=el('span',{role:'status'});
const form=el('form',{onsubmit:async e=>{e.preventDefault();if(n1.value!==n2.value){out.textContent=' The new passwords do not match';return}
 try{await api('/api/password',{current:cur.value,next:n1.value});form.reset();out.textContent=' Password changed'}catch(x){out.textContent=' '+x.message}}},
 ...[cur,n1,n2].map(i=>el('p',{},i)),el('button',{textContent:'Change password'}),out);
const box=el('details',{hidden:$('bar').hidden},el('summary',{textContent:'Change password'}),form);$('app').after(box);
new MutationObserver(()=>box.hidden=$('bar').hidden).observe($('bar'),{attributes:true})})();

// inbox of messages sent from the website
(()=>{const title=el('summary',{textContent:'Messages'}),list=el('div'),refresh=el('button',{type:'button',textContent:'Refresh'});
const box=el('details',{hidden:true,open:true},title,refresh,list);$('app').before(box);
const load=async()=>{try{const m=await api('/api/messages');title.textContent='Messages ('+m.length+')';
 list.replaceChildren(...(m.length?m.map(x=>el('div',{className:'item'},el('strong',{textContent:x.subject||'(no subject)'}),el('div',{textContent:x.name+' | '+x.email+' | '+new Date(x.date).toLocaleString()}),el('p',{textContent:x.message,style:'white-space:pre-wrap;overflow-wrap:anywhere'}),
  el('div',{},el('a',{href:'mailto:'+encodeURIComponent(x.email).replace('%40','@')+'?subject='+encodeURIComponent('Re: '+x.subject),textContent:'Reply by email'}),' ',el('button',{type:'button',textContent:'Delete',onclick:async()=>{if(confirm('Delete this message?')){await api('/api/messages/delete',{id:x.id});load()}}})))):[el('p',{textContent:'No messages yet.'})]))}catch(e){title.textContent='Messages (could not load)'}};
refresh.onclick=load;
const sync=()=>{box.hidden=$('bar').hidden;if(!box.hidden)load()};
new MutationObserver(sync).observe($('bar'),{attributes:true});sync()})();

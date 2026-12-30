const root=document.querySelector('main'),nav=document.querySelector('nav')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const date=(t,month='short')=>new Date(t).toLocaleDateString('da-DK',{day:'numeric',month,year:'numeric'})
const duration=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
const modes={extra:'Kun skiver',total:'Inkl. stang',body:'Kropsvægt',plus:'Ekstra kg',assist:'Assistance',normal:'Belastning',unknown:'Ukendt'}
const options=(entries,value)=>entries.map(([key,title])=>`<option value="${esc(key)}" ${key===value?'selected':''}>${esc(title)}</option>`).join('')
const btn=(action,title,cls='')=>`<button class="${cls}" data-go="${action}">${title}</button>`
const choose=(key,items,val)=>`<div class="tabs">${items.map((x,i)=>btn(key+':'+i,x,i===val?'on':'')).join('')}</div>`
const names=programs.map(p=>p.name)
function legacySessions(data){
 const groups=new Map()
 for(const l of data.lifts||[]){
  if(l.userId&&l.userId!==data.userId)continue
  const name=l.workout||'Tidligere træning',id='old-'+JSON.stringify([l.date,name,l.sessionId])
  if(!groups.has(id))groups.set(id,{id,name,start:Date.parse(l.date+'T12:00:00'),sets:[],legacy:true})
  const e=Object.values(catalog).find(x=>x.name===l.exercise&&timed(x)===(l.unit==='sek'))
  const kg=String(l.kg??'')
  const known=e&&e.type==='lift'&&num(kg)>0&&+l.reps>0
  for(let i=0;i<Math.max(1,Number(l.sets)||1);i++)groups.get(id).sets.push({
   id:known?e.id:'old/'+l.exercise,oldName:l.exercise,seconds:l.unit==='sek',k:kg,r:String(l.reps??''),mode:e&&!known?'unknown':'normal',done:true})
 }
 return [...groups.values()]
}
const definition=s=>catalog[s.id]||{id:s.id,name:s.oldName,type:s.seconds?'time':'legacy'}
let key,raw,book,legacy,historyRows,prs,active,edit,detail,page=0,group=0,filter=0,period=4,metric='',mode='',exercise='press',blocked=false
function init(){
 try{
  const data=JSON.parse(localStorage.getItem('puls-mvp-v1')||'{}')
  key='harpex-strength-1/'+(data.userId||'local')
  raw=localStorage.getItem(key)
  book=JSON.parse(raw)||{drafts:{},sessions:[],removed:[]}
  book.weights??={}
  for(const entry of data.progress||[]){
   if(entry.type==='Vægt (kg)'&&(!entry.userId||entry.userId===data.userId)&&/^\d{4}-\d{2}-\d{2}$/.test(entry.date)&&Number.isFinite(num(entry.value))&&num(entry.value)>0)
    oldWeights[entry.date]=num(entry.value)
  }
  legacy=legacySessions(data)
  refresh()
  render()
 }catch{fail()}
}
function refresh(){
 const replaced=new Set([...book.removed,...book.sessions.map(s=>s.id)])
 historyRows=[...legacy.filter(s=>!replaced.has(s.id)),...book.sessions].sort((a,b)=>a.start-b.start)
 prs=records(historyRows)
}
function fail(){
 blocked=true
 document.querySelector('#warning').hidden=false
}
function save(){
 try{
  if(blocked||localStorage.getItem(key)!==raw)throw Error()
  const next=JSON.stringify(book)
  localStorage.setItem(key,next)
  raw=next
  return true
 }catch{fail();return false}
}
window.addEventListener('storage',e=>{if(e.key===key||e.key==='puls-mvp-v1'||!e.key)fail()})
function home(){
 return '<header><b class="brand">HARPEX</b><small>'+date(Date.now(),'long')+'</small></header><h1>Træning</h1>'+weightReminder()+rankPanel()+
 programs.map((p,i)=>{
 const last=historyRows.findLast(s=>s.name===p.name),draft=book.drafts[i]
 return `<article class="program"><div class="row"><h2>${p.name}</h2><small>${p.items.length} øvelser · ${p.items.reduce((n,e)=>n+e.count,0)} sæt</small></div>
 <div>${p.focus}</div><div class="row bottom"><small>${draft?'I gang · '+draft.sets.filter(s=>s.done).length+' sæt':last?'Senest<br>'+date(last.start):'Ikke trænet endnu'}</small>
 ${btn('start:'+i,(draft?'Fortsæt':'Start træning')+' <span>→</span>','primary')}</div></article>`
 }).join('')
}
function start(i){
 const p=programs[i]
 active=book.drafts[i]??={id:crypto.randomUUID(),name:p.name,start:Date.now(),sets:p.items.flatMap(e=>Array.from({length:e.count},()=>({id:e.id,k:'',r:'',d:'',mode:e.type.endsWith('bar')?'extra':e.type==='body'?'body':'normal',done:false})))}
 save()
}
const working=()=>edit||active
function workout(){
 const w=working(),done=w.sets.filter(s=>s.done).length
 return `<section class="sticky"><div class="row"><h2>${esc(w.name)}</h2>${btn('finish',edit?'Gem rettelser':'Afslut træning','primary')}</div>
 ${edit?'<label>Dato <input id="date" type="date" max="${localDay(Date.now())}" value="'+localDay(edit.start)+'"></label>':`<div class="row"><small id="count">${done}/${w.sets.length} sæt gennemført</small><time>${duration(Date.now()-w.start)}</time></div><progress value="${done}" max="${w.sets.length}"></progress>`}</section>
 ${[...new Set(w.sets.map(s=>s.id))].map(id=>{
 const e=definition(w.sets.find(s=>s.id===id)),spec=programs.find(p=>p.name===w.name)?.items.find(x=>x.id===id)
 const last=historyRows.findLast(h=>h.sets.some(s=>s.id===id))?.sets.filter(s=>s.id===id)||[]
 const rows=w.sets.flatMap((s,i)=>s.id===id?[i]:[])
 return `<article><h3>${esc(e.name)}</h3><small>${!edit&&spec?spec.count+' × '+spec.target+(timed(e)?' sek.':' reps')+' '+spec.note:''}</small>
 ${!edit&&last.length?`<div class="row previous"><small>Sidst · ${last.map(s=>esc(label(e,s))).join(' / ')}</small>${btn('reuse:'+rows[0],'Genbrug')}</div>`:''}
 <div class="grid ${e.id==='broad'?'wide':''}"><small>Sæt</small><small>${e.id==='hold'?'Kg/hånd':'Kg'}</small><small>${timed(e)?'Sek.':'Reps'}</small>${e.id==='broad'?'<small>Cm</small>':''}<small>Udført</small></div>
 ${rows.map((i,j)=>{
 const s=w.sets[i],choices=e.type==='body'?['body','plus','assist']:e.type.endsWith('bar')?['extra','total']:[]
 const input=(k,title)=>`<input autocomplete="off" aria-label="${esc(e.name)} sæt ${j+1} ${title}" data-index="${i}" data-field="${k}" inputmode="${k==='r'?'numeric':'decimal'}" placeholder="–" value="${esc(s[k])}" ${s.done&&!edit||k==='k'&&s.mode==='body'?'disabled':''}>`
 return `${choices.length?`<select aria-label="Belastning sæt ${j+1}" data-index="${i}" data-field="mode" ${s.done&&!edit?'disabled':''}>${options(choices.map(k=>[k,modes[k]]),s.mode)}</select>`:''}
 <div class="grid ${e.id==='broad'?'wide':''} ${s.done?'complete':''}"><small>${j+1}</small>${input('k','kg')}${input('r',timed(e)?'sekunder':'reps')}${e.id==='broad'?input('d','cm'):''}<button aria-label="Sæt ${j+1} udført" aria-pressed="${s.done}" data-go="check:${i}">✓</button></div>`
 }).join('')}</article>`
 }).join('')}${btn('discard',edit?'Annuller rettelser':'Kassér kladde','plain')}`
}
function localDay(t){const d=new Date(t);return new Date(t-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function finish(){
 const before=tier(activityDays().size)
 const w=working(),sets=w.sets.filter(s=>s.done)
 if(edit&&sets.some(s=>!valid(definition(s),s)))return toast('Tjek tallene i de markerede sæt')
 if(!sets.length)return toast('Markér mindst ét sæt som udført')
 if(sets.length<w.sets.length&&!confirm('Gem kun de '+sets.length+' bekræftede sæt? De øvrige udelades.'))return
 if(edit){
  const day=document.querySelector('#date').value
  if(!day||day>localDay(Date.now()))return toast('Vælg en dato')
  const d=new Date(day+'T12:00:00'),old=new Date(w.start)
  d.setHours(old.getHours(),old.getMinutes(),old.getSeconds(),old.getMilliseconds())
  w.start=+d
 }else{
  w.duration=Date.now()-w.start
  delete book.drafts[names.indexOf(w.name)]
 }
 book.sessions=book.sessions.filter(h=>h.id!==w.id).concat({...w,sets})
 if(!save())return
 refresh()
 detail=historyRows.find(h=>h.id===w.id)
 const after=tier(activityDays().size)
 const promoted=!edit&&after>before
 yearShown=new Date(w.start).getFullYear();monthShown=null;dayShown=''
 active=edit=null;page=2;filter=0
 render()
 if(promoted)toast('Ny rang · '+ranks[after][0])
}
function historyPage(){
 if(detail){
 const h=detail
 return btn('back','← Historik','plain')+'<h1>'+esc(h.name)+'</h1><p>'+date(h.start,'long')+(h.duration?' · '+duration(h.duration):'')+'</p>'+
 [...new Set(h.sets.map(s=>s.id))].map(id=>{
 const sets=h.sets.filter(s=>s.id===id),e=definition(sets[0])
 const pr=prs.get(h.id).filter(r=>r.e.id===id)
 return '<article><h3>'+esc(e.name)+'</h3>'+sets.map((s,i)=>'<div class="row line"><small>Sæt '+(i+1)+'</small>'+esc(label(e,s))+'</div>').join('')+
 (pr.length?'<div class="record">Ny personlig rekord</div>'+pr.map(({m,p,old})=>'<small class="block">'+esc(m.title)+' · '+fmt(p.v)+' '+m.unit+'<br>'+esc(delta(m,old,p))+'</small>').join(''):'')+'</article>'
 }).join('')+'<div class="row">'+btn('edit','Ret træning')+btn('delete','Slet træning','plain')+'</div>'
 }
 let month=''
 return '<h1>Historik</h1>'+activityMap()+choose('filter',['Alle',...names],filter)+(historyRows.slice().reverse().filter(h=>!filter||h.name===names[filter-1]).map(h=>{
 const title=new Date(h.start).toLocaleDateString('da-DK',{month:'long',year:'numeric'})
 const heading=month!==title?'<h4>'+title+'</h4>':''
 month=title
 return heading+btn('open:'+historyRows.indexOf(h),`<div>${esc(h.name)}<small class="block">${new Set(h.sets.map(s=>s.id)).size} øvelser · ${h.sets.length} sæt</small></div><small>${date(h.start)}　›</small>`,'entry row')
 }).join('')||'<p class="empty">Ingen gemte træninger endnu.</p>')
}

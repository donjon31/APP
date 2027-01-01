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
  if(!groups.has(id))groups.set(id,{id,name,start:Date.parse(l.date+'T12:00:00'),sets:[],legacy:true,location:l.location})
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
  setupVariants()
  loadLibrary()
  migratePlaces()
  refresh()
  render()
 }catch{fail()}
}
function refresh(){
 const replaced=new Set([...book.removed,...book.sessions.map(s=>s.id)])
 historyRows=[...legacy.filter(s=>!replaced.has(s.id)),...book.sessions].sort((a,b)=>a.start-b.start)
 prs=placeRecords(historyRows)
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
 return '<header><b class="brand">HARPEX</b><small>'+date(Date.now(),'long')+'</small></header><h1>Træning</h1>'+choose("place",shortPlaces,book.place)+weightReminder()+
 variants[book.place].map((p,i)=>{
 const last=byPlace(book.place).findLast(s=>s.name===p.name),draft=book.drafts[draftKey(book.place,i)]
 return `<article class="program"><div class="row"><h2>${p.name}</h2><small>${p.items.length} øvelser · ${p.items.reduce((n,e)=>n+e.count,0)} sæt</small></div>
 <div>${p.focus}</div><div class="row bottom"><small>${draft?'I gang · '+draft.sets.filter(s=>s.done).length+' sæt':last?'Senest<br>'+date(last.start):'Ikke trænet endnu'}</small>
 ${btn('start:'+i,(draft?'Fortsæt':'Start træning')+' <span>→</span>','primary')}</div></article>`
 }).join('')
}
function start(i){
 const p=variants[book.place][i]
 active=book.drafts[draftKey(book.place,i)]??={location:book.place,id:crypto.randomUUID(),name:p.name,start:Date.now(),sets:p.items.flatMap(e=>Array.from({length:e.count},()=>({id:e.id,k:'',r:'',d:'',mode:e.type.endsWith('bar')?'extra':e.type==='body'?'body':'normal',done:false})))}
 save()
}
const working=()=>edit||active
function liftedKg(sets){
 return sets.reduce((sum,s)=>{
  const e=catalog[s.id]
  if(!s.done||!e||!(e.type==='lift'||e.type==='bar'&&s.mode==='total')||!valid(e,s))return sum
  return sum+num(s.k)*Number(s.r)*(e.hand?2:1)
 },0)
}
function volumeComparison(sets){
 const total=liftedKg(sets)
 if(!total)return ''
 const examples=[
  [2,'en ananas'],[4,'en kat'],[6,'en bowlingkugle'],[8,'en stor vandmelon'],
  [10,'en håndbagagekuffert'],[12,'en racercykel med udstyr'],[15,'en bycykel'],
  [20,'en fyldt kuffert'],[25,'en elcykel'],[30,'en labrador'],[35,'en stor schæfer'],
  [40,'en sæk cement på 40 kg'],[50,'en stor hund'],[60,'en vaskemaskine'],
  [75,'et køleskab'],[90,'en struds'],[110,'en stor panda'],[130,'en scooter'],
  [150,'en motorcykel'],[180,'en hanløve'],[210,'en gorilla'],[250,'en tiger'],
  [300,'en firhjulet ATV'],[350,'et flygel'],[400,'en pony'],[500,'en ridehest'],
  [600,'en voksen okse'],[700,'en isbjørn på den store side'],[800,'en bison'],
  [900,'en kompakt bybil'],[1000,'en lille bil'],[1200,'en giraf'],[1500,'en personbil'],
  [1800,'en stor elbil'],[2100,'en SUV'],[2500,'et næsehorn'],[3000,'en stor varevogn'],
  [3500,'en autocamper'],[4000,'en asiatisk elefant'],[5000,'en afrikansk elefant'],
  [6000,'en stor han-elefant'],[7000,'en stor traktor'],[8500,'en tom lastbil'],
  [10000,'to afrikanske elefanter'],[12000,'en bybus'],[15000,'tre afrikanske elefanter'],
  [18000,'en ledbus'],[20000,'fire afrikanske elefanter'],[25000,'fem afrikanske elefanter'],
  [30000,'en pukkelhval'],[40000,'en fuldt lastet sættevogn med trækker'],
  [50000,'ti afrikanske elefanter'],[60000,'en stor kaskelot'],[80000,'et lokomotiv'],
  [100000,'en blåhval']
 ]
 const [weight,example]=examples.reduce((a,b)=>Math.abs(total-b[0])<Math.abs(total-a[0])?b:a)
 const comparison=Math.abs(total-weight)<=weight*.2?example:total>=5000?fmt(total/5000)+' elefanter':fmt(total)+' liter vand'
 return '<div class="volume"><b>'+fmt(total)+' kg samlet</b><small>Det svarer cirka til vægten af '+comparison+'.</small></div>'
}
function workout(){
 const w=working(),done=w.sets.filter(s=>s.done).length
 return `<section class="sticky"><div class="row"><div><h2>${esc(w.name)}</h2><small>${locationName(w)}</small></div>${btn('finish',edit?'Gem rettelser':'Afslut træning','primary')}</div>
 ${edit?'<label>Dato <input id="date" type="date" max="${localDay(Date.now())}" value="'+localDay(edit.start)+'"></label>':`<div class="row"><small id="count">${done}/${w.sets.length} sæt gennemført</small><time>${duration(Date.now()-w.start)}</time></div><progress value="${done}" max="${w.sets.length}"></progress>${restPanel(w)}`}</section>
 ${[...new Set(w.sets.map(s=>s.id))].map(id=>{
 const e=definition(w.sets.find(s=>s.id===id)),spec=variants[w.location]?.find(p=>p.name===w.name)?.items.find(x=>x.id===id)
 const last=previousSets(w,id)
 const rows=w.sets.flatMap((s,i)=>s.id===id?[i]:[])
 return `<article><div class="row"><h3>${esc(spec?.name||e.name)}</h3>${edit||rows.some(i=>w.sets[i].done)?'':btn('skipExercise:'+rows[0],w.sets[rows[0]].skipped?'Fortryd':'Spring over','plain skip')}</div>${!edit&&w.sets[rows[0]].skipped?'<small>Sprunget over</small></article>':`<small>${!edit&&spec?spec.count+' × '+spec.target+(timed(e)?' sek.':' reps')+' '+spec.note:''}</small>
 ${!edit&&goalsAt(w.location)[id]?'<small class="block">Mål · '+fmt(goalsAt(w.location)[id])+' '+goalUnit(e)+'</small>':''}
 ${!edit&&last.length?`<div class="row previous"><small>Sidst · ${last.map(s=>esc(label(e,s))).join(' / ')}</small>${btn('reuse:'+rows[0],'Genbrug')}</div>`:''}
 <div class="grid ${e.id==='broad'?'wide':''}"><small>Sæt</small><small>${perHand(e)?'Kg/hånd':'Kg'}</small><small>${timed(e)?'Sek.':'Reps'}</small>${e.id==='broad'?'<small>Cm</small>':''}<small>Udført</small></div>
 ${rows.map((i,j)=>{
 const s=w.sets[i],choices=e.type==='body'?['body','plus','assist']:e.type.endsWith('bar')?['extra','total']:[]
 const input=(k,title)=>`<input autocomplete="off" aria-label="${esc(e.name)} sæt ${j+1} ${title}" data-index="${i}" data-field="${k}" inputmode="${k==='r'?'numeric':'decimal'}" placeholder="–" value="${esc(s[k])}" ${s.done&&!edit||k==='k'&&s.mode==='body'?'disabled':''}>`
 return `${choices.length?`<select aria-label="Belastning sæt ${j+1}" data-index="${i}" data-field="mode" ${s.done&&!edit?'disabled':''}>${options(choices.map(k=>[k,modes[k]]),s.mode)}</select>`:''}
 <div class="grid ${e.id==='broad'?'wide':''} ${s.done?'complete':''}"><small>${j+1}</small>${input('k','kg')}${input('r',timed(e)?'sekunder':'reps')}${e.id==='broad'?input('d','cm'):''}<button aria-label="Sæt ${j+1} udført" aria-pressed="${s.done}" data-go="check:${i}">✓</button></div>`
 }).join('')}${edit?'':volumeComparison(rows.map(i=>w.sets[i]))}</article>`}`
 }).join('')}${btn('discard',edit?'Annuller rettelser':'Kassér kladde','plain')}`
}
function localDay(t){const d=new Date(t);return new Date(t-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function finish(){
 const previous=edit?null:rewards()
 const before=tier(currentBody().score)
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
  delete w.rest
  w.duration=Date.now()-w.start
  delete book.drafts[slot(w)]
 }
 book.sessions=book.sessions.filter(h=>h.id!==w.id).concat({...w,sets})
 if(!save())return
 refresh()
 detail=historyRows.find(h=>h.id===w.id)
 const after=tier(currentBody().score)
 const promoted=!edit&&after>before
 yearShown=new Date(w.start).getFullYear();monthShown=null;dayShown=''
 if(!edit)returnPage=2
 active=edit=null;page=2;filter=0
 render()
 if(previous)rewardToast(previous,promoted,after)
}
function rewardToast(previous,promoted=false,after=0){
  const now=rewards(),newBadges=now.won.filter(b=>!previous.won.some(old=>old.title===b.title))
  const messages=['+'+(now.xp-previous.xp)+' XP']
  if(now.level>previous.level)messages.push('Level '+now.level)
  if(promoted)messages.push('Ny rang · '+ranks[after][0])
  if(newBadges.length)messages.push('🏅 '+newBadges.map(b=>b.title).join(', '))
  toast(messages.join(' · '))
}
function historyPage(){
 if(detail){
 const h=detail
 return btn('back',returnPage===3?'← Min profil':returnPage===1?'← Progression':'← Historik','plain')+'<h1>'+esc(h.name)+'</h1><p>'+locationName(h)+' · '+date(h.start,'long')+(h.duration?' · '+duration(h.duration):'')+'</p>'+volumeComparison(h.sets)+
 [...new Set(h.sets.map(s=>s.id))].map(id=>{
 const sets=h.sets.filter(s=>s.id===id),e=definition(sets[0])
 const pr=prs.get(h.id).filter(r=>r.e.id===id)
 return '<article><h3>'+esc(e.name)+'</h3>'+sets.map((s,i)=>'<div class="row line"><small>Sæt '+(i+1)+'</small>'+esc(label(e,s))+'</div>').join('')+
 (pr.length?'<div class="record">Ny personlig rekord</div>'+pr.map(({m,p,old})=>'<small class="block">'+esc(m.title)+' · '+fmt(p.v)+' '+m.unit+'<br>'+esc(delta(m,old,p))+'</small>').join(''):'')+'</article>'
 }).join('')+'<div class="row">'+btn('edit','Ret træning')+btn('delete','Slet træning','plain')+'</div>'
 }
 let month=''
 const rows=byPlace(historyPlace).filter(h=>!filter||(filter===4?h.single:h.name===names[filter-1]))
 return '<h1>Historik</h1>'+locationTabs('historyPlace',historyPlace)+
 choose('filter',['Alle',...names,'Test'],filter)+(rows.reverse().map(h=>{
 const title=new Date(h.start).toLocaleDateString('da-DK',{month:'long',year:'numeric'})
 const heading=month!==title?'<h4>'+title+'</h4>':''
 month=title
 return heading+btn('open:'+historyRows.indexOf(h),`<div>${esc(h.name)} · ${locationName(h)}<small class="block">${new Set(h.sets.map(s=>s.id)).size} ${new Set(h.sets.map(s=>s.id)).size===1?'øvelse':'øvelser'} · ${h.sets.length} sæt</small></div><small>${date(h.start)}　›</small>`,'entry row')
 }).join('')||'<p class="empty">'+(historyRows.length?'Ingen træninger med de valgte filtre.':'Ingen gemte træninger endnu.')+'</p>')
}

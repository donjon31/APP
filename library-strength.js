let liftScreen='list',shelf=0
function loadLibrary(){
 book.library??={}
 book.tests??=[]
 book.favourites??=[]
 book.archive??=[]
 book.additions??={}
 for(const [id,name,muscle,limit,type='lift'] of [
 ['bench','Bænkpres','chest',175],['incline','Incline Bench Press','chest',145],
 ['barDead','Dødløft','back',260],['dips','Dips','triceps',165,'body'],
 ['pushup','Push-ups','chest',150,'body'],['military','Military Press','shoulders',105],
 ['hammer','Hammer Curl','biceps',40],['hip','Hip Thrust','glutes',280]
 ])catalog[id]={id,name,muscle,limit,type}
 Object.assign(catalog,book.library)
 for(const e of Object.values(catalog))if(e.muscle)muscles[e.muscle][1][e.id]=e.limit
 for(const [i,p] of programs.entries()){
  p.base=p.items.slice()
  syncProgram(i)
 }
}
function syncProgram(i){
 const p=programs[i]
 p.items=p.base.concat((book.additions[i]||[]).map(id=>({...catalog[id],count:3,target:timed(catalog[id])?'30':'8–12',note:''})))
}
const inProgram=id=>programs.some(p=>p.items.some(x=>x.id===id))
function libraryPage(){
 const adding=liftScreen==='add',archived=liftScreen==='archive'
 const heading=adding?'Tilføj øvelse':archived?'Arkiv':'Progression'
 let html=(adding||archived?btn('library','← Progression','plain'):'')+'<h1>'+heading+'</h1>'
 if(!adding&&!archived){
  html+=choose('group',['Mine øvelser','Styrketest','Vægt'],group===3?2:shelf)
  if(group===3)return html+weightPage()
  html+=locationTabs()
  if(progressPlace===0||progressPlace===-1)html+=btn('addLift','＋ Tilføj øvelse','primary full')
 }
 if(adding)html+=btn('createLift','＋ Opret egen øvelse','primary full')
 const list=Object.values(catalog).filter(e=>{
  if(!canLog(e,progressPlace))return false
  if(archived)return book.archive.includes(e.id)
  if(adding)return e.id!=='seated'&&(!exerciseInView(e)||inProgram(e.id)||book.tests.includes(e.id))
  if(book.archive.includes(e.id))return false
  return shelf?book.tests.includes(e.id):exerciseInView(e)||book.tests.includes(e.id)&&!variants.some(list=>list.some(p=>p.items.some(x=>x.id===e.id)))||byPlace().some(h=>h.sets.some(s=>s.id===e.id))
 }).sort((a,b)=>Number(book.favourites.includes(b.id))-Number(book.favourites.includes(a.id))||a.name.localeCompare(b.name,'da'))
 return html+'<input type="search" class="full" id="searchLift" placeholder="Søg efter øvelse" aria-label="Søg efter øvelse">'+
 list.map(e=>{
 const last=progressRows(e.id).findLast(h=>h.sets.some(s=>s.id===e.id))
 const sub=last?date(last.start)+' · '+locationName(last)+' · '+esc(label(e,last.sets.find(s=>s.id===e.id))):'Ingen resultater endnu'
 return btn((adding||archived?'track:':'lift:')+e.id,'<span>'+(book.favourites.includes(e.id)?'★ ':'')+esc(exerciseTitle(e))+'<small class="block">'+sub+'</small></span><span>'+(archived?'Gendan':adding?'＋':'›')+'</span>','row entry libraryItem')
 }).join('')+'<p id="noMatch" '+(list.length?'hidden':'')+'>'+(shelf&&!adding&&!archived?'Tilføj en øvelse for at følge den som styrketest.':'Ingen øvelser fundet.')+'</p>'+
 (!adding&&!archived&&book.archive.length?btn('archiveList','Arkiv ('+book.archive.length+')','plain'):'')
}
function customForm(){
 return btn('addLift','← Bibliotek','plain')+`<h1>Ny øvelse</h1><article class="fields">
 <label>Navn<input id="newName" maxlength="60" placeholder="Fx skrå brystpres"></label>
 <label>Muskelgruppe<select id="newMuscle">${options(Object.entries(muscles).map(([k,[name]])=>[k,name]))}</select></label>
 <label>Belastning<select id="newType"><option value="lift">Kg og gentagelser</option><option value="body">Kropsvægt</option></select></label>
 <label>Rang ved 1.000 point · kg ved 80 kg kropsvægt<input id="limit" inputmode="decimal" placeholder="Valgfrit"></label>
 <p>Brug samlet vægt, inkl. kroppen ved kropsvægt. Uden eget tal bruges gruppens første øvelse som reference.</p>
 ${btn('newLift','Opret som styrketest','primary full')}</article>`
}
function openLift(id){
 if(page===3||!canLog(catalog[id],progressPlace))progressPlace=machineSite[id]??-1
 exercise=id;mode=metric='';group=0;liftScreen='detail';navigate(1)
}
function singleForm(e){
 const body=e.type==='body'
 return btn('lift:'+e.id,'← '+esc(e.name),'plain')+`<h1>Registrer resultat</h1><article class="fields">
 <label>Lokation<select id="singlePlace">${options(places.map((name,i)=>[i,name]).filter(([i])=>canLog(e,i)),progressPlace<0?book.place:progressPlace)}</select></label>
 <label>Dato<input id="singleDay" type="date" max="${localDay(Date.now())}" value="${localDay(Date.now())}"></label>
 ${body||e.type.endsWith('bar')?'<label>Belastning<select id="singleMode">'+options((body?['body','plus','assist']:['total','extra']).map(k=>[k,modes[k]]))+'</select></label>':''}
 <label ${body?'hidden':''} id="loadField">${perHand(e)?'Kg pr. hånd':'Kg'}<input id="singleKg" inputmode="decimal"></label>
 <label>${timed(e)?'Sekunder':'Gentagelser'}<input id="singleReps" inputmode="numeric"></label>
 ${e.id==='broad'?'<label>Distance i cm<input id="singleDist" inputmode="decimal"></label>':''}
 ${btn('singleSave','Gem resultat','primary full')}</article>`
}
function libraryAction(action,id){
 const value=k=>root.querySelector('#'+k)?.value.trim()||''
 const toggle=(a,k)=>a.includes(k)?a.filter(x=>x!==k):[...a,k]
 switch(action){
 case 'library':liftScreen='list';group=0;break
 case 'archiveList':liftScreen='archive';break
 case 'addLift':liftScreen='add';break
 case 'createLift':liftScreen='custom';break
 case 'newLift':{
  const name=value('newName'),muscle=value('newMuscle'),type=value('newType'),limit=num(value('limit'))
  if(!name||Object.values(catalog).some(e=>e.name.toLowerCase()===name.toLowerCase()))return toast('Vælg et nyt navn')
  if(value('limit')&&(!Number.isFinite(limit)||limit<=0))return toast('Angiv en positiv vægt')
  id=crypto.randomUUID()
  const target=limit||Object.values(muscles[muscle][1])[0]
  catalog[id]=book.library[id]={id,name,type,muscle,limit:target}
  muscles[muscle][1][id]=target
 }
 // New exercises and library selections can be tracked without a program.
 case 'track':
  book.archive=book.archive.filter(k=>k!==id)
  if(!book.tests.includes(id))book.tests.push(id)
  shelf=1
  if(!save())return
 case 'lift':return openLift(id)
 case 'favourite':book.favourites=toggle(book.favourites,exercise);save();return render(true)
 case 'archiveLift':book.archive=toggle(book.archive,exercise);save();liftScreen='list';break
 case 'assign':
  book.additions[id]=toggle(book.additions[id]||[],exercise)
  syncProgram(id);save();render(true);return toast('Gælder fra næste nye pas')
 case 'single':liftScreen='single';break
 case 'singleSave':{
  const e=catalog[exercise],day=value('singleDay'),m=value('singleMode')||'normal'
  const s={id:exercise,k:m==='body'?'':value('singleKg'),r:value('singleReps'),mode:m,d:value('singleDist'),done:true}
  if((e.id==='hold'&&!num(s.k))||!day||day>localDay(Date.now())||!valid(e,s)||e.id==='broad'&&!s.d)return toast('Tjek dato, belastning og antal')
  const h={location:Number(value("singlePlace")),id:crypto.randomUUID(),start:day===localDay(Date.now())?Date.now():+new Date(day+'T12:00:00'),single:true,name:'Test · '+e.name,sets:[s]}
  if(book.sessions.some(x=>x.single&&x.location===h.location&&localDay(x.start)===day&&x.sets.some(t=>t.id===exercise&&t.mode===m&&num(t.k)===num(s.k)&&+t.r===+s.r&&num(t.d)===num(s.d))))return toast('Samme resultat er allerede gemt på dagen')
  const before=rewards()
  if(!book.tests.includes(exercise))book.tests.push(exercise)
  book.sessions.push(h)
  if(!save())return
  refresh();progressPlace=h.location;openLift(exercise);rewardToast(before);return
 }
 }
 render()
}
function exerciseHeader(e){
 const lift=Object.values(currentBody().groups).flatMap(g=>g.lifts).find(x=>x.id===exercise)
 return btn('library','← Progression','plain')+'<div class="row"><h2>'+esc(exerciseTitle(e))+'</h2>'+btn('favourite',book.favourites.includes(e.id)?'★':'☆','star')+'</div>'+
 locationTabs()+(lift?'<small>Samlet rang · '+rankName(lift.score)+' · '+lift.score+' pt. · '+Math.min(3,lift.days)+'/3 dage</small>':'')+
 (canLog(e,progressPlace)?btn('single','＋ Registrer resultat','primary full')+goalPanel(e):'<p>Vælg øvelsens egen lokation eller Alle.</p>')+
 '<details class="manage"><summary>Programmer og arkiv</summary>'+(progressPlace===0&&canLog(e,0)&&!catalog[exercise].hand&&(!variants.slice(1).some(list=>list.some(p=>p.items.some(x=>x.id===exercise)))||inProgram(exercise))?programs.map((p,i)=>p.base.some(x=>x.id===exercise)?'<p>Fast i '+p.name+'</p>':btn('assign:'+i,((book.additions[i]||[]).includes(exercise)?'− Fjern fra ':'＋ Tilføj til ')+p.name,'entry')).join(''):'')+btn('archiveLift',book.archive.includes(exercise)?'Gendan':'Arkivér fra oversigten','plain')+'</details>'
}

let inspectPoint
function progression(){
 const e=catalog[exercise]
 if(liftScreen==='custom')return customForm()
 if(liftScreen==='single')return singleForm(e)
 if(liftScreen!=='detail')return libraryPage()
 let html=exerciseHeader(e)
 const visible=progressRows(exercise)
 const all=visible.flatMap(session=>{
  const sets=session.sets.filter(s=>s.id===exercise)
  return sets.length?[{session,sets}]:[]
 })
 if(!all.length)return html+'<div class="empty">Ingen registrerede sæt endnu.<br><small>Din første træning bliver dit udgangspunkt.</small></div>'
 const kinds=[...new Set(all.flatMap(x=>x.sets.map(s=>s.mode)))]
 if(!kinds.includes(mode))mode=kinds.at(-1)
 if(kinds.length>1||mode!=='normal')html+='<select aria-label="Belastning" id="mode">'+options(kinds.map(k=>[k,modes[k]]),mode)+'</select>'
 const rows=all.map(x=>({...x,sets:x.sets.filter(s=>s.mode===mode)})).filter(x=>x.sets.length)
 const choices=metrics(e,rows.flatMap(x=>x.sets))
 const m=choices.find(x=>x.id===metric)||(e.id==='broad'&&choices.find(x=>x.id==='cm'))||choices.find(x=>rows.at(-1).sets.some(s=>x.value(s)!=null))||choices[0]
 metric=m.id
 const pts=points(rows,m),first=pts[0],last=pts.at(-1),best=pts.reduce((a,b)=>a.v>=b.v?a:b)
 const summary=p=>m.id==='kg'||m.id.startsWith('w')?label(e,p.s):fmt(p.v)+' '+m.unit
 html+='<select id="metric" aria-label="Måling">'+options(choices.map(x=>[x.id,x.title]),metric)+'</select>'+
 '<section class="summary"><small>Seneste resultat · '+date(last.session.start)+' · '+locationName(last.session)+'</small><h2>'+esc(summary(last))+'</h2><strong>'+esc(delta(m,first,last))+'</strong></section>'+
 '<div class="row"><small>'+(m.record?'Personlig rekord':'Højeste registrering')+'</small>'+esc(summary(best))+'</div><div class="row"><small>Første resultat</small>'+esc(summary(first))+'</div>'+
 graph(pts,m,e)+choose('period',['1M','3M','6M','1Å','Alt'],period)+
 '<h4>Tidligere resultater · '+all.length+' pas</h4>'
 const scoped=progressPlace===-1?records(visible):prs
 const recordsForLift=all.flatMap(({session})=>(scoped.get(session.id)||[]).filter(r=>r.e.id===exercise).map(r=>'<p>'+date(session.start)+' · '+locationName(session)+' · '+esc(r.m.title)+' · '+fmt(r.p.v)+' '+r.m.unit+'</p>'))
 return html+(recordsForLift.length?'<details class="manage"><summary>Rekordhistorik</summary>'+recordsForLift.reverse().join('')+'</details>':'')+all.reverse().map(({session,sets})=>btn('open:'+historyRows.indexOf(session),'<small>'+date(session.start)+'<br>'+locationName(session)+'</small><div>'+sets.map(s=>esc(label(e,s))).join('<br>')+'</div>','entry row')).join('')
}
function graph(pts,m,e){
 const cutoff=new Date()
 cutoff.setHours(0,0,0,0)
 const day=cutoff.getDate()
 cutoff.setDate(1);cutoff.setMonth(cutoff.getMonth()-[1,3,6,12,0][period])
 cutoff.setDate(Math.min(day,new Date(cutoff.getFullYear(),cutoff.getMonth()+1,0).getDate()))
 const data=pts.filter(p=>period===4||p.session.start>=+cutoff)
 if(!data.length)return '<p class="empty">Ingen resultater i perioden</p>'
 const low=Math.min(...data.map(x=>x.v)),high=Math.max(...data.map(x=>x.v))
 const t=data[0].session.start,span=data.at(-1).session.start-t
 const xs=data.map(p=>span?42+282*(p.session.start-t)/span:183)
 const y=v=>high===low?87:148-122*(v-low)/(high-low)
 const path=data.map((p,i)=>xs[i]+','+y(p.v)).join(' ')
 function info(i){
  const p=data[i],prev=pts[pts.indexOf(p)-1]
  if(m.id==='bodyweight')return date(p.session.start)+' · '+fmt(p.v)+' kg<br>'+(prev?change(prev.v,p.v,'kg','')+' siden sidst':'Første vejning')
  return date(p.session.start)+' · '+locationName(p.session)+' · '+esc(m.id.startsWith('sum')?p.sets.map(s=>label(e,s)).join(' / '):label(e,p.s))+
   (m.id==='rm'||m.id.startsWith('sum')?' · '+fmt(p.v)+' '+m.unit:'')+'<br>'+esc(prev?delta(m,prev,p):'Første resultat')
 }
 inspectPoint=event=>{
  const svg=event.currentTarget,rect=svg.getBoundingClientRect()
  if(event.type==='pointerdown')svg.setPointerCapture(event.pointerId)
  const x=340*(event.clientX-rect.left)/rect.width
  const i=xs.reduce((a,v,b)=>Math.abs(v-x)<Math.abs(xs[a]-x)?b:a,0)
  svg.querySelector('#cursor').setAttribute('cx',xs[i])
  svg.querySelector('#cursor').setAttribute('cy',y(data[i].v))
  document.querySelector('#tip').innerHTML=info(i)
 }
 return `<div class="plot"><svg id="chart" viewBox="0 0 340 186" aria-label="Udvikling i ${m.unit}">
 <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".17"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 ${(low===high?[low]:[low,(low+high)/2,high]).map(v=>`<path d="M42 ${y(v)}H325" stroke="var(--line)"/><text y="${y(v)+4}">${fmt(v)}</text>`).join('')}
 ${span?`<polygon points="42,160 ${path} 324,160" fill="url(#wash)"/><polyline points="${path}" fill="none" stroke="currentColor" stroke-width="2"/>`:''}
 ${data.map((p,i)=>`<circle cx="${xs[i]}" cy="${y(p.v)}" r="3" fill="currentColor"/>`).join('')}
 <circle id="cursor" cx="${xs.at(-1)}" cy="${y(data.at(-1).v)}" r="5" stroke="var(--bg)" stroke-width="2" fill="currentColor"/>
 <text x="42" y="180">${date(t)}</text>${span?'<text x="324" text-anchor="end" y="180">'+date(t+span)+'</text>':''}</svg><small id="tip">${info(data.length-1)}</small></div>`
}

const oldWeights={}
const weekdays=['Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag','Søndag']
function weighWeekday(){return book.weighWeekday??1}
let weightDay=''
function measurements(){return {...oldWeights,...book.weights}}
function weightReminder(){
 if(new Date().getDay()!==weighWeekday()||measurements()[localDay(Date.now())])return ''
 return btn('weigh','<span>Vejedag i dag</span><strong>Indtast vægt →</strong>','row reminder')
}
function weightPage(){
 const values=measurements(),kg=values[weightDay]
 const pts=Object.keys(values).filter(day=>values[day]>0).sort().map(day=>({
  day,session:{start:Date.parse(day+'T12:00:00')},v:values[day]
 }))
 const first=pts[0],last=pts.at(-1),prev=pts.at(-2)
 const form=`<article class="weigh"><h3>Vejning</h3>
 <label>Fast vejedag<select id="weighWeekday">${options(weekdays.map((day,i)=>[(i+1)%7,day]),weighWeekday())}</select></label>
 <label>Dato<input type="date" id="weightDay" max="${localDay(Date.now())}" value="${weightDay}"></label>
 <div class="row"><input aria-label="Kropsvægt i kg" id="kg" inputmode="decimal" placeholder="Vægt i kg" value="${kg?fmt(kg):''}">
 ${btn('saveWeight',kg?'Gem ændring':'Gem vægt','primary')}</div>
 ${kg?btn('removeWeight','Slet vejning','plain'):''}</article>`
 if(!last)return form+'<p class="empty">Din første vejning bliver dit udgangspunkt.</p>'
 return form+`<section class="summary"><small>Seneste vægt · ${date(last.session.start)}</small><h2>${fmt(last.v)} kg</h2>
 ${prev?'<strong>'+change(prev.v,last.v,'kg','')+' siden sidst</strong><small class="block">'+change(first.v,last.v,'kg','')+' siden start</small>':''}</section>`+
 graph(pts,{id:'bodyweight',unit:'kg'})+choose('period',['1M','3M','6M','1Å','Alt'],period)+
 '<h4>Vejninger</h4>'+pts.reverse().map(p=>{
 const text='<small>'+date(p.session.start,'long')+'</small><span>'+fmt(p.v)+' kg</span>'
 return btn('weigh:'+p.day,text+'<small>Ret</small>','entry row')
 }).join('')
}
function saveWeight(){
 if(!weightDay||weightDay>localDay(Date.now()))return toast('Vælg i dag eller en tidligere dato')
 const value=document.querySelector('#kg').value.trim()
 if(!/^\d+([.,]\d{1,2})?$/.test(value)||num(value)<=0||num(value)>=1000)return toast('Angiv vægt i kg, fx 82,5')
 book.weights[weightDay]=num(value)
 if(save()){render();toast('Vejning gemt')}
}

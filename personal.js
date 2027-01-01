// Personal records use actual sets, independently of estimated strength ranks.
function goalUnit(e){
 if(e.type==='body')return 'reps med kropsvægt'
 if(perHand(e))return 'kg pr. hånd'
 if(e.id==='dead')return 'kg inkl. stang'
 if(e.id==='broad')return 'cm'
 if(timed(e))return 'sek.'
 return explosive(e)||e.type==='reps'?'reps':'kg'
}
function goalResult(e,place=progressPlace){
 const target=goalsAt(place)[e.id]
 let best=0
 for(const h of (place===-1&&machineSite[e.id]!==undefined?byPlace(machineSite[e.id]):byPlace(place)))for(const s of h.sets){
  if(s.id!==e.id||!valid(e,s)||s.mode==='unknown')continue
  if(e.type==='body'&&s.mode!=='body'||e.type.endsWith('bar')&&s.mode!=='total')continue
  const value=e.id==='broad'?num(s.d):e.type==='body'||e.type==='reps'||timed(e)||explosive(e)?num(s.r):num(s.k)
  best=Math.max(best,value)
 }
 return {target,best,percent:target?Math.min(100,Math.floor(best*100/target)):0}
}
function goalPanel(e){
 const {target,best,percent}=goalResult(e),unit=goalUnit(e)
 return `<details class="goal"><summary>${target?
 `<div class="row"><b>${best?fmt(best):'–'} / ${fmt(target)} ${unit}</b><span>${percent===100?'Nået ✓':percent+' %'}</span></div>
 <progress value="${percent}" max="100"></progress><small>Personlig rekord · Rediger mål</small>`:
 '+ Sæt personligt mål'}</summary>
 <label for="goal">Dit mål i ${unit}</label>
 <div class="row"><input id="goal" inputmode="decimal" value="${target||''}">${btn('goalSave','Gem','primary')}${target?btn('goalRemove','Fjern'):''}</div></details>`
}
function updateGoal(remove){
 const input=root.querySelector('#goal').value.trim(),n=num(input)
 if(!remove&&(!/^\d+([.,]\d{1,2})?$/.test(input)||!Number.isFinite(n)||n<=0||
 (/^(reps|sek)/.test(goalUnit(catalog[exercise]))&&!Number.isInteger(n))))
  return toast('Angiv et positivt mål. Brug hele reps og sekunder.')
 const goals=goalsAt(progressPlace)
 if(remove)delete goals[exercise]
 else goals[exercise]=n
 if(save())render(true)
}
function balancePage(){
 const groups=Object.values(muscles).map(([name,map])=>{
  const ids=Object.keys(map),goals=ids.filter(id=>goalsAt(book.place)[id])
  const measured=goals.map(id=>({id,...goalResult(catalog[id],book.place)})).filter(x=>x.best).sort((a,b)=>a.percent-b.percent)
  const score=measured.length?Math.round(measured.reduce((sum,g)=>sum+g.percent,0)/measured.length):null
  const id=measured[0]?.id||goals[0]||ids[0]
  return {name,id,score,hasGoal:goals.length>0}
 })
 return '<h3>Muskelbalance · '+places[book.place]+'</h3><p>Gennemsnit af dine mål med registrerede sæt. Tryk på en muskelgruppe for at se øvelsen længst fra målet.</p>'+
 groups.sort((a,b)=>(a.score??101)-(b.score??101)).map(({name,id,score,hasGoal})=>
 btn('goalOpen:'+id,`<div class="row"><b>${name}</b><span>${score===null?hasGoal?'Afventer sæt':'Sæt mål':score+' %'} ›</span></div>
 <small>${esc(catalog[id].name)}</small>${score===null?'':`<progress value="${score}" max="100"></progress>`}`,'entry balance')).join('')
}
function restLabel(w){
 return w.rest?Date.now()>=w.rest.end?'Klar ✓':duration(w.rest.end-Date.now()+999):'Pause'
}
function restPanel(w){
 const seconds=book.restSeconds??90
 return `<div class="row rest"><b id="remaining" role="timer">${restLabel(w)}</b>
 <select aria-label="Automatisk pause" id="restSeconds">${options([0,30,60,90,120,150,180,240,300].map(n=>[n,n?duration(n*1000):'Fra']),seconds)}</select>
 ${w.rest?btn('skipRest','Spring over','plain'):''}</div>`
}

// Derived from saved history so corrections and deletions never duplicate XP.
function rewards(){
 const sessions=historyRows.filter(h=>h.sets.length&&Number.isFinite(h.start)&&localDay(h.start)<=localDay(Date.now()))
 const sets=sessions.flatMap(h=>h.sets)
 const workouts=sessions.filter(h=>!h.single)
 const weeks=new Map()
 for(const h of workouts){
  const week=mondayOf(localDay(h.start))
  if(!weeks.has(week))weeks.set(week,new Set())
  weeks.get(week).add(h.name)
 }
 const plans=[...weeks.values()].filter(w=>names.every(n=>w.has(n))).length
 const records=sessions.filter(h=>prs.get(h.id)?.length).length
 const tracks=[
  ['Pas',workouts.length,[1,5,10,25,50,100,200,500],['Første pas','Godt i gang','Tocifret','Fast inventar','Halvt hundrede','Hundrede pas','Veteran','Legende']],
  ['Sæt',sets.length,[10,50,100,500,1000,5000],['Ti på tavlen','Håndværk','Sæt for sæt','Maskinen','Tusind sæt','Ustoppelig']],
  ['Kg løftet',liftedKg(sets),[1000,10000,50000,100000,500000,1000000],['Første ton','Ti tons','Sværvægter','Hundrede tons','Halv million','Millionklubben']],
  ['Resultater med rekord',sessions.filter(h=>prs.get(h.id)?.length).length,[1,5,10,25,50,100],['Nyt personligt bedste','Rekordjagt','Ti gennembrud','Grænsebryder','Stærkere igen','Rekordmester']]
 ]
 const badges=tracks.flatMap(([label,value,marks,titles])=>marks.map((mark,i)=>({
  title:titles[i],label,value,mark,won:value>=mark
 })))
 const goals=[0,1,2,-1].flatMap(place=>Object.keys(goalsAt(place)).filter(id=>catalog[id]).map(id=>{
  const e=catalog[id],{best,target}=goalResult(e,place)
  return {id,title:e.name+' · '+(shortPlaces[place]||'Alle'),label:goalUnit(e),value:best,mark:target,won:best>=target}
 }))
 const all=[...goals,...badges]
 const next=[...goals,...tracks.map(([label])=>badges.find(b=>b.label===label&&!b.won)).filter(Boolean)]
  .filter(b=>!b.won).sort((a,b)=>b.value/b.mark-a.value/a.mark)
 const bonus=badges.filter(b=>b.won).reduce((n,b)=>n+[25,50,75,100,150,200,225,250][tracks.find(t=>t[0]===b.label)[2].indexOf(b.mark)],0)
 const xp=workouts.length*50+sets.length*2+records*20+plans*75+goals.filter(g=>g.won).length*100+bonus
 let level=1,progress=xp
 while(progress>=150+50*level){progress-=150+50*level;level++}
 return {xp,level,progress,needed:150+50*level,next,all,won:all.filter(b=>b.won)}
}
function levelPage(){
 const {xp,level,progress,needed,next,won,all}=rewards()
 const line=b=>`<div class="award ${b.won?'earned':''}">
 <span aria-hidden="true">${b.won?'✓':'◇'}</span><div><b>${esc(b.title)}</b>
 <small>${b.id?fmt(b.value)+' / '+fmt(b.mark)+' '+b.label:b.label+' · '+fmt(b.value)+' / '+fmt(b.mark)}</small>
 ${b.won?'':`<progress value="${b.value}" max="${b.mark}"></progress>`}</div></div>`
 return `<h1>Level</h1><section class="rewards"><header class="levelHeader">
 <div class="row"><b>Level ${level}</b><small>${needed-progress} XP til næste level</small></div>
 <progress value="${progress}" max="${needed}"></progress>
 <div class="row"><small>${next.length?'Næste · '+esc(next[0].title):'Alle mål nået'}</small><b>${won.length}/${all.length} mærker</b></div></header>
 <details><summary>${fmt(xp)} XP · Sådan får du point</summary><p>${fmt(xp)} XP i alt · 50 pr. pas, 2 pr. sæt, 20 pr. registrering med rekord. Enkeltløft giver kun sæt og eventuelle bonusser.</p><p>Alle tre programmer i samme uge giver 75 XP. Mærker giver 25–250 XP. Hvert opnået aktivt mål giver 100 XP. Ændringer i mål og historik genberegner XP.</p></details>
 <h4>Næste milepæle</h4>${next.map(line).join('')||'Alle nået'}
 <p>Tilføj dine egne mål under Progression. Kun løft med kendt vægt tæller til samlet kg.</p>
 <h4>Personlige achievements</h4>
 ${won.map(line).join('')||'<small>Gem dit første pas for at få dit første mærke.</small>'}
 <details><summary>Alle kommende mærker</summary>${all.filter(b=>!b.won).map(line).join('')||'Alle nået'}</details>
 </section>`
}

const icons=['M2 9v6m3-9v12m14-12v12m3-9v6M5 12h14','M3 18l7-7 4 3 7-9m-6 0h6v6','M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2','M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0']
icons.push('M5 4h14v4a7 7 0 0 1-14 0ZM12 15v5M7 21h10M5 6H2v3l4 3M19 6h3v3l-4 3')
let returnPage=2,profileView=0
function render(stay=false){
 const pos=scrollY
 root.innerHTML=working()?workout():[home,progression,historyPage,profilePage,levelPage][page]()
 nav.innerHTML=['Træning','Progression','Historik','Profil','Level'].map((name,i)=>btn('page:'+i,`<svg width="23" height="23" viewBox="0 0 24 24"><path d="${icons[i]}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"/></svg>${name}`,page===i?'selected':'')).join('')
 const chart=document.querySelector('#chart')
 if(chart)chart.onpointerdown=chart.onpointermove=inspectPoint
 scrollTo(0,stay?pos:0)
}
let timeout
function toast(message){
 const box=document.querySelector('output')
 box.textContent=message
 clearTimeout(timeout);timeout=setTimeout(()=>box.textContent='',3000)
}
function navigate(i){
 document.querySelector('output').textContent=''
 if(edit&&!confirm('Forlad uden at gemme rettelser?'))return
 page=i;active=detail=edit=null
 render()
}
document.addEventListener('click',event=>{
 const go=event.target.closest('[data-go]')?.dataset.go
 if(!go)return
 const [action,index]=go.split(':'),i=+index,w=working()
 switch(action){
 case 'goalSave':case 'goalRemove':return updateGoal(action==='goalRemove')
 case 'goalOpen':progressPlace=book.place;page=1;return openLift(index)
 case 'library':case 'addLift':case 'archiveList':case 'createLift':case 'newLift':case 'track':case 'lift':case 'favourite':case 'archiveLift':case 'assign':case 'single':case 'singleSave':return libraryAction(action,index)
 case 'stage':compareBody=i===0;return render(true)
 case 'skipRest':delete w.rest;save();return render(true)
 case 'profile':if(i===3)return navigate(4);profileView=i;break
 case 'muscle':case 'ranks':case 'month':case 'year':case 'day':case 'checkin':
  return activityAction(action,index)
 case 'page':if(i===1&&!edit){liftScreen='list';group=0}return navigate(i)
 case 'place':
  book.place=progressPlace=i;save();break
 case 'progressPlace':
  progressPlace=i-1;metric=mode='';break
 case 'skipExercise':{
  const skipped=!w.sets[i].skipped
  for(const s of w.sets)if(s.id===w.sets[i].id)s.skipped=skipped
  save();return render(true)
 }
 case 'start':start(i);break
 case 'finish':return finish()
 case 'check':{
  const s=w.sets[i]
  if(!s.done&&!valid(definition(s),s))return toast('Tjek belastning og antal. Brug positive tal.')
  s.done=!s.done
  if(!edit){
   const seconds=book.restSeconds??90
   if(s.done&&seconds&&w.sets.some(set=>!set.done&&!set.skipped))w.rest={index:i,end:Date.now()+seconds*1000}
   else if(s.done||w.rest?.index===i)delete w.rest
   save()
  }
  return render(true)
 }
 case 'reuse':{
  const id=w.sets[i].id,previous=previousSets(w,id)
  w.sets.filter(s=>s.id===id).forEach((s,j)=>{
   if(!s.done&&previous[j])Object.assign(s,{...previous[j],done:false})
  })
  save();return render(true)
 }
 case 'discard':
  if(active){
   if(!confirm('Kassér hele kladden?'))return
   delete book.drafts[slot(active)]
   save()
  }
  edit=active=null;break
 case 'weigh':liftScreen='list';page=1;active=detail=edit=null;group=3;weightDay=index||localDay(Date.now());break
 case 'saveWeight':return saveWeight()
 case 'removeWeight':
  if(!confirm('Slet vejningen den '+date(weightDay)+'?'))return
  book.weights[weightDay]=null
  if(!save())return
  weightDay=localDay(Date.now());break
 case 'group':liftScreen='list';group=i===2?3:0
 if(group===3)weightDay=localDay(Date.now());else shelf=i
 break
 case 'period':period=i;return render(true)
 case 'historyPlace':historyPlace=i-1;break
 case 'filter':filter=i;break
 case 'open':returnPage=page;detail=historyRows[i];page=2;break
 case 'back':page=returnPage;detail=null;break
 case 'edit':edit=structuredClone(detail);break
 case 'delete':
  if(!confirm('Slet denne træning fra historik og progression?'))return
  book.sessions=book.sessions.filter(s=>s.id!==detail.id)
  if(detail.legacy)book.removed.push(detail.id)
  if(!save())return
  refresh();detail=null;break
 }
 render()
})
root.oninput=({target:t})=>{
 if(t.id==='searchLift'){
  const items=[...root.querySelectorAll('.libraryItem')]
  for(const item of items)item.hidden=!item.textContent.toLowerCase().includes(t.value.trim().toLowerCase())
  root.querySelector('#noMatch').hidden=items.some(x=>!x.hidden)
  return
 }
 if(!t.dataset.field)return
 const s=working().sets[t.dataset.index]
 s[t.dataset.field]=t.value.trim()
 if(t.dataset.field==='mode'){
  s.k=''
  render(true)
 }
 if(!edit)save()
}
root.onchange=({target:t})=>{
 if(t.id==='singleMode'){root.querySelector('#loadField').hidden=t.value==='body';return}
 if(t.id==='restSeconds'){
  const seconds=Number(t.value),previous=book.restSeconds??90
  book.restSeconds=seconds
  if(!seconds||active.rest?.end<=Date.now())delete active.rest
  else if(active.rest)active.rest.end+=(seconds-previous)*1000
  save();return render(true)
 }
 if(t.id==='muscle'){selectedMuscle=t.value;return render(true)}
 if(t.id==='weighWeekday'){
  book.weighWeekday=Number(t.value)
  if(save())toast('Vejedag gemt')
  return
 }
 if(t.id==='weightDay'){
  if(!t.value||t.value>localDay(Date.now())){
   t.value=weightDay
   return toast('Vælg i dag eller en tidligere dato')
  }
  weightDay=t.value
 }
 else if(t.id==='exercise'){exercise=t.value;mode=metric=''}
 else if(t.id==='mode'){mode=t.value;metric=''}
 else if(t.id==='metric')metric=t.value
 else return
 render(true)
}
root.onfocusin=e=>{
 if(e.target.matches('input'))setTimeout(()=>{if(document.activeElement===e.target)e.target.scrollIntoView({block:'center'})},240)
}
setInterval(()=>{
 const remaining=document.querySelector('#remaining')
 if(remaining&&active){
  const label=restLabel(active)
  if(label!==remaining.textContent){
   remaining.textContent=label
   if(label==='Klar ✓')toast('Pausen er slut')
  }
 }
 const t=document.querySelector('time');if(t&&active)t.textContent=duration(Date.now()-active.start)},1000)
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.data?.type!=='harpex-simulator')return
 if(e.data.action==='home')navigate(0)
 if(e.data.action==='theme')document.documentElement.dataset.theme=e.data.theme
})
init()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offlinevisning kunne ikke aktiveres'))


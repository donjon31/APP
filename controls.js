const icons=['M2 9v6m3-9v12m14-12v12m3-9v6M5 12h14','M3 18l7-7 4 3 7-9m-6 0h6v6','M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2']
function render(stay=false){
 const pos=scrollY
 root.innerHTML=working()?workout():[home,progression,historyPage][page]()
 nav.innerHTML=['Træning','Progression','Historik'].map((name,i)=>btn('page:'+i,`<svg width="23" height="23" viewBox="0 0 24 24"><path d="${icons[i]}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"/></svg>${name}`,page===i?'selected':'')).join('')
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
 if(edit&&!confirm('Forlad uden at gemme rettelser?'))return
 page=i;active=detail=edit=null
 render()
}
document.addEventListener('click',event=>{
 const go=event.target.closest('[data-go]')?.dataset.go
 if(!go)return
 const [action,index]=go.split(':'),i=+index,w=working()
 switch(action){
 case 'ranks':case 'activity':case 'month':case 'year':case 'day':case 'checkin':
  return activityAction(action,index)
 case 'page':return navigate(i)
 case 'start':start(i);break
 case 'finish':return finish()
 case 'check':{
  const s=w.sets[i]
  if(!s.done&&!valid(definition(s),s))return toast('Tjek belastning og antal. Brug positive tal.')
  s.done=!s.done
  if(!edit)save()
  return render(true)
 }
 case 'reuse':{
  const id=w.sets[i].id,previous=historyRows.findLast(h=>h.sets.some(s=>s.id===id)).sets.filter(s=>s.id===id)
  w.sets.filter(s=>s.id===id).forEach((s,j)=>{
   if(!s.done&&previous[j])Object.assign(s,{...previous[j],done:false})
  })
  save();return render(true)
 }
 case 'discard':
  if(active){
   if(!confirm('Kassér hele kladden?'))return
   delete book.drafts[names.indexOf(active.name)]
   save()
  }
  edit=active=null;break
 case 'weigh':page=1;active=detail=edit=null;group=3;weightDay=index||localDay(Date.now());break
 case 'saveWeight':return saveWeight()
 case 'removeWeight':
  if(!confirm('Slet vejningen den '+date(weightDay)+'?'))return
  book.weights[weightDay]=null
  if(!save())return
  weightDay=localDay(Date.now());break
 case 'group':group=i;if(i===3){weightDay=localDay(Date.now());break}
 exercise=programs[i].items[0].id;metric=mode='';break
 case 'period':period=i;return render(true)
 case 'filter':filter=i;break
 case 'open':detail=historyRows[i];page=2;break
 case 'back':detail=null;break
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
setInterval(()=>{const t=document.querySelector('time');if(t&&active)t.textContent=duration(Date.now()-active.start)},1000)
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.data?.type!=='harpex-simulator')return
 if(e.data.action==='home')navigate(0)
 if(e.data.action==='theme')document.documentElement.dataset.theme=e.data.theme
})
init()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offlinevisning kunne ikke aktiveres'))


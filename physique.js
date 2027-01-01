// Game targets in kg (or seconds for plank), not population norms.
const muscles={
 chest:['Bryst',{press:120,fly:85}],back:['Ryg',{row:115,pull:125}],
 shoulders:['Skuldre',{shoulder:85,lateral:55}],biceps:['Biceps',{curl:55}],
 triceps:['Triceps',{tri:65}],grip:['Underarme',{hold:55}],
 core:['Core',{plank:45}],quads:['Forlår',{squat:165,leg:300,extension:120}],
 glutes:['Baller',{squat:165,dead:200}],ham:['Baglår',{lying:90,nordic:110,dead:200}],
 calves:['Lægge',{calf:160}]
}
let selectedMuscle='chest'
let compareBody=false
function physique(rows,weights){
 const best={},dates=Object.keys(weights).filter(d=>weights[d]>0).sort(),today=localDay(Date.now())
 for(const h of rows){
  if(!Number.isFinite(h.start)||localDay(h.start)>today)continue
  const day=localDay(h.start),body=weights[dates.findLast(d=>d<=day)]
  for(const s of h.sets){
   const e=catalog[s.id]
   if(!e||explosive(e)||s.mode==='unknown'||!valid(e,s))continue
   let kg=num(s.k)
   if(e.type==='body'){
    if(!body)continue
    kg=body*(e.id==='pushup'?.65:1)+(s.mode==='assist'?-kg:s.mode==='plus'?kg:0)
   }
   if(e.type==='bar'&&s.mode!=='total')continue
   const value=['plank','side','bug'].includes(s.id)?+s.r:(80/(body||80))*(s.id==='hold'?kg*Math.min(1,s.r/30):kg*(+s.r===1?1:1+Math.min(10,+s.r)/30))
   if(value<=0)continue
   const days=best[s.id]??={}
   if(!days[day]||days[day].value<value)days[day]={value,s,start:h.start}
  }
 }
 const groups={}
 for(const [key,[name,targets]] of Object.entries(muscles)){
  const lifts=Object.entries(targets).map(([id,base])=>{
   const top=Object.values(best[id]||{}).sort((a,b)=>b.value-a.value).slice(0,3)
   const target=catalog[id].limit||base*1.35
   const score=Math.min(1000,Math.floor(top.reduce((sum,x)=>sum+Math.min(1,x.value/target),0)*1000/3+1e-8))
   return {id,target,...top[0],days:top.length,score}
  }).sort((a,b)=>b.score-a.score)
  groups[key]={name,lifts,score:lifts[0].score}
 }
 const score=Math.floor(Object.values(groups).reduce((n,g)=>n+g.score,0)/Object.keys(groups).length)
 return {groups,score}
}
function currentBody(){return physique(historyRows,measurements())}
let figureSerial=0
// Muscle outlines in the 1254 × 1254 artwork. Mirror about each spine.
function figure(groups,back){
 const uid='fig'+(++figureSerial),cx=back?904:343
 const regions=back?[
 ['back',904,302,.13,'M904 152L865 158Q863 198 788 216Q811 234 791 298Q810 368 823 423L904 500Z'],
 ['shoulders',788,256,.19,'M819 218Q748 214 749 315Q770 277 810 257Z'],
 ['triceps',765,355,.23,'M789 281Q812 320 762 421L728 411Q737 326 789 281Z'],
 ['grip',728,463,.16,'M730 403Q761 411 774 432L704 574L674 564Q695 437 730 403Z'],
 ['glutes',898,602,.08,'M904 521L808 523L784 636Q831 667 904 630Z'],
 ['ham',844,751,.14,'M788 689L895 693L864 817L805 815Z'],
 ['calves',816,940,.2,'M804 857Q752 936 792 1032L819 1061Q877 945 857 857Z']
 ]:[
 ['core',343,438,.08,'M343 350L250 334L266 420L254 504L343 529Z'],
 ['chest',343,280,.13,'M343 232Q307 215 266 225L238 293Q249 359 343 329Z'],
 ['shoulders',236,264,.2,'M269 221Q193 192 193 319Q227 302 269 221Z'],
 ['biceps',215,350,.25,'M238 297Q253 341 205 417L176 402Q185 331 238 297Z'],
 ['grip',177,466,.18,'M174 405Q136 453 117 565L147 575Q214 467 215 418Z'],
 ['quads',282,748,.15,'M228 687L334 692L299 817L245 819Z'],
 ['calves',259,950,.2,'M242 861Q195 948 236 1046L266 1061Q315 955 298 863Z']
 ]
 const layers=regions.map(([key,x,y,growth,path])=>{
  const ratio=groups[key].score/1000,id=uid+key
  const side=mirror=>{
   const anchor=mirror?2*cx-x:x
   const outline=`d="${path}" transform="${mirror?'translate('+2*cx+' 0) scale(-1 1)':'translate(0 0)'}"`
   const clip=id+Number(mirror)
   return `<g transform="translate(${anchor} ${y}) scale(${1+growth*ratio} ${1+.045*ratio}) translate(${-anchor} ${-y})">
    <clipPath id="${clip}"><path ${outline}/></clipPath>
    <g clip-path="url(#${clip})" pointer-events="none"><use href="#${uid}" ${key===selectedMuscle?'filter="url(#'+uid+'tint)"':''}/></g>
    <path data-go="muscle:${key}" ${outline} fill="transparent"><title>${groups[key].name}</title></path></g>`
  }
  return side(false)+side(true)
 }).join('')
 return `<svg class="athlete" viewBox="${cx-274} 0 548 1240" aria-label="${back?'Bagside':'Forside'}">
 <defs><image id="${uid}" href="img/athlete-lean.png" width="1254" height="1254"/>
 <filter id="${uid}tint" color-interpolation-filters="sRGB"><feColorMatrix values="1.1 0 0 0 .08  0 .52 0 0 0  0 0 .38 0 0  0 0 0 1 0"/></filter></defs>
 <clipPath id="${uid}crop"><rect x="${cx-274}" width="548" height="1240"/></clipPath><g clip-path="url(#${uid}crop)"><use href="#${uid}" pointer-events="none"/>${layers}</g></svg>`
}
function bodyPanel(groups){
 const first=compareBody?physique(historyRows.slice(0,1),measurements()).groups:groups
 const g=first[selectedMuscle]
 return `<div class="bodyPanel">
 ${choose('stage',['Første pas','Nu'],compareBody?0:1)}
 <div class="figures">${figure(first,false)}${figure(first,true)}</div>
 <small class="bodyHint">Spilfigur · Tryk på en muskel for at se din rang</small>
 <select aria-label="Muskelgruppe" id="muscle">${options(Object.entries(first).map(([id,m])=>[id,m.name+' · '+rankName(m.score)+' · '+m.score+' pt.']),selectedMuscle)}</select>
 ${g.lifts.map(l=>btn('lift:'+l.id,`<b>${esc(exerciseTitle(catalog[l.id]))}</b><small class="block">${rankName(l.score)} · ${l.score} pt. · ${l.days}/3 dage</small>
 <small>${l.s?esc(label(catalog[l.id],l.s))+' · '+date(l.start):catalog[l.id].type==='body'?'Kræver løft og vejning på dagen eller før':l.id==='dead'?'Registrér inkl. stang':'Registrer resultat ›'}</small>`,'entry')).join('')}
 <details><summary>Sådan beregnes din rang</summary>
 <p>Hver øvelse bruger dit bedste sæt på tre forskellige dage. Hver dag kan give op til en tredjedel af 1.000 point. Din bedste øvelse tæller for gruppen. Din rang er gennemsnittet af alle 11 grupper.</p>
 <p>Kg × (1 + reps / 30), højst 10 reps. Enkeltløft bruger kg alene. Vi omregner til 80 kg kropsvægt ud fra din seneste vejning på eller før dagen. Uden vejning bruges 80 kg. Kropsvægtsøvelser kræver vejning. Push-ups regnes som 65 % af kropsvægten.</p>
 <p>Farmer Hold tæller pr. hånd op til 30 sekunder. Planken tæller i sekunder. Grænserne er spilregler. Figuren viser din score, ikke målt muskelmasse.</p>
 </details></div>`
}

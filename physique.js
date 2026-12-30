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
function physique(rows,weights){
 const best={},dates=Object.keys(weights).filter(d=>weights[d]>0).sort()
 for(const h of rows){
  if(!Number.isFinite(h.start)||localDay(h.start)>localDay(Date.now()))continue
  const body=weights[dates.findLast(d=>d<=localDay(h.start))]
  for(const s of h.sets){
   const e=catalog[s.id]
   if(!e||explosive(e)||s.mode==='unknown'||!valid(e,s))continue
   let kg=num(s.k)
   if(e.type==='body'){
    if(!body)continue
    kg=body+(s.mode==='assist'?-kg:s.mode==='plus'?kg:0)
   }
   if(e.type==='bar'&&s.mode!=='total')continue
   const value=s.id==='plank'?+s.r:s.id==='hold'?kg*Math.min(1,s.r/30):
    kg*(+s.r===1?1:1+Math.min(10,+s.r)/30)
   if(value>0&&(!best[s.id]||value>best[s.id].value))best[s.id]={value,s,start:h.start}
  }
 }
 const groups={}
 for(const [key,[name,targets]] of Object.entries(muscles)){
  const lifts=Object.entries(targets).map(([id,target])=>({id,target,...best[id],score:Math.min(100,Math.floor(100*(best[id]?.value||0)/target))}))
  lifts.sort((a,b)=>b.score-a.score)
  groups[key]={name,lifts,score:lifts[0].score}
 }
 const score=Math.floor(Object.values(groups).reduce((n,g)=>n+g.score,0)/Object.keys(groups).length)
 return {groups,score}
}
function currentBody(){return physique(historyRows,measurements())}
// Coordinates follow the two 1254px views of the anatomy illustration.
let figureSerial=0
function figure(groups,back){
 const uid='anatomy'+(++figureSerial),cx=back?906:347
 const regions=back?[
 ['back',902,308,'M905 147 Q874 165 790 211 L846 233 Q854 292 777 310 Q773 377 806 408 L808 490 Q852 467 905 513Z',.06],
 ['shoulders',810,258,'M847 227 Q746 173 716 306 Q761 287 808 248Z',.14],
 ['triceps',776,362,'M766 280 Q719 293 700 347 L695 405 L733 440 Q787 393 780 328Z',.14],
 ['grip',735,472,'M696 397 Q663 423 654 570 L695 580 Q700 545 740 501 L757 420 733 441Z',.12],
 ['glutes',905,564,'M905 520 L801 510 770 641 905 658Z',.08],
 ['ham',891,740,'M769 642 Q749 704 777 787 L772 858 844 874 Q875 830 903 658Z',.12],
 ['calves',841,951,'M772 852 Q728 951 765 1004 L786 1093 810 1093 Q820 1035 848 981 L844 870Z',.15]
 ]:[
 ['core',347,438,'M347 321 Q297 362 232 325 L251 424 245 520 347 540Z',.06],
 ['shoulders',232,259,'M275 217 Q157 184 159 311 L177 338 Q216 276 275 217Z',.13],
 ['chest',345,279,'M344 230 Q314 218 275 219 Q241 248 220 296 Q248 360 328 330 Q351 321 344 230Z',.095],
 ['biceps',220,364,'M222 297 Q178 311 159 389 L171 431 Q214 425 226 342Z',.19],
 ['grip',184,463,'M148 391 Q108 418 97 569 L137 583 Q144 553 188 504 L204 421 170 443Z',.14],
 ['quads',325,734,'M212 642 Q194 713 223 787 L225 819 274 796 301 827 Q333 789 344 659Z',.12],
 ['calves',279,940,'M220 849 Q178 917 203 1023 L222 1091 259 1091 Q258 1044 294 984 L286 882Z',.13]
 ]
 const maturity=Object.values(groups).reduce((sum,g)=>sum+g.score,0)/(100*Object.keys(groups).length)
 const build='translate('+cx+' 1220) scale('+(.76+.24*maturity)+' '+(.93+.07*maturity)+') translate('+(-cx)+' -1220)'
 const layers=regions.map(([key,x,y,path,growth])=>{
  const g=groups[key],a=g.score/100,id=uid+key
  const both='<path d="'+path+'"/><path transform="translate('+2*cx+' 0) scale(-1 1)" d="'+path+'"/>'
  return `<defs><clipPath id="${id}">${both}</clipPath></defs>`+
   [false,true].map(right=>{
    const anchor=right?2*cx-x:x
    return `<g transform="translate(${anchor} ${y}) scale(${1+growth*a} ${1+.045*a}) translate(${-anchor} ${-y})">
    <g clip-path="url(#${id})" pointer-events="none">
    <use href="#${uid}" clip-path="url(#${uid}${right?'R':'L'})" ${selectedMuscle===key?'filter="url(#'+uid+'red)"':''}/></g>
    <path data-go="muscle:${key}" fill="transparent" ${right?'transform="translate('+2*cx+' 0) scale(-1 1)"':''} d="${path}"><title>${g.name} · ${g.score}</title></path></g>`
   }).join('')
 }).join('')
 return `<svg class="athlete" viewBox="${cx-287} 0 574 1230" aria-label="${back?'Bagside':'Forside'}">
 <defs>
 <clipPath id="${uid}Crop"><rect x="${cx-276}" width="552" height="1254"/></clipPath>
 <image id="${uid}" href="img/athlete.png" width="1254" height="1254"/>
 <clipPath id="${uid}L"><rect width="${cx}" height="1254"/></clipPath>
 <clipPath id="${uid}R"><rect x="${cx}" width="630" height="1254"/></clipPath>
 <filter id="${uid}red" color-interpolation-filters="sRGB"><feColorMatrix values="1.25 0 0 0 .04  0 .46 0 0 -.03  0 0 .29 0 -.02  0 0 0 1 0"/></filter>
 </defs><g transform="${build}" clip-path="url(#${uid}Crop)"><use href="#${uid}" pointer-events="none"/>${layers}</g></svg>`
}
function bodyPanel(groups){
 const g=groups[selectedMuscle],next=ranks[tier(g.score)+1]
 return `<div class="bodyPanel">
 <small class="bodyHint">Tryk på en muskel for at se dine løft</small><div class="figures">${figure(groups,false)}${figure(groups,true)}</div>
 <select aria-label="Muskelgruppe" id="muscle">${options(Object.entries(groups).map(([id,m])=>[id,m.name+' · '+ranks[tier(m.score)][0]+' · '+m.score+' pt.']),selectedMuscle)}</select>
 ${g.lifts.map(l=>`<div class="lift"><div class="row"><b>${catalog[l.id].name}</b><small>${l.score} pt.</small></div>
 <small>${l.s?esc(label(catalog[l.id],l.s))+' · '+date(l.start):'Intet tællende sæt endnu'}</small>
 ${!l.s&&['pull','nordic'].includes(l.id)?'<small class="block">Kræver en vejning senest på træningsdagen.</small>':!l.s&&l.id==='dead'?'<small class="block">Registrér vægten inkl. stang.</small>':next&&l.s?'<small class="block">'+ranks[tier(g.score)+1][0]+' ved '+fmt(Math.ceil(l.target*next[1])/100)+(l.id==='plank'?' sek.':l.id==='hold'?' kg pr. hånd i 30 sek.':' kg i beregnet løftestyrke')+'</small>':''}</div>`).join('')}
 <details><summary>Sådan beregnes din rang</summary>
 <p>Det bedste løft i hver gruppe tæller. Din samlede score er gennemsnittet af alle 11 grupper, også dem uden løft. Hver gruppe giver op til 100 point.</p>
 <p>Et enkeltløft tæller med sin vægt. Ved flere reps bruger vi kg × (1 + reps / 30), højst 10 reps. Trap Bar tæller kun med stang. Pull-ups og Nordic bruger seneste vejning på eller før dagen, plus ekstra kg eller minus hjælp.</p>
 <p>Farmer Hold tæller pr. hånd, forholdsmæssigt op til 30 sekunder. Planken tæller i sekunder. Figuren viser din spilscore, ikke målt muskelmasse.</p>
 </details></div>`
}

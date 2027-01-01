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
// Each atlas contains three pairs. Coordinates are the front centres,
// clear half-widths, silhouette scale and anatomical landmarks in source pixels.
const builds=[
 [0,235,134,.86,79,57,38,26],
 [0,906,144,.89,94,67,48,30],
 [1,250,147,.95,90,64,47,30],
 [0,1612,147,1,96,66,50,31],
 [1,882,153,.99,103,71,53,33],
 [2,204,157,1.04,106,74,55,36],
 [1,1562,164,1.04,115,78,59,39],
 [2,875,166,1.07,124,80,61,41],
 [2,1606,182,1.09,148,88,68,46]
]
function figure(groups,back){
 const uid='fig'+(++figureSerial)
 const mean=Object.values(groups).reduce((sum,g)=>sum+g.score,0)/Object.keys(groups).length
 const level=tier(Math.floor(mean)),[sheet,front,fw,scale,shoulder,pec,arm,leg]=builds[level]
 // Align one rear view from the 3×3 sheet with the front view's coordinate system.
 const half=back?201:fw
 const width=back?[.77,.87,.93,.97,1,1.04,1.06,1.07,1.05][level]:scale
 const rearX=[269,805,1342][level%3],rearY=[0,326,652][Math.floor(level/3)]
 const artwork=back?
  `<image id="${uid}" transform="translate(0 6) scale(2.22) translate(${-rearX} ${-rearY})" href="img/backs.png" width="1610" height="977"/>`:
  `<image id="${uid}" x="${-front}" href="img/build-${sheet}.png" width="2172" height="724"/>`
 // Shapes follow the left side in spine-relative coordinates, then mirror.
 const b=shoulder-14,f=b+20
 const regions=[
  ['shoulders',pec,154,32,31,.18],
  [back?'triceps':'biceps',b,211,arm*.52,41,.25],
  ['grip',f,280,arm*.48,48,.2],
  [back?'ham':'quads',leg,443,leg*.93,54,.18],
  ['calves',leg+7,560,leg*.8,59,.23],
  ...(back?[['glutes',leg,354,leg,39,.14],['back',0,192,pec,87,.16]]:
    [['core',0,256,pec*.7,50,.12],['chest',0,170,pec,37,.16]])
 ]
 const layers=regions.map(([key,x,y,w,h,growth])=>{
  const ratio=groups[key].score/1000
  const path=key==='chest'?`M0 138Q${-w*.74} 116 ${-w} 169Q${-w*.88} 220 0 198Z`:
   key==='back'?`M0 103Q${-w*.48} 128 ${-w} 138Q${-w*1.08} 209 ${-w*.75} 234Q0 317 ${w*.75} 234Q${w*1.08} 209 ${w} 138Q${w*.48} 128 0 103Z`:
   key==='core'?`M0 206L${-w} 207L${-w*.8} 288L0 306Z`:
   `M${-x} ${y-h}a${w} ${h} 0 1 0 .01 0Z`
  const sides=(key==='back'?[1]:[1,-1]).map((sign,i)=>{
   const clip=uid+key+i
   const outline=`d="${path}" transform="scale(${sign} 1)"`
   const anchor=-sign*x
   const edge=back?
    `<mask id="${clip}" maskUnits="userSpaceOnUse" x="-205" y="0" width="410" height="724"><path ${outline} fill="white" filter="url(#${uid}edge)"/></mask>`:
    `<clipPath id="${clip}"><path ${outline}/></clipPath>`
   return `<g transform="translate(${anchor} ${y}) scale(${1+growth*ratio} ${1+.05*ratio}) translate(${-anchor} ${-y})">
    ${edge}
    <g ${back?"mask":"clip-path"}="url(#${clip})" pointer-events="none"><use href="#${uid}" ${key===selectedMuscle?'filter="url(#'+uid+'tint)"':''}/></g>
    <path data-go="muscle:${key}" ${outline} fill="transparent"><title>${groups[key].name}</title></path></g>`
  })
  return sides.join('')
 }).join('')
 return `<svg class="athlete" data-rank="${ranks[level][0]}" viewBox="-204 0 408 724" aria-label="${back?'Bagside':'Forside'}">
 <defs>${artwork}<filter id="${uid}edge" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
 <filter id="${uid}clean" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="linear" slope="3" intercept="-2"/></feComponentTransfer></filter>
 <filter id="${uid}tint" color-interpolation-filters="sRGB"><feColorMatrix values="1.1 0 0 0 .08  0 .52 0 0 0  0 0 .38 0 0  0 0 0 1 0"/></filter></defs>
 <clipPath id="${uid}crop"><rect x="${-half}" width="${2*half}" height="724"/></clipPath>
 <g transform="scale(${width} 1)" clip-path="url(#${uid}crop)" filter="url(#${uid}clean)">
 <use href="#${uid}" pointer-events="none"/>${layers}</g></svg>`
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

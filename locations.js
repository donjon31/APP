const places=['Hedehusene Fitness','Hjemme','ROAR']
const shortPlaces=['Hedehusene','Hjemme','ROAR']
let progressPlace=-1,historyPlace=-1
const locationName=h=>places[h.location]||'Ukendt lokation'
const draftKey=(place,i)=>place===0?i:place+'-'+i
const slot=h=>draftKey(h.location,names.indexOf(h.name))
const byPlace=(place=progressPlace)=>place===-1?historyRows:historyRows.filter(h=>h.location===place)
const locationTabs=(action='progressPlace',place=progressPlace)=>choose(action,['Alle',...shortPlaces],place+1)
const previousSets=(w,id)=>byPlace(w.location).findLast(h=>h.sets.some(s=>s.id===id))?.sets.filter(s=>s.id===id)||[]
const perHand=e=>e.id==='hold'||e.hand
const machineSite={press:0,row:0,fly:0,shoulder:0,lateral:0,curl:0,tri:0,leg:0,extension:0,lying:0,seated:0,homeExtension:1,homeCurl:1,pulldown:1,homeTri:1}
function migratePlaces(){
 if(!Number.isInteger(book.place)||!places[book.place])book.place=0
 progressPlace=book.place
 for(const h of [...book.sessions,...Object.values(book.drafts),...legacy]){
  const value=h.location
  if(Number.isInteger(value)&&places[value])continue
  if(value==='Fitness'||value==='fitness'||value==='gym')h.location=0
  else if(places.includes(value))h.location=places.indexOf(value)
  else if(value===undefined&&!h.legacy&&!h.single&&names.includes(h.name)&&!book.placeVersion)h.location=0
  else if(value===undefined)h.location=-1
  else if(value!==-1){h.originalLocation=value;h.location=-1}
 }
 book.placeVersion=1
 book.localGoals??={}
}
const variants=[programs]
function setupVariants(){
 const extra=[
 ['dbBench','DB Bench Press','chest',72],['supported','Chest Supported DB Row','back',68],
 ['dbFly','DB Chest Flyes','chest',40],['pulldown','Kneeling Cable Pulldown','back',145],
 ['dbPress','Seated DB Shoulder Press','shoulders',52],['dbRaise','DB Lateral Raise','shoulders',30],
 ['dbCurl','DB Biceps Curl','biceps',40],['homeTri','Cable Triceps Pushdown','triceps',88],
 ['squatJump','Squat Jumps',null,0,'jump'],['dbSquat','DB Squat','quads',80],
 ['homeExtension','Leg Extension','quads',80],['homeCurl','Leg Curl','ham',120],
 ['singleCalf','Single Leg Calf Raise','calves',170,'body'],['bug','Dead Bug','core',40,'reps'],
 ['counter','Countermovement Jumps',null,0,'jump'],['goblet','Goblet Squat','quads',100],
 ['reverse','Reverse Lunges','glutes',170,'body'],['standing','Standing Calf Raise','calves',200,'body'],
 ['side','Side Plank','core',90,'time'],['oneArm','One Arm DB Row','back',80],
 ['pullover','DB Pullover','back',70],['dbTri','Lying DB Triceps Extension','triceps',38],
 ['dbReverse','DB Reverse Lunges','glutes',64],['dbCalf','Standing DB Calf Raise','calves',75]
 ]
 for(const [id,name,muscle,limit,type='lift'] of extra){
  const hand=(id.startsWith('db')||['supported','oneArm'].includes(id))
  const side=['homeExtension','singleCalf','reverse','dbReverse'].includes(id)?'pr. ben':id==='oneArm'?'pr. arm':['bug','side'].includes(id)?'pr. side':''
  catalog[id]={id,name,muscle,limit,type,hand,side,note:[side,hand?'kg pr. hånd':id==='pullover'||id==='goblet'?'én håndvægt':''].filter(Boolean).join(' · ')}
 }
 const upper=(row,pull,tri)=>[['dbBench',2,'6–10'],[row,2,'8–12'],['dbFly',2,'8–12'],pull,['dbPress',2,'6–10'],['dbRaise',2,'10–15'],['dbCurl',2,'8–12'],[tri,2,'8–12'],['hold',2,'30–45']]
 const jumps=[['bounds',3,'3','pr. side'],['counter',3,'3']]
 const side=['side',2,'20–30'],bug=['bug',2,'8'],squat=['dbSquat',3,'8–10'],pogo=['pogo',3,'15'],broad=['broad',3,'3'],nordic=['nordic',2,'4–6']
 const make=(sets,i)=>({name:names[i],focus:programs[i].focus,items:sets.map(([id,count,target,note])=>{
  const e=catalog[id]
  return {...e,count,target,note:note??e.note??'',name:id==='nordic'?'Nordic Hamstring':e.name}
 })})
 variants[1]=[
  upper('supported',['pulldown',2,'8–12'],'homeTri'),
  [pogo,broad,['squatJump',3,'3'],squat,['homeExtension',2,'10–15'],['homeCurl',3,'8–12'],['singleCalf',3,'12–20'],bug],
  [...jumps,['goblet',3,'10–12'],['reverse',2,'8'],['homeExtension',2,'12–15'],['homeCurl',2,'12–15'],['standing',3,'15–20'],side]
 ].map(make)
 variants[2]=[
  upper('oneArm',['pullover',2,'10–12'],'dbTri'),
  [pogo,['trapjump',3,'3'],broad,['dead',3,'5–6'],['goblet',2,'8–10'],nordic,['singleCalf',2,'12–15'],bug],
  [...jumps,squat,['dbReverse',2,'8–10'],nordic,['dbCalf',3,'12–15'],side]
 ].map(make)
 variants[2][1].focus='Eksplosivitet, acceleration og styrke'
 variants[2][2].focus='Muskelmasse, ét ben ad gangen og eksplosivitet'
}
function exerciseTitle(e){
 return e.id==='extension'||e.id==='homeExtension'?e.name+' · '+shortPlaces[machineSite[e.id]]:e.name
}
function placeRecords(rows){
 const map=new Map()
 for(const loc of new Set(rows.map(h=>h.location))){
  for(const [id,value] of records(rows.filter(h=>h.location===loc)))map.set(id,value)
 }
 return map
}
function goalsAt(place){
 return place===0?(book.goals??={}):(book.localGoals[place]??={})
}
function canLog(e,place){
 return machineSite[e.id]===undefined||place===-1||machineSite[e.id]===place
}
function exerciseInView(e){
 return variants.some((list,i)=>(progressPlace===-1||progressPlace===i)&&list.some(p=>p.items.some(x=>x.id===e.id)))
}
function progressRows(id){
 const site=machineSite[id]
 // An unknown machine cannot be compared to a known one.
 return progressPlace===-1&&site!==undefined?byPlace(site):byPlace()
}

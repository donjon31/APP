const programs = [
 {name:'Upper',focus:'Overkrop',items:[
 ['press','Chest Press Machine',2,'6–10'],['row','Cable Row',2,'6–10'],['fly','Chest Flyes',2,'8–12'],
 ['pull','Pull-ups',2,'6–10','body'],['shoulder','Shoulder Press Machine',2,'6–10'],
 ['lateral','Lateral Raise Machine',2,'10–15'],['curl','Cable Biceps Curl',2,'8–12'],['tri','Triceps Pushdown',2,'8–12'],['hold','Farmer Hold',2,'30–45','time','kg pr. hånd']]},
 {name:'Lower A',focus:'Styrke & eksplosivitet',items:[
 ['trapjump','Trap Bar Jumps',3,'3','jumpbar'],['bounds','Lateral Bounds',2,'3','jump','pr. ben'],
 ['squat','Full Squat',3,'5–8'],['dead','Trap Bar Deadlift',2,'5–6','bar'],['nordic','Nordic Hamstring Curl',2,'4–6','body'],
 ['calf','Calf Raises',2,'10–15'],['plank','Copenhagen Plank',2,'15–25','time','pr. side']]},
 {name:'Lower B',focus:'Muskelmasse & eksplosivitet',items:[
 ['broad','Broad Jumps',3,'3','jumpdistance'],['pogo','Pogo Jumps',2,'15','jumptime'],
 ['leg','Leg Press',3,'8–10'],['extension','Leg Extension',2,'10–15'],['lying','Lying Leg Curl',2,'10–12'],['calf','Calf Raises',2,'12–15']]}
].map(p=>({...p,items:p.items.map(([id,name,count,target,type='lift',note=''])=>({id,name,count,target,type,note}))}))
const catalog=Object.fromEntries(programs.flatMap(p=>p.items.map(e=>[e.id,e])))
catalog.seated={id:'seated',name:'Seated Leg Curl',type:'lift'} // Historik og påbegyndte pas
const timed=e=>e.type.endsWith('time'), explosive=e=>e.type.startsWith('jump')
const fmt=n=>Number(n).toLocaleString('da-DK',{maximumFractionDigits:2})
const num=x=>Number(String(x??'').replace(',','.'))
function valid(e,s){
 const w=num(s.k),r=num(s.r),d=num(s.d)
 return Number.isFinite(w)&&w>=0&&(e.type!=='lift'||w>0)
 &&(!s.k||/^\d+(?:[.,]\d+)?$/.test(s.k))&&(!s.d||/^\d+(?:[.,]\d+)?$/.test(s.d))&&/^\d+$/.test(s.r)&&Number.isSafeInteger(r)&&r>0&&Number.isFinite(d)&&(!s.d||d>0)&&(!['assist','plus','total'].includes(s.mode)||w>0)
}
function loadLabel(e,s){
 const w=num(s.k),kg=fmt(w)+' kg'
 if(s.mode==='extra')return kg+' + trap bar'
 if(s.mode==='total')return kg+' inkl. stang'
 if(s.mode==='assist')return kg+' hjælp'
 if(s.mode==='plus')return '+'+kg
 if(s.mode==='unknown')return (s.k!==''?kg:'')+' (ukendt belastning)'
 if(w)return kg+(e.id==='hold'||e.hand?' pr. hånd':'')
 return e.type==='body'?'Kropsvægt':''
}
function label(e,s){
 const w=loadLabel(e,s)
 return (w?w+' × ':'')+s.r+(timed(e)?' sek.':w?'':' reps')+(e.id==='plank'?' pr. side':e.id==='bounds'?' pr. ben':e.side?' '+e.side:'')+(s.d?' · '+fmt(num(s.d))+' cm':'')
}
function metrics(e,sets){
 const out=[]
 const add=(id,title,unit,value,context='',record=true)=>out.push({id,title,unit,value,context,record})
 const unique=f=>[...new Set(sets.map(f))].sort((a,b)=>a-b)
 const strength=['lift','bar'].includes(e.type)
 if(strength||e.id==='hold')add('kg',e.hand||e.id==='hold'?'Højeste vægt pr. hånd':'Højeste vægt','kg',s=>num(s.k))
 if(timed(e))add('seconds','Tid i sekunder','sek.',s=>+s.r,'',!explosive(e))
 if(e.id==='broad'&&sets.some(s=>s.d))add('cm','Springdistance','cm',s=>s.d?num(s.d):null)
 for(const w of unique(s=>num(s.k))){
  const ctx=loadLabel(e,sets.find(s=>num(s.k)===w))||'uden ekstra vægt'
  const unit=timed(e)?'sek.':'reps'
  const at=s=>num(s.k)===w?+s.r:null
  if(e.type==='body')add('sum'+w,'Samlede reps · '+ctx,'reps',at,ctx)
  add('r'+w,(timed(e)?'Holdetid':explosive(e)?'Gentagelser':'Flest reps')+' · '+ctx,unit,at,ctx,!explosive(e))
 }
 if(!explosive(e)&&(strength||sets.some(s=>s.mode==='plus'||e.id==='hold'&&num(s.k)>0))){
  for(const r of unique(s=>+s.r)){
   const ctx=r+(timed(e)?' sek.':' reps')
   add('w'+r,'Højeste kg · '+ctx,'kg',s=>+s.r===r?num(s.k):null,ctx)
  }
 }
 if(strength&&sets.some(s=>s.r<=10&&num(s.k)>0&&s.mode!=='extra'))
 add('rm','Estimeret 1RM','kg',s=>s.r<=10&&s.mode!=='extra'?num(s.k)*(+s.r===1?1:1+s.r/30):null)
 return out
}
function points(rows,m){
 return rows.flatMap(({session,sets})=>{
  const eligible=sets.filter(s=>m.value(s)!=null)
  if(!eligible.length)return []
  const s=eligible.reduce((a,b)=>m.value(a)>m.value(b)||m.value(a)===m.value(b)&&+a.r>+b.r?a:b)
  const sum=m.id.startsWith('sum')
  return [{session,s,sets:eligible,v:sum?eligible.reduce((n,x)=>n+m.value(x),0):m.value(s)}]
 })
}
function delta(m,a,b){
 if(!a||!b||a===b)return ''
 if(m.id==='kg'&&+a.s.r!==+b.s.r){
  if(a.v===b.v)return change(+a.s.r,+b.s.r,'reps','samme vægt')
  return (b.v>a.v?'Højere':'Lavere')+' vægt og '+(+b.s.r>+a.s.r?'flere':'færre')+' reps'
 }
 if(m.id.startsWith('sum')&&a.sets.length!==b.sets.length)return 'Forskelligt antal sæt'
 return change(a.v,b.v,m.unit,m.context||(m.id==='kg'?b.s.r+' reps':''))
}
function change(a,b,unit,context){
 const diff=b-a,sign=diff>0?'+':''
 return sign+fmt(diff)+' '+unit+(a&&diff?' · '+sign+(100*diff/a).toLocaleString('da-DK',{maximumFractionDigits:1})+' %':'')+(context?' ved '+context:'')
}
function records(history){
 const best=new Map(),result=new Map()
 for(const session of history){
  const found=[]
  for(const id of new Set(session.sets.map(s=>s.id))){
   const e=catalog[id]
   if(!e)continue
   const all=session.sets.filter(s=>s.id===id&&s.mode!=='unknown')
   for(const mode of new Set(all.map(s=>s.mode))){
    const sets=all.filter(s=>s.mode===mode)
    for(const m of metrics(e,sets)){
     if(!m.record)continue
     const [p]=points([{session,sets}],m)
     if(!p)continue
     const key=[id,mode,m.id,m.id.startsWith('sum')?sets.length:''].join('/')
     const old=best.get(key)
     if(old&&p.v>old.v+1e-8)found.push({e,m,p,old})
     if(!old||p.v>old.v)best.set(key,p)
    }
   }
  }
  result.set(session.id,found.sort((a,b)=>Number(a.m.id==='kg')-Number(b.m.id==='kg')))
 }
 return result
}
if(typeof module!=='undefined')module.exports={programs,catalog,metrics,points,delta,records,valid}

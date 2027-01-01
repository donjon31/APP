const ranks=[
 ['Wood',0,'#b99375'],['Bronze',100,'#e99e68'],['Silver',250,'#c7d7e7'],
 ['Gold',400,'#f8cb68'],['Platinum',550,'#6ed8bf'],['Diamond',700,'#85bdff'],
 ['Champion',800,'#c2a1ff'],['Titan',900,'#ff8979'],['Legend',970,'#ffd46a']
]
function rankName(score){
 const i=tier(score),low=ranks[i][1],end=ranks[i+1]?.[1]||1001
 return ranks[i][0]+' '+['III','II','I'][Math.floor(3*(score-low)/(end-low))]
}
let yearShown=new Date().getFullYear(),monthShown=null,dayShown='',rankOpen=false
function activityDays(){
 const days=new Set(book.checkins||[])
 for(const h of historyRows)if(h.sets.length&&Number.isFinite(h.start))days.add(localDay(h.start))
 const today=localDay(Date.now())
 return new Set([...days].filter(d=>d<=today))
}
function offsetDay(day,n){
 const d=new Date(day+'T12:00:00')
 d.setDate(d.getDate()+n)
 return localDay(d)
}
function mondayOf(day){return offsetDay(day,-((new Date(day+'T12:00:00').getDay()+6)%7))}
function weeklyRun(days,today){
 const weeks=new Set([...days].map(mondayOf))
 let start=mondayOf(today),run=0
 if(!weeks.has(start))start=offsetDay(start,-7)
 while(weeks.has(start)){run++;start=offsetDay(start,-7)}
 return run
}
function tier(count){return ranks.findLastIndex(r=>count>=r[1])}
function crest(i){
 const color=ranks[i][2]
 return `<svg class="crest" viewBox="0 0 100 90" aria-hidden="true" style="color:${color}">
 <path fill="currentColor" d="M1 22l25 9 7 28-17-8-4-8 12 4-2-4-13-5-3-7 14 5-2-4-14-5zM99 22L74 31l-7 28 17-8 4-8-12 4 2-4 13-5 3-7-14 5 2-4 14-5z"/>
 <path fill="currentColor" d="M50 4l32 17-5 40-27 23-27-23-5-40Z"/>
 <path fill="#fff" opacity=".55" d="M50 4l32 17-32-8-32 8Z"/>
 <path opacity=".34" d="M50 84V13l32 8-5 40Z"/>
 <path fill="#131921" stroke="currentColor" stroke-width="2" d="M50 13l25 13-4 31-21 18-21-18-4-31Z"/>
 <path fill="currentColor" d="M37 34l9-5-6 24-9 5zm17 0 10-5-7 25-10 5z"/>
 ${i>=3?'<path fill="white" d="M50 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>':''}
 </svg>`
}
function profilePage(){
 const days=activityDays(),run=weeklyRun(days,localDay(Date.now()))
 return '<h1>Min profil</h1>'+choose('profile',['Styrke','Træningsdage','Balance'],profileView)+
 (profileView===2?balancePage():profileView?'<div class="row weekly"><b>'+run+' uge'+(run===1?'':'r')+' i træk</b><small>'+days.size+' dage i alt</small></div>'+activityMap()+'<p>Mindst én træningsdag om ugen holder serien i gang. Tryk på en måned for at se eller markere dage.</p>':rankPanel())
}
function rankPanel(){
 const {score:n,groups}=currentBody(),i=tier(n),color=ranks[i][2]
 let min=n,end=n+1
 while(min>0&&rankName(min-1)===rankName(n))min--
 while(end<=1000&&rankName(end)===rankName(n))end++
 const next=end<=1000?[rankName(end),end]:null,remain=end-n
 return `<section class="rank" style="--metal:${color}">
 <button class="rankButton" data-go="ranks" aria-expanded="${rankOpen}">${crest(i)}
 <span><span class="row"><b>${rankName(n)}</b><small>${n} / 1.000 pt.</small></span>
 <span class="meter"><i style="width:${next?100*(n-min)/(next[1]-min):100}%"></i></span>
 <small>${next?remain+' pt. til '+next[0]:'Højeste rang'}</small></span><span>${rankOpen?'−':'+'}</span></button>
 ${rankOpen?`<div class="ladder">${ranks.slice(1).map(([title,target],j)=>`<div class="${n<target?'locked':''}">${crest(j+1)}<b>${title}</b><small>${target} pt.</small></div>`).join('')}</div>
 <p>Hver rang har tre trin fra III til I. Kun løft og hold tæller til din rang.</p>`:''}
 ${bodyPanel(groups)}</section>`
}
const months=['Jan','Feb','Mar','Apr','Maj','Jun','Jul','Aug','Sep','Okt','Nov','Dec']
function activityMap(){
 const days=activityDays(),today=localDay(Date.now()),year=yearShown
 const first=new Date(year,0,1,12),lead=(first.getDay()+6)%7
 const total=new Date(year,1,29).getMonth()===1?366:365
 const cols=Math.ceil((lead+total)/7)
 let cells='',count=0
 for(let j=0;j<total;j++){
  const day=localDay(new Date(year,0,j+1,12)),done=days.has(day)
  if(done)count++
  cells+=`<i class="${done?'trained':day===today?'today':day>today?'future':''}" style="grid-area:${(lead+j)%7+1}/${Math.floor((lead+j)/7)+1}"></i>`
 }
 const earliest=Math.min(new Date().getFullYear()-1,...[...days].map(d=>Number(d.slice(0,4))))
 return `<section class="activity">
 <div class="row"><div><b>${year}</b> <small> · ${count} træningsdag${count===1?'':'e'}</small></div>
 <div><button data-go="year:-1" aria-label="Forrige år" ${year<=earliest?'disabled':''}>‹</button><button data-go="year:1" aria-label="Næste år" ${year>=new Date().getFullYear()?'disabled':''}>›</button></div></div>
 <div class="months">${months.map((m,i)=>`<button data-go="month:${i}" aria-expanded="${monthShown===i}" ${localDay(new Date(year,i,1,12))>today?'disabled':''}>${m}</button>`).join('')}</div>
 <div class="heat" style="--cols:${cols}">${cells}</div>
 <div class="row key"><small><i class="trained"></i> Trænet　<i></i> Fri</small>${btn('month:'+ (monthShown??(year===new Date().getFullYear()?new Date().getMonth():0)),monthShown===null?'Markér dage':'Luk måned','plain')}</div>
 ${monthShown===null?'':monthGrid(days,today)}</section>`
}
function monthGrid(days,today){
 const first=new Date(yearShown,monthShown,1,12),length=new Date(yearShown,monthShown+1,0).getDate()
 let html='<div class="daygrid">'+['Ma','Ti','On','To','Fr','Lø','Sø'].map(s=>'<small>'+s+'</small>').join('')
 for(let i=1;i<=length;i++){
  const day=localDay(new Date(yearShown,monthShown,i,12))
  html+=`<button data-go="day:${day}" aria-pressed="${day===dayShown}" aria-label="${date(day+'T12:00:00','long')}${days.has(day)?', trænet':''}" class="${days.has(day)?'trained':''}" ${day>today?'disabled':''} style="${i===1?'grid-column:'+((first.getDay()+6)%7+1):''}">${i}</button>`
 }
 html+='</div>'
 if(!dayShown)return html+'<small>Vælg en dato for at se eller markere træning.</small>'
 const logged=historyRows.flatMap((h,i)=>localDay(h.start)===dayShown?[btn('open:'+i,esc(h.name)+' · '+locationName(h)+' · '+h.sets.length+' sæt ›','entry')]:[])
 return html+'<h4>'+date(dayShown+'T12:00:00','long')+'</h4>'+logged.join('')+
 ((book.checkins||[]).includes(dayShown)?btn('checkin','Fjern manuel markering','plain'):logged.length?'':btn('checkin','Markér som trænet','primary'))
}
function activityAction(action,index){
 switch(action){
 case 'muscle':selectedMuscle=index;return render(true)
 case 'ranks':rankOpen=!rankOpen;return render(true)

 case 'year':yearShown+=Number(index);monthShown=null;dayShown='';break
 case 'month':monthShown=monthShown===Number(index)?null:Number(index);dayShown='';break
 case 'day':dayShown=index;break
 case 'checkin':{
  if(!dayShown||dayShown>localDay(Date.now()))return
  const days=new Set(book.checkins||[])
  if(days.has(dayShown))days.delete(dayShown)
  else days.add(dayShown)
  book.checkins=[...days]
  if(!save())return
  break
 }
 }
 render(true)
}

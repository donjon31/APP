const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 await p.clock.setFixedTime(new Date('2026-11-09T12:00:00'))
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('dialog',d=>d.accept())
 const seed=JSON.stringify({userId:'test',progress:[{type:'Vægt (kg)',date:'2026-11-02',value:80}],lifts:[{exercise:'Old',sets:2,reps:9,kg:25,workout:'Old gym',date:'2025-01-03'}]})
 await p.addInitScript(s=>{if(!localStorage.getItem('puls-mvp-v1'))localStorage.setItem('puls-mvp-v1',s)},seed)
 await p.goto('http://127.0.0.1:4173/')
 const f=p.frameLocator('iframe'),q=s=>f.locator(s),go=a=>q('[data-go="'+a+'"]').click()
 await q('.program').first().waitFor()
 await p.screenshot({path:'/tmp/hx-home.png'})
 const fit=async()=>assert(await q('body').evaluate(x=>x.scrollWidth<=innerWidth))
 assert.equal(await q('nav button').count(),4)
 assert.equal(await q('.rank').count(),0)
 await go('page:3');await go('ranks');assert.equal(await q('.ladder div').count(),8)
 assert.equal(await q('.athlete').count(),2)
 await q('[data-go="muscle:back"]').first().click()
 assert.equal(await q('#muscle').inputValue(),'back')
 await go('profile:1');assert.equal(await q('.heat').evaluate(el=>getComputedStyle(el).display),'grid');assert.equal(await q('.heat i').count(),365)
 await go('year:-1');assert.equal(await q('.heat .trained').count(),1)
 await go('year:1');await q('.months button').nth(10).click();await go('day:2026-11-08');await go('checkin')
 await p.reload();await go('page:3');assert.equal(await q('.rankButton b').innerText(),'Start');await go('profile:1');await p.screenshot({path:'/tmp/hx-year.png'});assert.equal(await q('.heat .trained').count(),1)
 await q('.months button').nth(10).click();await go('day:2026-11-08');await go('checkin')
 assert.equal(await q('.heat .trained').count(),0)
 await go('page:0')
 await go('weigh')
 await q('#kg').fill('81,5');await go('saveWeight')
 assert.match(await q('.summary').innerText(),/1,5 kg/)
 await q('#kg').fill('82');await go('saveWeight')
 await p.reload()
 assert.equal(await q('.reminder').count(),0)
 await go('page:1');await go('group:3')
 assert.equal(await q('#chart circle').count(),3)
 assert.match(await q('.summary').innerText(),/2 kg/)
 await fit()
 await q('#weighWeekday').selectOption('0')
 await p.clock.setFixedTime(new Date('2026-11-15T12:00:00'))
 await p.reload();await go('weigh')
 assert.equal(await q('#weighWeekday').inputValue(),'0')
 assert.equal(await q('#weightDay').inputValue(),'2026-11-15')
 await q('#kg').fill('83');await go('saveWeight')
 await q('#weightDay').fill('2026-11-12')
 await q('#kg').fill('82,5');await go('saveWeight')
 await go('weigh:2026-11-12')
 assert.equal(await q('#kg').inputValue(),'82,5')
 assert.equal(await q('#chart circle').count(),5)
 await go('group:0');await go('page:0')
 assert.equal(await q('.reminder').count(),0)
 for(const i of [1,2,0]){
 await go('start:'+i);await fit()
 assert.equal(await q('article').count(),[9,7,6][i])
 assert.equal(await q('[data-field=r]').count(),[18,16,14][i])
 if(i===2)assert.equal(await q('article h3').nth(4).innerText(),'Lying Leg Curl')
 if(i)await go('page:0')
 }
 const fill=(k,v,i=0)=>q('[data-field='+k+'][data-index="'+i+'"]').fill(v)
 await fill('k','61');await fill('r','10');await go('check:0')
 assert.equal(await q('#remaining').innerText(),'01:30')
 await q('#restSeconds').selectOption('120')
 assert.equal(await q('#remaining').innerText(),'02:00')
 await go('skipRest')
 assert.equal(await q('#remaining').innerText(),'Pause')
 await q('#restSeconds').selectOption('0')
 assert.match(await q('.volume').innerText(),/610 kg samlet.*voksen okse/s)
 await fill('k','89',1);await fill('r','10',1);await go('check:1')
 assert.match(await q('.volume').innerText(),/personbil/)
 assert.equal(await q('#remaining').innerText(),'Pause')
 await q('#restSeconds').selectOption('90')
 await go('check:1');assert.match(await q('.volume').innerText(),/voksen okse/)
 await go('check:0');assert.equal(await q('.volume').count(),0)
 assert.match(await q('main').evaluate(()=>volumeComparison(Array(5).fill({done:true,id:'leg',k:'100',r:'10'}))),/afrikansk elefant/)
 await fill('k','47,0');await fill('r','10');await go('check:0')
 await fill('k','50',1);await fill('r','8',1)
 await p.reload();await go('start:0')
 assert.equal(await q('#remaining').innerText(),'01:30')
 await p.clock.setFixedTime(new Date('2026-11-15T12:01:31'))
 await q('#remaining').filter({hasText:'Klar'}).waitFor()
 assert.match(await q('#count').innerText(),/^1\//)
 await go('finish')
 assert.equal(await q('.line').count(),1)
 await go('page:3');await go('profile:0')
 await q('#muscle').selectOption('chest')
 assert.match(await q('.bodyPanel').innerText(),/52 pt/)
 const size=()=>q('[data-go="muscle:chest"]').first().evaluate(el=>el.getBoundingClientRect().width)
 const oldSize=await size()
 await go('profile:2');await go('goalOpen:press')
 await q('.goal summary').click();await q('#goal').fill('100');await go('goalSave')
 assert.match(await q('.goal').innerText(),/47 %/)
 await p.reload();await go('page:3');await go('profile:2')
 assert.match(await q('.balance').first().innerText(),/Bryst.*47 %/s)
 await fit();await go('profile:0')
 await go('page:0');await go('start:0');await go('reuse:0')
 assert.match(await q('#count').innerText(),/^0\//)
 await fill('k','54.0');await go('check:0');await go('finish')
 assert.ok(await q('.record').count())
 await go('page:3')
 assert.ok(await size()>oldSize)
 const stats=()=>q('main').evaluate(()=>rewards())
 assert.equal((await stats()).xp,95)
 await q('.rewards > summary').click()
 assert.match(await q('.rewards').innerText(),/Nyt personligt bedste/)
 assert.match(await q('.rewards').innerText(),/54 \/ 100 kg/)
 await fit()
 await q('.rewards > summary').click()
 assert.deepEqual(await q('main').evaluate(()=>{
  const saved=historyRows
  try{
   historyRows=[{start:Date.now(),sets:Array(35).fill({id:'press',k:'100',r:'1',done:true,mode:'normal'})}]
   const r=rewards()
   return [r.level,r.xp,r.won.some(b=>b.id==='press'),r.won.some(b=>b.title==='Første ton')]
  }finally{historyRows=saved}
 }),[2,200,true,true])
 await p.screenshot({path:'/tmp/harpex-physique.png'})
 await q('#muscle').selectOption('back')
 assert.match(await q('.bodyPanel').innerText(),/0 pt/)
 await go('page:1')
 assert.match(await q('strong').innerText(),/14,9/)
 for(let i=0;i<5;i++){await go('period:'+i);assert.equal(await q('#chart circle').count(),3)}
 await fit();await p.screenshot({path:'/tmp/hx-chart.png'})
 await go('page:3');await go('profile:1');assert.equal(await q('.heat .trained').count(),1);await go('page:2');assert.equal(await q('.heat').count(),0);await go('open:0');assert.match(await q('main').innerText(),/Old gym/)
 await go('back');await go('open:2');await go('edit');await fill('k','45');await go('finish')
 assert.equal(await q('.record').count(),0)
 assert.equal((await stats()).xp,95)
 assert.ok(!(await stats()).won.some(b=>b.title==='Nyt personligt bedste'))
 await go('delete');assert.equal((await stats()).xp,65)
 await go('page:0');await go('start:2')
 await fill('d','215');await fill('r','3');await go('check:0');await fill('r','15',3);await go('check:3');await go('finish')
 assert.match(await q('main').innerText(),/15 sek/)
 assert.equal(await p.evaluate(()=>localStorage.getItem('puls-mvp-v1')),seed)
 await go('page:3');await go('profile:0')
 for(const width of [320,390,430]){
  await p.setViewportSize({width,height:844})
  for(const tab of [0,1,2,3]){
   await go('page:'+tab);await fit()
   assert.equal(await q('nav .selected').count(),1)
   assert.ok(await q('nav button').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth)))
   if(width===390)await p.screenshot({path:'/tmp/hx-tab-'+tab+'.png',animations:'disabled'})
  }
  await q('.rewards > summary').click();await fit()
  await go('profile:1');await fit();await go('profile:0')
 }
 await p.setViewportSize({width:390,height:844})
 const dimensions=await q('main').evaluate(el=>{
  const result={}
  for(const [key,[name,targets]] of Object.entries(muscles)){
   const [id,target]=Object.entries(targets)[0]
   const sizes=[]
   for(const ratio of [0,.25,.5,.75,1]){
    const set={id,mode:'normal',k:String(target*ratio),r:'1'}
    if(id==='hold')set.r='30'
    if(id==='plank')set.r=String(Math.round(target*ratio))
    const {groups}=physique([{start:Date.now(),sets:[set]}],{})
    const tmp=document.createElement('div')
    tmp.className='figures'
    tmp.innerHTML=figure(groups,false)+figure(groups,true)
    el.append(tmp)
    const box=tmp.querySelector('[data-go="muscle:'+key+'"]').getBoundingClientRect()
    sizes.push(+box.width.toFixed(2))
    tmp.remove()
   }
   result[key]=sizes
  }
  return result
 })
 console.log(dimensions)
 for(const sizes of Object.values(dimensions))assert.ok(sizes.every((x,i)=>!i||x>sizes[i-1]))
 await q('main').evaluate(el=>{
  el.innerHTML='<h2>Styrke · testdata</h2>'
  for(const ratio of [0,.5,1]){
   const sets=Object.values(muscles).map(([,targets])=>{
    const [id,target]=Object.entries(targets)[0]
    return {id,mode:'normal',k:String(target*ratio),r:id==='hold'?'30':id==='plank'?String(Math.round(target*ratio)):'1'}
   })
   const {groups}=physique([{start:Date.now(),sets}],{})
   el.innerHTML+='<h4>'+ratio*100+' % af pointmålet</h4><div class="figures">'+figure(groups,false)+figure(groups,true)+'</div>'
  }
 })
 await p.setViewportSize({width:390,height:1350})
 await q('main').screenshot({path:'/tmp/harpex-figurtest.png',animations:'disabled'})
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true);await p.reload();await go('start:1')
 for(const width of [320,430,1200]){await p.setViewportSize({width,height:800});await fit()}
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})()

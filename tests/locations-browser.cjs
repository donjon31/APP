const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:320,height:800},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>d.accept())
 const seed={sessions:[{id:'gym',name:'Upper',start:1000000000,sets:[{id:'press',mode:'normal',done:true,k:'61',r:'10'}]},
 {id:'old',name:'Lower B',location:'Fitness',start:2000000000,sets:[{id:'extension',mode:'normal',done:true,k:'80',r:'10'}]},
 {id:'unknown',name:'Test · Bænkpres',single:true,start:3000000000,sets:[{id:'bench',mode:'normal',done:true,k:'40',r:'8'}]}],goals:{press:100},drafts:{},removed:[]}
 await p.addInitScript(s=>{if(!localStorage.getItem('harpex-strength-1/local'))localStorage.setItem('harpex-strength-1/local',JSON.stringify(s))},seed)
 await p.goto('http://127.0.0.1:4173/')
 const q=s=>p.frameLocator('iframe').locator(s),go=a=>q('[data-go="'+a+'"]').click()
 const field=(k,i)=>q('[data-field='+k+'][data-index="'+i+'"]')
 const fit=async()=>assert(await q('body').evaluate(x=>x.scrollWidth<=innerWidth))
 const expected=[
 ['press row fly pull shoulder lateral curl tri hold','trapjump bounds squat dead nordic calf plank','broad pogo leg extension lying calf'],
 ['dbBench supported dbFly pulldown dbPress dbRaise dbCurl homeTri hold','pogo broad squatJump dbSquat homeExtension homeCurl singleCalf bug','bounds counter goblet reverse homeExtension homeCurl standing side'],
 ['dbBench oneArm dbFly pullover dbPress dbRaise dbCurl dbTri hold','pogo trapjump broad dead goblet nordic singleCalf bug','bounds counter dbSquat dbReverse nordic dbCalf side']]
 for(const loc of [0,1,2]){
  await go('place:'+loc);await p.reload()
  assert.equal(await q('.tabs .on').innerText(),['Hedehusene','Hjemme','ROAR'][loc])
  assert.equal(await q('.program').count(),3)
  await fit()
  if(loc===1)await p.screenshot({path:'/tmp/hx-location.png'})
  for(let i=0;i<3;i++){
   await go('start:'+i);await fit()
   assert.equal(await q('main').evaluate(()=>[...new Set(active.sets.map(s=>s.id))].join(' ')),expected[loc][i])
   assert.equal(await q('[data-field=r]').count(),[[18,16,14],[18,22,20],[18,20,18]][loc][i])
   if(loc===2){
    const prescriptions=[
     '2×6–10 2×8–12 2×8–12 2×10–12 2×6–10 2×10–15 2×8–12 2×8–12 2×30–45',
     '3×15 3×3 3×3 3×5–6 2×8–10 2×4–6 2×12–15 2×8',
     '3×3 3×3 3×8–10 2×8–10 2×4–6 3×12–15 2×20–30']
    assert.equal(await q('article > small:first-of-type').evaluateAll(nodes=>nodes.map(el=>el.textContent.split(' ').slice(0,3).join('')).join(' ')),prescriptions[i])
    assert.ok(await q('[data-field=k]').evaluateAll(nodes=>nodes.every(el=>!el.value)))
    if(!i){
     await field('k',16).fill('18,5');await field('r',16).fill('35');await go('check:16')
    }else{
     const index=i===1?14:11
     if(i===2)assert.match(await q('.previous').innerText(),/Kropsvægt × 4/)
     assert.ok(await field('k',index).isDisabled())
     await field('r',index).fill(i===1?'4':'6');await go('check:'+index)
     await go('skipExercise:0');await go('finish')
     if(i===2)assert.match(await q('main').innerText(),/Ny personlig rekord/)
    }
   }
   if(!i){
    await field('k',0).fill(['62,5','25,25','20'][loc]);await field('r',0).fill('10')
    await go('check:0')
    if(loc===1){await go('skipExercise:2');assert.equal(await field('k',2).count(),0)}
    if(loc===2){await go('finish');assert.match(await q('main').innerText(),/ROAR/)}
   }
   if(loc===1&&i===1){
    await field('r',0).fill('15');await go('check:0')
    await field('k',12).fill('30');await field('r',12).fill('10');await go('check:12')
    await go('finish')
   }
   await go('page:0')
  }
 }
 for(const loc of [1,0]){
  await go('place:'+loc);await go('start:0')
  assert.equal(await field('k',0).inputValue(),loc?'25,25':'62,5')
  await go('finish')
  if(!loc)assert.match(await q('main').innerText(),/Ny personlig rekord/)
  await go('page:0')
 }
 await p.reload();await go('page:1');await go('lift:press')
 assert.match(await q('.goal').innerText(),/62,5 \/ 100/)
 assert.equal(await q('#chart circle').count(),3)
 await go('library');await go('progressPlace:2');await fit()
 assert.equal(await q('[data-go="lift:press"]').count(),0)
 await go('lift:dbBench');await fit()
 assert.match(await q('.summary').innerText(),/25,25 kg pr. hånd/)
 await go('progressPlace:3');assert.match(await q('.summary').innerText(),/20 kg pr. hånd/)
 await go('progressPlace:0');assert.equal(await q('#chart circle').count(),3)
 await go('library');await go('lift:homeExtension');assert.equal(await q('#chart circle').count(),2)
 await go('library');await go('lift:extension');assert.match(await q('.summary').innerText(),/80 kg/)
 await go('library');await go('lift:pogo');assert.match(await q('.summary').innerText(),/15 sek/)
 await go('page:2');assert.match(await q('main').innerText(),/Ukendt lokation/)
 await go('historyPlace:3');await fit()
 assert.equal(await q('.entry').count(),3)
 assert.ok((await q('.entry').allInnerTexts()).every(s=>s.includes('ROAR')))
 await go('filter:3');assert.equal(await q('.entry').count(),1)
 await q('.entry').click();assert.match(await q('main').innerText(),/Lower B.*ROAR/s)
 await go('back');await go('historyPlace:2');assert.equal(await q('.entry').count(),0)
 await go('historyPlace:1');assert.match(await q('.entry').innerText(),/Hedehusene Fitness/)
 await go('page:1');await go('progressPlace:3');await go('lift:nordic')
 assert.equal(await q('#chart circle').count(),3)
 assert.match(await q('.summary').innerText(),/6 reps/)
 await go('library');await go('lift:hold')
 assert.match(await q('.summary').innerText(),/18,5 kg pr. hånd/)
 await q('#metric').selectOption('seconds');assert.match(await q('.summary').innerText(),/35 sek/)
 const old=await q('main').evaluate(()=>book.sessions.slice(0,3))
 assert.deepEqual(old.map(x=>x.location),[0,0,-1])
 assert.deepEqual(old.map(x=>x.sets),seed.sessions.map(x=>x.sets))
 await p.setViewportSize({width:1280,height:940});await go('page:0');await go('place:2');await fit()
 await go('start:1');await fit()
 assert.deepEqual(errors,[])
 console.log('PASS locations')
 }finally{await b.close()}
})()

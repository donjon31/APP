const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage({locale:'da-DK',viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:4173/app.html');
  await page.evaluate(()=>{closeOnboarding(true);showTab('workout');});
  assert.deepEqual(await page.evaluate(()=>Object.values(STRENGTH_PLANS).map(p=>p.length)),[4,3,2]);
  assert.ok(await page.locator('.exercise-guidance').count()>0);
  await page.evaluate(()=>{data.meals.push({id:'release-meal',name:'Grød',date:overviewDate,kcal:400,protein:20,category:'Morgenmad'});save();showTab('dashboard');});
  await page.locator('[data-edit-meal="release-meal"]').first().evaluate(el=>el.click());
  await page.locator('#editMealForm [name=kcal]').fill('550');
  await page.locator('#editMealForm button[type=submit]').click();
  assert.equal(await page.evaluate(()=>data.meals.find(m=>m.id==='release-meal').kcal),550);
  await page.locator('#dayNotePanel').evaluate(el=>el.open=true);
  await page.locator('#dayNoteForm [name=note]').fill('Jeg var sulten efter træning.');
  await page.locator('#dayNoteForm button[type=submit]').click();
  await page.reload();
  assert.equal(await page.evaluate(()=>data.dayNotes[overviewDate].text),'Jeg var sulten efter træning.');
  assert.equal(await page.evaluate(()=>data.meals.filter(m=>m.id==='release-meal').length),1);
  assert.equal(await page.evaluate(()=>data.meals.find(m=>m.id==='release-meal').kcal),550);
  assert.deepEqual(errors,[]);
  console.log('PASS 0/1/2-match programs, exercise guidance, meal edit, daily note, reload persistence, no browser errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

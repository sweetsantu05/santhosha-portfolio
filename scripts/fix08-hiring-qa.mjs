import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}),results=[]
try{
 for(const width of [390,1440])for(const theme of ['light','dark']){
  const height=width<600?844:1000
  const c=await b.newContext({viewport:{width,height}}),p=await c.newPage(),errors=[]
  await c.addInitScript(theme=>{localStorage.setItem('santhosha-theme',theme);localStorage.setItem('santhosha-sound-muted','false');window.__speech=[];const create=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){const o=create.call(this),s=o.start.bind(o);o.start=(...a)=>{if(o.type==='sawtooth')window.__speech.push(performance.now());return s(...a)};return o}},theme)
  p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5173/');await p.waitForTimeout(3500)
  await p.locator('.qa-entry-trigger').click();await p.waitForTimeout(650)
  const data=await p.evaluate(async()=>{const {homeQuestions}=await import('/src/data/homeQuestions.ts');return homeQuestions})
  assert.equal(await p.locator('.question-button').count(),6);assert.equal(await p.locator('.question-answer').count(),0)
  const boxPositions=()=>p.locator('.question-button').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}}))
  const positions=await boxPositions(),checks=[]
  for(let i=0;i<6;i++){
   const btn=p.locator('.question-button').nth(i)
   // A real visitor first scrolls a question into view; exclude Playwright's
   // automatic pre-click scrolling from the application's scroll assertion.
   await btn.scrollIntoViewIfNeeded();await p.waitForTimeout(100)
   const y=await p.evaluate(()=>scrollY),portrait=await p.locator('[data-profile-avatar]').boundingBox()
   await btn.click();await p.waitForFunction(id=>document.querySelector('.avatar-speech')?.dataset.reactionId===id,data[i].reactionId);await p.waitForTimeout(230)
   const speech=p.locator('.avatar-speech');await speech.waitFor()
   const text=await speech.locator('> [aria-hidden=true]').innerText()
   assert(text.length>0&&text.length<data[i].answer.length,'progressive answer '+i)
   assert.equal(await speech.getAttribute('data-reaction-id'),data[i].reactionId)
   assert.equal(await p.locator('[data-profile-avatar]').getAttribute('data-expression'),data[i].expression)
   assert.equal(await btn.getAttribute('aria-pressed'),'true')
   assert.equal(await p.locator('.avatar-speech').count(),1)
   assert.deepEqual(await boxPositions(),positions,'question layout stays stable')
   const nextY=await p.evaluate(()=>scrollY);assert(nextY<=y+1,'no downward jump')
   if(portrait.y>70&&portrait.y+portrait.height<1000)assert.equal(nextY,y,'visible portrait preserves scroll')
   checks.push({question:data[i].question,expression:data[i].expression,partial:text,scrollBefore:y,scrollAfter:nextY})
  }
  await p.waitForFunction(answer=>document.querySelector('.avatar-speech > [aria-hidden=true]')?.textContent===answer,data[5].answer)
  assert(await p.evaluate(()=>window.__speech.length)>10,'synchronized speech oscillators')
  const r=await p.locator('.avatar-speech').boundingBox();assert(r.x>=0&&r.x+r.width<=width,'speech inside viewport')
  await p.screenshot({path:`docs/fix08/hiring-${width}-${theme}.png`})
  await p.locator('.qa-entry-trigger').click();await p.waitForTimeout(200);assert.equal(await p.locator('.avatar-speech').count(),1,'close lets the current reply finish like reference')
  await p.waitForTimeout(3600);assert.equal(await p.locator('.avatar-speech').count(),0);assert.equal(await p.locator('[data-profile-avatar]').getAttribute('data-expression'),'neutral')
  await p.locator('.qa-entry-trigger').click();await p.waitForTimeout(600);assert.equal(await p.locator('.question-button[aria-pressed=true]').count(),0)
  // Place the questions in view with the portrait completely above the viewport.
  await p.evaluate(()=>scrollTo({top:document.querySelector('.question-list').getBoundingClientRect().top+scrollY-120,behavior:'instant'}))
  const offscreenY=await p.evaluate(()=>scrollY);await p.locator('.question-button').first().click();await p.waitForTimeout(1400)
  assert(await p.evaluate(()=>scrollY)<offscreenY,'offscreen portrait recovers upward');assert.equal(await p.locator('.avatar-speech').getAttribute('data-reaction-id'),data[0].reactionId)
  await p.locator('.question-button').nth(1).click();await p.locator('.question-button').nth(2).click();await p.waitForTimeout(200);assert.equal(await p.locator('.avatar-speech').getAttribute('data-reaction-id'),data[2].reactionId)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[])
  results.push({width,theme,checks,stableLayout:true,rapidSwitch:true,upwardRecovery:true,speechContained:true,closeAndReopen:true});await c.close();console.log('passed hiring',width,theme)
 }
 fs.writeFileSync('docs/fix08/hiring-results.json',JSON.stringify(results,null,2))
}finally{await b.close()}

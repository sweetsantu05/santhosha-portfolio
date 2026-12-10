import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const page=await browser.newPage({viewport:{width:390,height:844}})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
await page.addInitScript(()=>{
 localStorage.setItem('santhosha-sound-muted','false');localStorage.setItem('santhosha-sound-volume','.55')
 window.__audio=[]; const original=AudioContext.prototype.createOscillator
 AudioContext.prototype.createOscillator=function(){ const o=original.call(this);let pitch=440;const set=o.frequency.setValueAtTime.bind(o.frequency);o.frequency.setValueAtTime=(v,...args)=>{pitch=v;return set(v,...args)};const start=o.start.bind(o);o.start=(...args)=>{window.__audio.push({at:performance.now(),type:o.type,f:pitch});start(...args)};return o }
})
const result={}
const wait=ms=>page.waitForTimeout(ms)
const send=async(detail)=>page.evaluate(d=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:d})),detail)
try {
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await wait(2800)
 await page.locator('[data-profile-avatar]').click();await wait(65)
 const bubble=page.locator('.avatar-speech > [aria-hidden=true]'); const partial=await bubble.innerText(); assert.notEqual(partial,'hi :)')
 await wait(550);assert.equal(await bubble.innerText(),'hi :)');result.short={partial,complete:'hi :)'}
 for(let count=2;count<=8;count++){await wait(760);await page.locator('[data-profile-avatar]').click()}
 await wait(3000);assert.equal(await bubble.innerText(),"you've poked me 8 times. we're friends now.");result.milestone=true
 const long='A longer answer with spaces, punctuation, and an emoji 👩🏽‍💻.'
 await send({target:'profile',message:long,expression:'happy'});await wait(300);assert((await bubble.innerText()).length<long.length)
 await send({target:'profile',message:'replacement',expression:'surprised'});await wait(850);assert.equal(await bubble.innerText(),'replacement');result.interruption=true
 const notes=await page.evaluate(()=>window.__audio.filter(n=>n.type==='sawtooth'));assert(notes.length>8);assert(new Set(notes.map(n=>n.f)).size>2);result.voice={count:notes.length,pitches:[...new Set(notes.map(n=>n.f))]}
 await page.locator('.sound-toggle').first().click();const before=await page.evaluate(()=>window.__audio.length)
 await send({target:'profile',message:'muted text',expression:'curious'});await wait(850);assert.equal(await bubble.innerText(),'muted text');assert.equal(await page.evaluate(()=>window.__audio.length),before);result.mute=true
 await page.locator('.qa-entry-trigger').click();await page.locator('.question-button').first().click();await wait(220)
 const answer=await page.locator('.question-answer').first().innerText();assert((await bubble.innerText()).length<answer.length);await wait(answer.length*48+200);assert.equal(await bubble.innerText(),answer);result.careerAnswer=true
 await page.goto('http://127.0.0.1:5173/about',{waitUntil:'networkidle'});await page.locator('[data-profile-avatar]').click();await wait(600);assert.equal(await page.locator('.avatar-speech > [aria-hidden=true]').innerText(),'hi :)');assert.equal(await page.locator('.editorial-portrait').evaluate(n=>getComputedStyle(n).overflow),'visible');result.about=true
 const catalog=await page.evaluate(async()=>{const m=await import('/src/data/characterReactions.ts');return m.characterReactionRegistry})
 const reference=await page.evaluate(async()=>{const {referenceCharacterCopy:r}=await import('/src/data/referenceCharacterCopy.ts');return Object.values(r).flatMap(v=>typeof v==='string'?[v]:Array.isArray(v)?v:Object.values(v))})
 const canonical=s=>s.replaceAll('’',"'").replaceAll('{n}','{{count}}')
 const missing=reference.filter(text=>!catalog.some(r=>canonical(r.text)===canonical(text)));assert.deepEqual(missing,[]);result.missingVerifiedCopy=missing.length
 result.inventory={entries:catalog.length,uniqueFixed:new Set(catalog.filter(r=>!r.text.includes('{{')).map(r=>r.text.replaceAll('’',"'"))).size,templates:new Set(catalog.filter(r=>r.text.includes('{{')).map(r=>r.text)).size,expressions:new Set(catalog.map(r=>r.expression)).size}
 // Every registry entry is dispatched through the same public reaction boundary; typing is shortened only by cancellation.
 for(const r of catalog.filter(r=>r.target==='profile')) {await page.evaluate(id=>window.dispatchEvent(new CustomEvent('portfolio:character-preview',{detail:{target:'profile',reactionId:id}})),r.id);await wait(10);assert.equal(await page.locator('[data-profile-avatar]').getAttribute('data-reaction-id'),r.id)}
 result.profileEntriesReachable=catalog.filter(r=>r.target==='profile').length
 for(const route of ['/','/about','/work','/case-studies','/case-studies/incident-management','/case-studies/ai-developer-platform','/human']){
  await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle'});await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await wait(1200)
  const character=page.locator('.pile-character');await character.scrollIntoViewIfNeeded();await character.click({force:true});await wait(250)
  const b=page.locator('.pile-speech > [aria-hidden=true]');assert((await b.innerText()).length>0);await wait(900);assert.equal(await b.innerText(),'that tickles.')
 }
 result.footerRoutes=7
 await page.locator('[data-pile-item="camera"]').focus();await page.keyboard.press('Enter');await wait(350);assert(await page.locator('.pile-photo').count()>0);result.camera=true
 await page.locator('[data-pile-item="flute"]').focus();await page.keyboard.press('Enter');await wait(300);assert(await page.locator('.pile-speech').count()>0);result.flute=true
 for(const r of catalog.filter(r=>r.target==='footer')) {await page.evaluate(id=>window.dispatchEvent(new CustomEvent('portfolio:character-preview',{detail:{target:'footer',reactionId:id}})),r.id);await wait(12);assert.equal(await page.locator('.pile-character').getAttribute('data-expression'),r.expression)}
 result.footerEntriesReachable=catalog.filter(r=>r.target==='footer').length
 await page.evaluate(()=>window.dispatchEvent(new Event('portfolio:avatar-sleep')));await wait(100);assert.equal(await page.locator('.pile-character').getAttribute('data-expression'),'sleepy');assert.equal(await page.locator('.pile-speech').count(),0)
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:avatar-wake',{detail:{target:'visible',message:'awake',source:'pointermove'}})));await wait(900);assert.equal(await page.locator('.pile-speech > [aria-hidden=true]').innerText(),'awake');result.sleepWake=true
 assert.equal(errors.length,0);result.errors=errors
 await writeFile('docs/speech-qa/local-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2))
}finally{await browser.close()}

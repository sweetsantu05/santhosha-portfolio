import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const result={navigation:[],visibility:[],normalPokes:[],rapidPokes:[],mobilePokes:[],errors:[],passed:false}
fs.mkdirSync('docs/return-poke-fix',{recursive:true})
const base='http://127.0.0.1:5173/'
const sharp=async p=>{
 await p.waitForFunction(()=>{const n=document.querySelector('[data-profile-avatar]');if(!n)return false;const s=getComputedStyle(n);return (s.filter==='none'||s.filter==='blur(0px)')&&s.opacity==='1'},{},{timeout:8000})
 return p.locator('[data-profile-avatar]').evaluate(n=>({filter:getComputedStyle(n).filter,opacity:getComputedStyle(n).opacity}))
}
async function visibilityRoundTrip(p){
 // Headless Chrome keeps tabs visible. Exercise the actual visibility handlers,
 // combined with native browser freezing/resuming, then use trusted pointer input to wake.
 await p.evaluate(()=>{
  window.__testHidden=true
  Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__testHidden})
  Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__testHidden?'hidden':'visible'})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 assert.equal(await p.title(),'i noticed you left.')
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Page.setWebLifecycleState',{state:'frozen'});await new Promise(r=>setTimeout(r,350));await cdp.send('Page.setWebLifecycleState',{state:'active'});await cdp.detach()
 await p.evaluate(()=>{window.__testHidden=false;document.dispatchEvent(new Event('visibilitychange'))})
 await p.mouse.move(6,80)
 await p.waitForTimeout(1200)
 await p.evaluate(()=>{delete document.hidden;delete document.visibilityState;delete window.__testHidden})
}
try{
 for(const theme of ['light','dark'])for(const width of [1440,390]){
  const p=await browser.newPage({viewport:{width,height:1000},hasTouch:width===390})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.addInitScript(theme=>localStorage.setItem('santhosha-theme',theme),theme)
  await p.goto(base,{waitUntil:'networkidle'});await p.waitForFunction(()=>document.documentElement.dataset.entrance==='done');await sharp(p)
  const about=p.locator(width>520?'.nav-link[href="/about"]':'.home-text-link[href="/about"]')
  await about.click();await p.waitForTimeout(70)
  await visibilityRoundTrip(p);result.visibility.push({theme,width,mode:'visibility handlers + native freeze/resume',...await sharp(p)})
  await p.locator('.identity').click();await p.waitForTimeout(1100);result.navigation.push({theme,width,route:'home',...await sharp(p)})
  await p.goBack();await p.waitForTimeout(1100);result.navigation.push({theme,width,route:'about (back)',...await sharp(p)})
  await p.goForward();await p.waitForTimeout(1100);result.navigation.push({theme,width,route:'home (forward)',...await sharp(p)})
  await p.screenshot({path:`docs/return-poke-fix/sharp-${width}-${theme}.png`})
  if(theme==='light'&&width===1440){
   await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForSelector('.pile-character');await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(3500)
   const character=p.locator('.pile-character'),box=await character.boundingBox()
   const click=()=>character.click({position:{x:box.width*.55,y:box.height*.3}})
   for(let i=0;i<8;i++){
    const started=Date.now();await click()
    const state=await character.evaluate(n=>({id:n.dataset.reactionId,expression:n.dataset.expression,brow:n.dataset.brow,mouth:n.dataset.mouth,count:n.dataset.pokeCount}))
    await p.waitForFunction(()=>document.querySelector('.pile-speech')?.dataset.speechPhase==='hold')
    state.text=await p.locator('.pile-speech > [aria-hidden=true]').textContent();result.normalPokes.push(state)
    if(i<7)assert.match(state.id,/^reference\.footer\.poke\./)
    else {assert.match(state.id,/^reference\.footer\.lots\./);assert.match(state.text,/8 times/)}
    if(i===0||i===3)await p.screenshot({path:`docs/return-poke-fix/footer-poke-${i+1}.png`})
    await p.waitForTimeout(Math.max(0,2700-(Date.now()-started)))
   }
   assert.equal(new Set(result.normalPokes.slice(0,7).map(s=>s.text)).size,7)
   assert(new Set(result.normalPokes.map(s=>s.brow)).size>1)
   assert(result.normalPokes.some(s=>s.expression==='ticklish'&&s.mouth==='smile'))
   for(let i=0;i<6;i++){await click();await p.waitForTimeout(80);result.rapidPokes.push(await character.evaluate(n=>({id:n.dataset.reactionId,expression:n.dataset.expression})))}
   assert(result.rapidPokes.some(r=>r.id.includes('.annoyed.')));assert(result.rapidPokes.some(r=>r.id.includes('.ignoring.')))
   const count=Number(await character.getAttribute('data-poke-count'));await character.focus();await p.keyboard.press('Enter');await p.keyboard.press('Space');assert.equal(Number(await character.getAttribute('data-poke-count')),count+2)
   result.keyboard=true
   await visibilityRoundTrip(p)
   assert.equal(await character.evaluate(n=>getComputedStyle(n).filter),'none');result.footerReturn=true
  }
  if(theme==='light'&&width===390){
   await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForSelector('.pile-character');await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(3500)
   const c=p.locator('.pile-character'),box=await c.boundingBox()
   for(let i=0;i<2;i++){await p.touchscreen.tap(box.x+box.width*.55,box.y+box.height*.3);result.mobilePokes.push(await c.getAttribute('data-reaction-id'));await p.waitForTimeout(2700)}
   assert.notEqual(result.mobilePokes[0],result.mobilePokes[1])
  }
  await p.close();console.log('PASS',theme,width)
 }
 assert.deepEqual(result.errors,[]);result.passed=true;console.log(JSON.stringify(result,null,2))
}finally{fs.writeFileSync('docs/return-poke-fix/results.json',JSON.stringify(result,null,2));await browser.close()}

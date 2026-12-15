import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const results={artwork:[],assets:[],interaction:{},regressions:{},errors:[]}
const url='http://127.0.0.1:5173/'
const pixels=page=>page.evaluate(()=>{const c=document.querySelector('.goldfish-canvas')??document.querySelector('[data-painting] canvas');return Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)})
const difference=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length
const live=page=>page.waitForSelector('.goldfish-media[data-painting-phase="live"]',{timeout:20000})
// Pixel readback can move Chrome's canvas between GPU and CPU rasterizers.
// Fix that backend for both test pages; production retains the default accelerated context.
const stableReadback=()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,options){return get.call(this,type,type==='2d'?{...options,willReadFrequently:true}:options)}}
try {
 const local=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1})
 local.on('pageerror',e=>results.errors.push(e.message))
 await local.addInitScript(stableReadback)
 await local.addInitScript(()=>{
  localStorage.setItem('santhosha-theme','dark');localStorage.setItem('santhosha-sound-muted','false')
  window.__paintClears=0;const clear=CanvasRenderingContext2D.prototype.clearRect
  CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.classList.contains('goldfish-canvas'))window.__paintClears++;return clear.apply(this,args)}
  window.__meters=[];window.__peak=0;const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target,...args){if(target instanceof AudioDestinationNode){const meter=this.context.createAnalyser();meter.fftSize=256;window.__meters.push(meter);connect.call(this,meter);connect.call(meter,target);return target}return connect.call(this,target,...args)}
  setInterval(()=>{for(const meter of window.__meters){const data=new Float32Array(256);meter.getFloatTimeDomainData(data);window.__peak=Math.max(window.__peak,...data.map(Math.abs))}},20)
 })
 await local.goto(url,{waitUntil:'networkidle'});await live(local)
 if(!process.env.FIX05_LOCAL_ONLY){
 const reference=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1})
 await reference.addInitScript(stableReadback)
 await reference.addInitScript(()=>localStorage.setItem('theme','dark'))
 await reference.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'})
 await reference.waitForSelector('[data-painting].is-live',{timeout:20000})
 // Reset the local canvas after the reference loads: resize also cancels any idle sweep.
 await local.setViewportSize({width:700,height:1000});await local.waitForTimeout(350)
 await local.setViewportSize({width:1440,height:1000});await local.waitForTimeout(350);await live(local)
 // Match carousel indices, source bytes and identical CSS geometry in both renderers.
 for(const index of [0,1,2,3]) {
  const file=['06','24','02','03'][index]
  const r=await reference.request.get('https://krishnagupta.web.app/art/t/'+file+'.jpg')
  const remote=await r.body(),source=fs.readFileSync(`public/artwork/painting-${file}.jpg`)
  results.assets.push({file,identical:remote.equals(source),sha256:createHash('sha256').update(source).digest('hex')})
  assert(remote.equals(source),'artwork asset differs: '+file)
  // The local initial state is index 2. Advance with the real keyboard trigger.
  for(let tries=0;tries<4;tries++){
   const label=await local.locator('.goldfish-meta').textContent();if(label.startsWith(String(index+1).padStart(2,'0')))break
   await local.locator('.goldfish-canvas').press('Enter');await local.waitForTimeout(100);await live(local)
  }
  for(let tries=0;tries<4;tries++){
   const count=await reference.locator('[data-painting-count]').textContent();if(count.startsWith(String(index+1).padStart(2,'0')))break
   await reference.evaluate(()=>window.painting.next());await reference.waitForTimeout(100);await reference.waitForSelector('[data-painting].is-live')
  }
  // Resize both to rebuild a settled frame without prior-frame or idle-sweep influence.
  for(const p of [local,reference]){await p.setViewportSize({width:700,height:1000});await p.waitForTimeout(350);await p.setViewportSize({width:1440,height:1000});await p.waitForTimeout(500)}
  const a=await pixels(local),b=await pixels(reference),mae=difference(a,b)
  const alphaDifference=a.reduce((sum,v,i)=>sum+(i%4===3?Math.abs(v-b[i]):0),0)/(a.length/4)
  results.artwork.push({index:index+1,meanAbsoluteChannelDifference:mae,alphaDifference,pixels:a.length/4})
  await local.locator('.goldfish-stage').screenshot({path:`docs/fix05/local-painting-${index+1}.png`})
  await reference.locator('[data-painting] canvas').screenshot({path:`docs/fix05/reference-painting-${index+1}.png`})
  console.log('painting comparison',index+1,mae)
  // Compare the actual output; allow sub-percent rasterization differences instead of claiming pixel identity.
  assert(mae<2,'unexpected rendering discrepancy (over 0.8% of the channel range)')
 }
 await reference.close()
 }else Object.assign(results,{artwork:JSON.parse(fs.readFileSync('docs/fix05/interaction-results.json','utf8')).artwork,assets:JSON.parse(fs.readFileSync('docs/fix05/interaction-results.json','utf8')).assets})
 // Cancel any automatic idle sweep before measuring pointer recovery against a pristine frame.
 await local.setViewportSize({width:700,height:1000});await local.waitForTimeout(350)
 await local.setViewportSize({width:1440,height:1000});await local.waitForTimeout(500);await live(local)
 const base=await pixels(local),box=await local.locator('.goldfish-canvas').boundingBox()
 await local.mouse.move(box.x+100,box.y+80)
 await local.mouse.move(box.x+500,box.y+80,{steps:24})
 await local.mouse.move(box.x+430,box.y+190,{steps:4})
 await local.mouse.move(box.x+400,box.y+50,{steps:3})
 await local.waitForTimeout(30)
 const disturbed=await pixels(local)
 await local.mouse.move(10,10);await local.waitForTimeout(1900)
 const recovered=await pixels(local)
 results.interaction.peakDifference=difference(base,disturbed)
 results.interaction.settledDifference=difference(base,recovered)
 results.interaction.recoveryState=await local.locator('.goldfish-media').evaluate(n=>({...n.dataset,redraws:window.__paintClears}))
 console.log('recovery',results.interaction)
 assert(results.interaction.peakDifference>.5,'brushes did not move')
 assert(results.interaction.settledDifference<results.interaction.peakDifference*.1,'brushes did not recover')
 // A transition preserves the current painted frame while its new stroke passes grow.
 await local.locator('.goldfish-canvas').click({position:{x:500,y:100}})
 await local.waitForTimeout(180)
 const during=await pixels(local)
 const coverage=during.filter((_,i)=>i%4===3).reduce((sum,a)=>sum+a,0)/(during.length/4*255)
 results.interaction.transitionCoverage=coverage;assert(coverage>.98)
 await live(local)
 await local.evaluate(()=>scrollTo(0,1000));await local.waitForTimeout(200)
 const before=await local.evaluate(()=>window.__paintClears);await local.waitForTimeout(500)
 results.interaction.offscreenRedraws=await local.evaluate(()=>window.__paintClears)-before
 assert.equal(results.interaction.offscreenRedraws,0)
 await local.evaluate(()=>scrollTo(0,0));await local.waitForTimeout(300)
 await local.evaluate(()=>window.__peak=0)
 await local.locator('.say-name').click();await local.waitForTimeout(200)
 assert.equal(await local.locator('.say-name').getAttribute('aria-pressed'),'true')
 results.regressions.nameSoundPeak=await local.evaluate(()=>window.__peak);assert(results.regressions.nameSoundPeak>0)
 await local.locator('.say-name').click()
 await local.getByRole('button',{name:'before you hire me',exact:true}).click();assert(await local.locator('.qa-panel.is-open').count())
 await local.getByRole('button',{name:'before you hire me',exact:true}).click()
 await local.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{message:'a short test.',expression:'happy',target:'profile',priority:9,durationMs:1500}})))
 await local.waitForTimeout(170)
 const partial=await local.locator('.avatar-speech > [aria-hidden=true]').textContent();assert(partial.length>0&&partial.length<'a short test.'.length)
 await local.waitForTimeout(600);assert.equal(await local.locator('.avatar-speech > [aria-hidden=true]').textContent(),'a short test.')
 results.regressions.progressiveSpeech=true
 await local.locator('.postcard-trigger').click();await local.waitForURL('**/postcards');results.regressions.postcardNavigation=true
 await local.goBack();await live(local);assert.equal(await local.locator('.goldfish-canvas').count(),1)
 results.regressions.remount=true
 // A restored offscreen portrait should skip the entrance and retain the scroll position.
 await local.evaluate(()=>scrollTo(0,900));await local.waitForTimeout(250);await local.reload({waitUntil:'networkidle'});await local.waitForTimeout(600)
 assert.equal(await local.locator('.entrance-overlay').count(),0)
 results.regressions.restoredScroll=await local.evaluate(()=>scrollY);assert(Math.abs(results.regressions.restoredScroll-900)<6)
 await local.close()
 for(const dpr of [2,3]){
  const p=await browser.newPage({viewport:{width:390,height:1000},deviceScaleFactor:dpr,isMobile:true,hasTouch:true})
  p.on('pageerror',e=>results.errors.push(e.message))
  await p.goto(url,{waitUntil:'networkidle'});await live(p)
  assert.equal(await p.locator('.goldfish-canvas').evaluate(c=>c.width),780)
  await p.touchscreen.tap(200,100);await p.waitForTimeout(100);await live(p)
  assert.match(await p.locator('.goldfish-meta').textContent(),/^04/)
  results.interaction['touchDpr'+dpr]=true;await p.close()
 }
 assert.deepEqual(results.errors,[])
 console.log(JSON.stringify(results,null,2))
}finally{fs.writeFileSync('docs/fix05/interaction-results.json',JSON.stringify(results,null,2));await browser.close()}

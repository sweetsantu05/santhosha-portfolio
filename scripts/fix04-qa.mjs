import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const result={entrance:[],audio:{},player:{},physics:{},errors:[]}
const base=process.env.FIX04_URL??'http://127.0.0.1:5173'
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>result.errors.push(e.message))
 await page.addInitScript(()=>{
  localStorage.setItem('santhosha-sound-muted','false');localStorage.setItem('santhosha-sound-volume','.55')
  window.__meters=[];window.__peak=0;window.__contexts=new Set()
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(target,...args){if(target instanceof AudioDestinationNode){const meter=this.context.createAnalyser();meter.fftSize=256;window.__meters.push(meter);window.__contexts.add(this.context);connect.call(this,meter);connect.call(meter,target);return target}return connect.call(this,target,...args)}
  setInterval(()=>{for(const meter of window.__meters){const data=new Float32Array(256);meter.getFloatTimeDomainData(data);window.__peak=Math.max(window.__peak,...data.map(Math.abs))}},20)
 })
 for(const theme of process.env.FIX04_FAST ? ['light'] : ['light','dark'])for(const width of process.env.FIX04_FAST ? [390] : [1440,390]){
  await page.setViewportSize({width,height:900});await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(t=>localStorage.setItem('santhosha-theme',t),theme);await page.waitForTimeout(2500)
  for(const ratio of process.env.FIX04_FAST ? [1] : [0,.05,.15,.3,.5,.75,1]){
   await page.evaluate(r=>scrollTo(0,r*(document.documentElement.scrollHeight-innerHeight)),ratio);await page.waitForTimeout(150)
   const before=await page.evaluate(()=>scrollY)
   const cdp=await page.context().newCDPSession(page);await cdp.send('Network.setCacheDisabled',{cacheDisabled:ratio===.5});await cdp.detach()
   await page.reload({waitUntil:'networkidle'});await page.waitForTimeout(2500)
   const state=await page.evaluate(()=>({y:scrollY,max:document.documentElement.scrollHeight-innerHeight,overlays:document.querySelectorAll('.entrance-overlay').length,opacity:getComputedStyle(document.querySelector('[data-profile-avatar]')).opacity,phase:document.documentElement.dataset.entrance}))
   assert.equal(state.overlays,0);assert.equal(state.opacity,'1');assert.equal(state.phase,'done');assert(Math.abs(state.y-Math.min(before,state.max))<6,`scroll drift ${theme}/${width}/${ratio}: ${before} -> ${JSON.stringify(state)}`)
   console.log('reload',theme,width,ratio,state.y)
   result.entrance.push({theme,width,ratio,before,...state})
  }
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(base,{waitUntil:'networkidle'});await page.waitForTimeout(2600)
 await page.locator('.nav-link').filter({hasText:'about'}).click();await page.waitForTimeout(350)
 result.audio.navigationPeak=await page.evaluate(()=>window.__peak);assert(result.audio.navigationPeak>0)
 await page.evaluate(()=>window.__peak=0);await page.locator('.theme-control').click();await page.waitForTimeout(350);result.audio.themePeak=await page.evaluate(()=>window.__peak);assert(result.audio.themePeak>0)
 await page.goto(base+'/human',{waitUntil:'networkidle'});const play=page.locator('.human-player-button');await play.scrollIntoViewIfNeeded();await play.click();await page.waitForTimeout(1800)
 result.player=await page.locator('.human-player audio').evaluate(a=>({src:a.currentSrc,paused:a.paused,time:a.currentTime,duration:a.duration,ready:a.readyState}))
 assert.equal(result.player.paused,false);assert(result.player.time>.5);assert(result.player.duration>30)
 const peak=await page.evaluate(()=>window.__peak);assert(peak>.001);result.player.renderedPeak=peak
 const wave=page.locator('.human-player-wave');await wave.click({position:{x:280,y:16}});await page.waitForTimeout(300);const sought=await page.locator('.human-player audio').evaluate(a=>a.currentTime);assert(sought>10);result.player.seek=sought
 await play.click();const pausedAt=await page.locator('.human-player audio').evaluate(a=>a.currentTime);await page.waitForTimeout(350);assert(Math.abs(await page.locator('.human-player audio').evaluate(a=>a.currentTime)-pausedAt)<.1)
 await play.click();await page.waitForTimeout(350);assert(await page.locator('.human-player audio').evaluate(a=>a.currentTime)>pausedAt)
 result.player.contexts=await page.evaluate(()=>window.__contexts.size);assert.equal(result.player.contexts,1)
 await page.locator('.sound-toggle').first().click();assert.equal(await page.locator('.human-player audio').evaluate(a=>a.muted),true);result.player.mute=true
 await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.waitForTimeout(4000)
 const character=page.locator('.pile-character');await character.scrollIntoViewIfNeeded()
 result.physics.geometry=await page.locator('.pile-stage').evaluate(n=>{const s=n.getBoundingClientRect(),c=n.querySelector('.pile-character').getBoundingClientRect();return {width:s.width,height:s.height,charWidth:c.width,charRight:s.right-c.right,charBottom:s.bottom-c.bottom,headX:Number(n.dataset.colliderHeadX),headY:Number(n.dataset.colliderHeadY),expectedX:c.left-s.left+c.width*.5,expectedY:c.top-s.top+c.width*.31}})
 const g=result.physics.geometry;assert.equal(g.height,330);assert(Math.abs(g.charRight-8)<2);assert(Math.abs(g.headX-g.expectedX)<1);assert(Math.abs(g.headY-g.expectedY)<1)
 const camera=page.locator('[data-pile-item=camera]');await camera.focus();await page.keyboard.press('Enter');await page.waitForTimeout(400);assert(await page.locator('.pile-photo').count()>0)
 const magnifier=page.locator('[data-pile-item=magnifier]');await magnifier.focus();await page.keyboard.press('Enter');await page.waitForTimeout(100);assert(await page.locator('.magnifier-lens,.page-magnifier').count()>0)
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'tidy up',exact:true}).click();await page.waitForTimeout(1300);assert.equal(await page.locator('.pile-photo').count(),0);result.physics.tidy=true
 const watch=page.locator('[data-pile-item=watch]');const box=await watch.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(g.width/2+360,450,{steps:10});await page.mouse.move(1100,720,{steps:3});await page.mouse.up();await page.waitForTimeout(1800)
 const bodies=await page.locator('.pile-object').evaluateAll(nodes=>nodes.map(n=>({id:n.dataset.pileItem,x:Number(n.dataset.physicsX),y:Number(n.dataset.physicsY)})));assert(bodies.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>-30&&b.x<750&&b.y<350));result.physics.throwBodies=bodies
 await page.screenshot({path:'docs/fix04/local-playground.png'})
 assert.deepEqual(result.errors,[])
 await writeFile(`docs/fix04/${process.env.FIX04_FAST ? 'quick' : 'local'}-results.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2))
}finally{await browser.close()}

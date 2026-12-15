import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const results={responsive:[],interaction:[],errors:[]}
const out='docs/fix07';fs.mkdirSync(out,{recursive:true})
async function pageFor(width,theme,reduced='reduce',touch=false){
 const c=await browser.newContext({viewport:{width,height:1000},reducedMotion:reduced,hasTouch:touch,isMobile:touch})
 await c.addInitScript(({theme})=>{localStorage.setItem('santhosha-theme',theme);localStorage.setItem('santhosha-sound-muted','true')},{theme})
 const p=await c.newPage();p.on('pageerror',e=>results.errors.push(e.message));return {c,p}
}
async function open(p,route){await p.goto('http://127.0.0.1:5173'+route);await p.waitForSelector('.experience-tldr-button');await p.waitForTimeout(400)}
try{
 for(const width of [360,390,768,1280,1440])for(const theme of ['light','dark']){
  const {c,p}=await pageFor(width,theme)
  for(const route of ['/','/work']){
   await open(p,route);await p.evaluate(t=>document.documentElement.dataset.theme=t,theme)
   await p.locator('.experience-tldr-button').click()
   await p.waitForFunction(()=>document.querySelectorAll('.experience-message:not(.experience-typing)').length===27)
   assert.equal(await p.locator('.experience-message.is-outgoing').count(),12)
   assert.equal(await p.locator('.experience-message.is-incoming').count(),15)
   assert.equal(await p.locator('.experience-read.is-read').count(),12)
   assert.match(await p.locator('.experience-chat-head').innerText(),/scripted conversation/)
   assert.equal(await p.locator('.experience-chat-collapse').getAttribute('inert'),null)
   await p.locator('.experience-tldr-button').click()
   assert.notEqual(await p.locator('.experience-chat-collapse').getAttribute('inert'),null)
   await p.locator('.wise-long-trigger').click();assert.equal(await p.locator('.wise-long-trigger').getAttribute('aria-expanded'),'true')
   assert.equal(await p.locator('.wise-long-collapse li').count(),3)
   await p.locator('.wise-long-trigger').click()
   await p.locator('.project-gallery').scrollIntoViewIfNeeded();await p.waitForTimeout(250)
   await p.waitForFunction(()=>document.querySelector('.project-shot img')?.naturalWidth>0)
   const before=await p.locator('.project-screens').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth,images:[...el.querySelectorAll('img')].map(i=>({ok:i.complete&&i.naturalWidth>0,ratio:i.width/i.height,natural:i.naturalWidth/i.naturalHeight,lazy:i.loading==='lazy'}))}))
   assert(before.images.every(i=>i.lazy&&(!i.ok||Math.abs(i.ratio-i.natural)<.01)));assert(before.images[0].ok);assert(before.scroll>before.client)
   await p.locator('.project-shot').first().click();await p.waitForSelector('.project-lightbox[open]')
   const box=await p.locator('.project-lightbox>img').boundingBox();assert(box.x>=0&&box.x+box.width<=width+.1)
   await p.keyboard.press('Escape');await p.waitForSelector('.project-lightbox',{state:'detached'})
   await p.waitForFunction(()=>document.activeElement===document.querySelector('.project-shot'))
   await p.getByRole('button',{name:'desktop',exact:true}).click();await p.locator('.project-shot img').first().waitFor();await p.waitForTimeout(200)
   assert.equal(await p.locator('.project-shot img').first().getAttribute('width'),'1440')
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)
   assert.equal(overflow,false,route+' overflow '+width+' '+theme)
   const columns=await p.locator('.project-case-cards').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length)
   assert.equal(columns,width<=560?1:2)
   await p.screenshot({path:`${out}/after-${route==='/'?'home':'work'}-${width}-${theme}.png`})
   results.responsive.push({width,theme,route,overflow,columns,questions:12,answers:15,ratioPreserved:true,viewerContained:true})
  }
  await c.close();console.log('responsive',width,theme)
 }
 const {c,p}=await pageFor(1440,'dark','no-preference')
 await open(p,'/work')
 const button=p.locator('.experience-tldr-button');await button.click();await p.waitForTimeout(1600)
 assert(await p.locator('.experience-typing').count()>0,'typing indicator')
 await p.getByRole('button',{name:'show the whole conversation'}).click()
 await p.waitForFunction(()=>document.querySelectorAll('.experience-message:not(.experience-typing)').length===27)
 await button.click();await button.click();await p.waitForTimeout(350);assert(await p.locator('.experience-message:not(.experience-typing)').count()<3,'reopen restarts')
 await button.click();await p.waitForTimeout(1800);assert.equal(await p.locator('.experience-typing').count(),0,'close cancels typing')
 const strip=p.locator('.project-screens');await strip.scrollIntoViewIfNeeded();const r=await strip.boundingBox()
 await p.mouse.move(r.x+300,r.y+100);await p.mouse.down();await p.mouse.move(r.x+70,r.y+100,{steps:12});await p.mouse.up()
 assert(await strip.evaluate(n=>n.scrollLeft)>100,'mouse drag scrolls');assert.equal(await p.locator('.project-lightbox').count(),0,'drag does not open viewer')
 await strip.evaluate(n=>n.scrollLeft=0);await p.locator('.project-shot').first().click();await p.waitForTimeout(800);await p.screenshot({path:out+'/after-viewer.png'});await p.keyboard.press('Escape');await p.waitForSelector('.project-lightbox',{state:'detached'})
 const cards=p.locator('.project-case-card')
 for(let i=0;i<2;i++){
  await cards.nth(i).hover();await p.waitForTimeout(450);await p.waitForSelector('.project-preview-float')
  const f=await p.locator('.project-preview-float').boundingBox();assert(f.x>=0&&f.x+f.width<=1440,'floating viewport')
  const phase=await p.locator('.project-preview-float [data-phase]').getAttribute('data-phase');await p.waitForTimeout(700)
  assert.notEqual(await p.locator('.project-preview-float [data-phase]').getAttribute('data-phase'),phase,'preview advances')
  await p.screenshot({path:out+'/after-preview-'+i+'.png'})
  await p.mouse.move(10,100);await p.waitForTimeout(550);assert.equal(await p.locator('.project-preview-float').count(),0)
 }
 await cards.first().click();await p.waitForURL('**/case-studies/ai-developer-platform');assert(await p.locator('.case-study-content').innerText().then(t=>t.includes('470adca')))
 await p.goBack();await p.waitForSelector('.experience-tldr-button');assert.equal(await p.locator('.experience-tldr-button').getAttribute('aria-expanded'),'false')
 await c.close();results.interaction.push('typing, accelerate, restart, close cancellation, drag suppression, spring viewer, cursor preview, route/back cleanup')
 const touch=await pageFor(390,'light','reduce',true);await open(touch.p,'/work');await touch.p.locator('.project-case-card').first().tap();await touch.p.waitForURL('**/case-studies/ai-developer-platform');assert.equal(await touch.p.locator('.project-preview-float').count(),0);await touch.c.close();results.interaction.push('touch case navigation without hover overlay')
 assert.deepEqual(results.errors,[])
 fs.writeFileSync(out+'/qa-results.json',JSON.stringify(results,null,2));console.log('PASS',results.responsive.length,'responsive route/theme/width states')
}finally{await browser.close()}

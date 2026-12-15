import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const result={entrance:[],edges:[],footerRoutes:[],impact:null,errors:[],passed:false}
const base='http://127.0.0.1:5173'
try{
 for(const theme of ['dark','light'])for(const width of [1440,390]){
  const p=await browser.newPage({viewport:{width,height:1000}})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.addInitScript(theme=>{
   localStorage.setItem('santhosha-theme',theme);window.__flight=[]
   const sample=()=>{const a=document.querySelector('.entrance-portrait'),b=document.querySelector('[data-profile-avatar]');if(a&&b){const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();window.__flight.push({x:x.x,y:x.y,w:x.width,h:x.height,target:{x:y.x,y:y.y,w:y.width,h:y.height},opacity:getComputedStyle(a).opacity})}if(document.documentElement.dataset.entrance!=='done')requestAnimationFrame(sample)};requestAnimationFrame(sample)
  },theme)
  await p.goto(base,{waitUntil:'networkidle'})
  await p.waitForFunction(()=>document.documentElement.dataset.entrance==='done')
  const state=await p.evaluate(()=>{const frames=window.__flight.filter(f=>Number(f.opacity)>.02);return {frames:frames.length,bestLanding:Math.min(...frames.map(f=>Math.max(Math.abs(f.x-f.target.x),Math.abs(f.y-f.target.y),Math.abs(f.w-f.target.w),Math.abs(f.h-f.target.h)))),overlays:document.querySelectorAll('.entrance-overlay').length,opacity:getComputedStyle(document.querySelector('[data-profile-avatar]')).opacity}})
  assert(state.frames>10&&state.bestLanding<1);assert.equal(state.overlays,0);assert.equal(state.opacity,'1')
  result.entrance.push({theme,width,...state});await p.close()
 }
 const p=await browser.newPage({viewport:{width:320,height:1000},reducedMotion:'reduce'})
 p.on('pageerror',e=>result.errors.push(e.message))
 const say=async(target,text)=>{await p.evaluate(({target,text})=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{target,message:text,expression:'surprised',priority:99,durationMs:6000}})),{target,text});await p.waitForTimeout(80)}
 for(const route of ['/','/about']){
  await p.goto(base+route,{waitUntil:'networkidle'});await p.waitForTimeout(900)
  for(const width of [320,360,560,561,768]){
   await p.setViewportSize({width,height:1000});await p.waitForTimeout(100)
   await say('profile','who turned off the lights?')
   const b=await p.locator('.avatar-speech').boundingBox();assert(b.x>=3&&b.x+b.width<=width-3)
   result.edges.push({route,width,rect:b})
  }
 }
 // Shared footer placement, checked on every existing page template without auditing page content.
 await p.setViewportSize({width:1440,height:1000})
 for(const route of ['/','/about','/work','/case-studies','/case-studies/incident-management','/case-studies/ai-developer-platform','/human']){
  await p.goto(base+route,{waitUntil:'networkidle'});await p.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await p.waitForSelector('.pile-character-wrap');await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(1800)
  await say('footer','i was out walking when i took that.')
  const data=await p.locator('.pile-speech').evaluate(n=>({placement:n.dataset.speechPlacement,radii:getComputedStyle(n).borderRadius,font:getComputedStyle(n).fontSize,text:n.querySelector('[aria-hidden=true]').textContent,parent:n.parentElement.parentElement.className}))
  assert.equal(data.placement,'footer');assert.equal(data.font,'15px');assert.equal(data.radii,'18px 18px 5px');assert.equal(data.parent,'pile-character-wrap');assert(data.text.length>10)
  result.footerRoutes.push({route,...data})
 }
 await p.close()
 // Normal-motion impact: art may shake; its speech anchor must remain fixed.
 const motion=await browser.newPage({viewport:{width:1440,height:1000}})
 await motion.goto(base+'/about',{waitUntil:'networkidle'});await motion.evaluate(()=>scrollTo(0,document.body.scrollHeight));await motion.waitForSelector('.pile-character-wrap');await motion.waitForTimeout(2500)
 await motion.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{target:'footer',message:'that tickles.',expression:'happy',priority:99,durationMs:6000}})))
 await motion.waitForTimeout(1000)
 const before=await motion.locator('.speech-position--footer').boundingBox()
 await motion.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{target:'footer',message:'that tickles.',expression:'surprised',priority:99,durationMs:6000,kind:'impact',impact:5,direction:1}})))
 await motion.waitForTimeout(110)
 const after=await motion.locator('.speech-position--footer').boundingBox()
 assert.equal(before.x+before.width,after.x+after.width);assert.equal(before.y,after.y)
 result.impact={rightAnchor:after.x+after.width,topAnchor:after.y,stable:true}
 await motion.close();assert.deepEqual(result.errors,[]);result.passed=true
 console.log(JSON.stringify(result,null,2))
}finally{fs.writeFileSync('docs/fix06/edge-results.json',JSON.stringify(result,null,2));await browser.close()}

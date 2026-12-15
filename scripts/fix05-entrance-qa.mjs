import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const results=[]
try {
 for(const theme of ['light','dark'])for(const width of [1440,390]) {
  const page=await browser.newPage({viewport:{width,height:1000}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(theme=>{
   localStorage.setItem('santhosha-theme',theme);window.__flight=[]
   const sample=()=>{
    const a=document.querySelector('.entrance-portrait'),b=document.querySelector('[data-profile-avatar]')
    if(a&&b){const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();window.__flight.push({x:x.x,y:x.y,w:x.width,h:x.height,target:{x:y.x,y:y.y,w:y.width,h:y.height},opacity:getComputedStyle(a).opacity})}
    if(document.documentElement.dataset.entrance!=='done')requestAnimationFrame(sample)
   };requestAnimationFrame(sample)
  },theme)
  await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'})
  await page.waitForFunction(()=>document.documentElement.dataset.entrance==='done')
  const state=await page.evaluate(()=>{
   const frames=window.__flight.filter(f=>Number(f.opacity)>.02)
   return {frames:frames.length,bestLanding:Math.min(...frames.map(f=>Math.max(Math.abs(f.x-f.target.x),Math.abs(f.y-f.target.y),Math.abs(f.w-f.target.w),Math.abs(f.h-f.target.h)))),opacity:getComputedStyle(document.querySelector('[data-profile-avatar]')).opacity,overlays:document.querySelectorAll('.entrance-overlay').length}
  })
  assert(state.frames>10);assert(state.bestLanding<1);assert.equal(state.opacity,'1');assert.equal(state.overlays,0);assert.deepEqual(errors,[])
  results.push({width,theme,...state});await page.close()
 }
 console.log(results)
}finally{fs.writeFileSync('docs/fix05/entrance-results.json',JSON.stringify(results,null,2));await browser.close()}

import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const results=[]
try{
 for(const [width,theme] of [[1440,'dark'],[390,'light']]){
  const p=await browser.newPage({viewport:{width,height:1000}})
  await p.addInitScript(theme=>{
   localStorage.setItem('santhosha-theme',theme);localStorage.setItem('santhosha-sound-muted','false');window.__voices=[]
   const create=AudioContext.prototype.createOscillator
   AudioContext.prototype.createOscillator=function(){const o=create.call(this),start=o.start.bind(o);o.start=(...args)=>{window.__voices.push({type:o.type,f:o.frequency.value});return start(...args)};return o}
  },theme)
  await p.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('.entrance-greeting',{state:'visible'});await p.waitForTimeout(350)
  const greeting=await p.locator('.entrance-greeting').evaluate(n=>({rect:n.getBoundingClientRect().toJSON(),font:getComputedStyle(n).fontSize,placement:n.dataset.speechPlacement}))
  assert.equal(greeting.font,'20px');assert(greeting.rect.left>=0&&greeting.rect.right<=width)
  await p.screenshot({path:`docs/fix06/entrance-${width}-${theme}.png`})
  await p.waitForSelector('.goldfish-media[data-painting-phase="live"]')
  await p.locator('[data-profile-avatar]').click();await p.waitForTimeout(800)
  await p.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{target:'profile',message:'who turned off the lights?',expression:'surprised'}})))
  await p.waitForTimeout(250)
  const speech=await p.evaluate(()=>({text:document.querySelector('.avatar-speech > [aria-hidden=true]').textContent,expression:document.querySelector('[data-profile-avatar]').dataset.expression,voices:window.__voices.filter(n=>n.type==='sawtooth').length}))
  assert(speech.text.length>0&&speech.text.length<25);assert.equal(speech.expression,'surprised');assert(speech.voices>2)
  await p.locator('.say-name').click();assert.equal(await p.locator('.say-name').getAttribute('aria-pressed'),'true');await p.locator('.say-name').click()
  await p.evaluate(()=>window.dispatchEvent(new Event('portfolio:avatar-sleep')));await p.waitForTimeout(100)
  assert.equal(await p.locator('[data-profile-avatar]').getAttribute('data-expression'),'sleepy')
  await p.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:avatar-wake',{detail:{target:'profile',source:'pointermove'}})))
  await p.waitForTimeout(1400)
  const wake=await p.evaluate(async()=>{
   const id=document.querySelector('[data-profile-avatar]').dataset.reactionId
   const {characterReactionRegistry}=await import('/src/data/characterReactions.ts')
   return {id,trigger:characterReactionRegistry.find(r=>r.id===id)?.trigger,text:document.querySelector('.avatar-speech > [aria-hidden=true]')?.textContent,expression:document.querySelector('[data-profile-avatar]').dataset.expression}
  })
  assert.equal(wake.trigger,'reference-awake');assert(wake.text.length>0);assert.notEqual(wake.expression,'sleepy')
  results.push({width,theme,greeting,speech,wake,nameAnimation:true,sleepWake:true});await p.close()
 }
 console.log(results)
}finally{fs.writeFileSync('docs/fix06/preserved-behavior.json',JSON.stringify(results,null,2));await browser.close()}

import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
const out='docs/final-fidelity-qa/reference';await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
 await page.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'});await page.waitForTimeout(900)
 const initial=await page.evaluate(()=>({height:document.documentElement.scrollHeight,reveals:[...document.querySelectorAll('.reveal')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{tag:e.tagName,cls:e.className,text:e.innerText?.trim().replace(/\s+/g,' ').slice(0,80),top:Math.round(r.top),opacity:s.opacity,filter:s.filter,transform:s.transform,transition:s.transition,delay:s.transitionDelay,visibility:s.visibility}})}))
 const steps=[]
 for(let y=0;y<initial.height;y+=180){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(70);steps.push(await page.evaluate(()=>({y:scrollY,active:[...document.querySelectorAll('.reveal')].filter(e=>e.classList.contains('visible')&&!e.classList.contains('settled')).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{cls:e.className,text:e.innerText?.trim().replace(/\s+/g,' ').slice(0,60),top:Math.round(r.top),opacity:s.opacity,filter:s.filter,transform:s.transform,transition:s.transition}})})))}
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(900)
 const settled=await page.evaluate(()=>[...document.querySelectorAll('.reveal')].map(e=>({cls:e.className,text:e.innerText?.trim().replace(/\s+/g,' ').slice(0,60),opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform})))
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);await page.evaluate(()=>scrollTo(0,1800));await page.waitForTimeout(700)
 const replay=await page.evaluate(()=>[...document.querySelectorAll('.reveal.visible')].map(e=>({cls:e.className,text:e.innerText?.trim().replace(/\s+/g,' ').slice(0,60),opacity:getComputedStyle(e).opacity})))
 await page.screenshot({path:`${out}/scroll-reveal-experience.png`})
 await writeFile(`${out}/scroll-animation-measurements.json`,JSON.stringify({initial,steps,settled,replay,inspectedAt:new Date().toISOString()},null,2))
 console.log(JSON.stringify({height:initial.height,initial:initial.reveals,transitions:steps.flatMap(x=>x.active),settled,replay},null,2))
}finally{await browser.close()}

import {chromium} from 'playwright'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
fs.mkdirSync('docs/fix06',{recursive:true})
const results=[]
try{
 for(const width of [1440,390])for(const route of ['/','/about']){
  const p=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1})
  await p.addInitScript(()=>localStorage.setItem('santhosha-theme','dark'))
  await p.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle'});await p.waitForTimeout(route==='/'?5500:400)
  for(const placement of route==='/'?['home','footer']:['about']){
   if(placement==='footer'){await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(1200)}
   await p.evaluate(({placement})=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{target:placement==='footer'?'footer':'profile',message:'who turned off the lights?',expression:'surprised'}})),{placement})
   await p.waitForTimeout(1450)
   const bubble=p.locator(placement==='footer'?'.pile-speech':'.avatar-speech')
   results.push({width,placement,...await bubble.evaluate(n=>{const s=getComputedStyle(n);return {rect:n.getBoundingClientRect().toJSON(),font:s.font,padding:s.padding,radii:s.borderRadius,transform:s.transform,parent:n.parentElement.className}})})
   await p.screenshot({path:`docs/fix06/before-${placement}-${width}.png`})
  }
  await p.close()
 }
}finally{fs.writeFileSync('docs/fix06/before.json',JSON.stringify(results,null,2));await browser.close()}

import {chromium} from 'playwright'
import fs from 'node:fs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
fs.mkdirSync('docs/fix06',{recursive:true})
const results=[]
const measure=()=>{
 const b=[...document.querySelectorAll('.me-say.on')].at(-1);if(!b)return null
 const s=getComputedStyle(b);return {text:b.textContent,rect:b.getBoundingClientRect().toJSON(),font:s.font,padding:s.padding,border:s.border,radii:s.borderRadius,origin:s.transformOrigin,transform:s.transform,maxWidth:s.maxWidth,whiteSpace:s.whiteSpace,background:s.backgroundColor,color:s.color,transition:s.transition,parents:[b,b.parentElement,b.parentElement.parentElement,b.parentElement.parentElement.parentElement].map(n=>({tag:n.tagName,cls:n.className,rect:n.getBoundingClientRect().toJSON(),position:getComputedStyle(n).position,html:n.outerHTML.slice(0,220)}))}
}
try{
 for(const width of [1440,390])for(const route of ['/','/about']){
  const p=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1})
  await p.addInitScript(()=>localStorage.setItem('theme','dark'))
  await p.goto('https://krishnagupta.web.app'+route,{waitUntil:'networkidle'});await p.waitForTimeout(2700)
  for(const placement of route==='/'?['home','footer']:['about']){
   if(placement==='footer'){await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(700)}
   for(const text of ['curious?','who turned off the lights?','i was out walking when i took that.']){
    await p.evaluate(({placement,text})=>{
      document.querySelectorAll('.me-say').forEach(n=>n.classList.remove('on'))
      const all=[...document.querySelectorAll('.me-say')],bubble=placement==='footer'?all.at(-1):all.find(n=>!n.closest('.pile'))
      if(!bubble)throw Error('No reference bubble: '+placement)
      bubble.textContent=text;bubble.classList.add('on')
    },{placement,text})
    await p.waitForTimeout(650)
    const value=await p.evaluate(measure);results.push({width,route,placement,...value})
    if(text.startsWith('who'))await p.screenshot({path:`docs/fix06/reference-${placement}-${width}.png`})
   }
  }
  if(width===1440&&route==='/about')fs.writeFileSync('docs/fix06/reference-about.html.txt',await p.content())
  await p.close()
 }
 console.log(results.map(r=>({width:r.width,placement:r.placement,text:r.text,rect:r.rect,font:r.font,transform:r.transform,origin:r.origin,parents:r.parents?.map(p=>p.cls)})))
}finally{fs.writeFileSync('docs/fix06/reference.json',JSON.stringify(results,null,2));await browser.close()}

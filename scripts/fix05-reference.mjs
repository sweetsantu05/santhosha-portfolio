import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
await mkdir('docs/fix05',{recursive:true})
const page=await browser.newPage({viewport:{width:1440,height:1000}}),scripts=new Map()
page.on('response',async r=>{if(/\.js(?:\?|$)/.test(r.url())&&r.url().startsWith('https://krishnagupta.web.app/')){const text=await r.text().catch(()=> '');if(/painting|stroke|brush|texture/.test(text)) scripts.set(r.url(),text)}})
try{
 await page.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'});await page.waitForTimeout(3500)
 await writeFile('docs/fix05/reference-home.html.txt',await page.content())
 for(const [url,text] of scripts)await writeFile('docs/fix05/'+url.split('/').pop()+'.txt',text)
 console.log('scripts',[...scripts].map(([url,text])=>({url,bytes:text.length})))
 const result=[]
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:1000});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(800)
  result.push(await page.evaluate(()=>[...document.querySelectorAll('.cover,.cover-cap,.cover-note,.cover-stamp,.profile,.avatar,.meta,.links,.band,.nav,.nav a')].map(n=>{const s=getComputedStyle(n);return {cls:n.className,text:n.textContent?.trim().slice(0,70),rect:n.getBoundingClientRect().toJSON(),font:s.font,display:s.display,padding:s.padding,gap:s.gap,bg:s.background,border:s.border,borderRadius:s.borderRadius}})))
  await page.screenshot({path:`docs/fix05/reference-${width}.png`})
 }
 await writeFile('docs/fix05/reference-layout.json',JSON.stringify(result,null,2))
 console.log(await page.evaluate(()=>({painting:window.painting&&Object.keys(window.painting),images:[...document.images].map(n=>n.src).filter(s=>/art|stamp|cover/.test(s))})))
}finally{await browser.close()}

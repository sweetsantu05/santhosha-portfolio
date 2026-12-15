import { chromium } from 'playwright'
import { mkdir,writeFile } from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const page=await browser.newPage({viewport:{width:1440,height:900}})
await mkdir('docs/fix04',{recursive:true})
const report={reloads:[],scripts:[],human:null,geometry:null}
page.on('response',async r=>{if(/\.js(?:\?|$)/.test(r.url())){const s=await r.text().catch(()=> '');if(/scrollRestoration|audio|data-sound|pile-character/.test(s)){const name=r.url().split('/').pop();await writeFile('docs/fix04/reference-'+name+'.txt',s);report.scripts.push(r.url())}}})
try{
 await page.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'})
 await page.waitForTimeout(3000)
 for(const ratio of [0,.05,.15,.3,.5,.75,1]){
  await page.evaluate(r=>scrollTo(0,r*(document.documentElement.scrollHeight-innerHeight)),ratio);await page.waitForTimeout(100)
  const before=await page.evaluate(()=>scrollY);await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(250)
  const early=await page.evaluate(()=>({y:scrollY,restoration:history.scrollRestoration}));await page.waitForTimeout(2600)
  report.reloads.push({ratio,before,early,after:await page.evaluate(()=>scrollY)})
 }
 await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.waitForTimeout(1000)
 report.geometry=await page.evaluate(()=>[...document.querySelectorAll('[data-pile],.pile-stage,.pile-me,[data-me],.pile-floor')].map(n=>({cls:n.className,rect:n.getBoundingClientRect().toJSON()})))
 await page.goto('https://krishnagupta.web.app/human',{waitUntil:'networkidle'})
 report.human=await page.evaluate(()=>({audio:[...document.querySelectorAll('audio')].map(a=>({src:a.src,html:a.outerHTML})),scripts:[...document.scripts].map(n=>n.src),players:[...document.querySelectorAll('[class*=player],[class*=wave]')].map(n=>({cls:n.className,html:n.outerHTML.slice(0,1000),rect:n.getBoundingClientRect().toJSON()})),links:[...document.querySelectorAll('a')].filter(a=>/music|audio|license|attribution/i.test(a.textContent+' '+a.href)).map(a=>({text:a.textContent,url:a.href}))}))
 await writeFile('docs/fix04/reference.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2))
}finally{await browser.close()}

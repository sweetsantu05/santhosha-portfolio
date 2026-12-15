import {chromium} from 'playwright'
import fs from 'node:fs'
fs.mkdirSync('docs/fix08',{recursive:true})
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const result={questions:[],postcards:{}}
try{
 const p=await b.newPage({viewport:{width:1440,height:1000}})
 await p.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'});await p.waitForTimeout(2500)
 await p.getByRole('button',{name:'before you hire me',exact:true}).click();await p.waitForTimeout(500)
 const buttons=p.locator('.faq-q,.qa-q,[data-answer]');console.log('candidate questions',await buttons.count())
 const qs=p.getByRole('button').filter({hasText:/how soon can you start|who shouldn’t hire|what are you best|what makes you dangerous|what do you still suck|why is there a duck/})
 const texts=await qs.allTextContents()
 for(let i=0;i<texts.length;i++){
  const btn=qs.nth(i);const before=await p.evaluate(()=>scrollY);await btn.click();await p.waitForTimeout(400)
  result.questions.push({question:texts[i],before,after:await p.evaluate(()=>scrollY),html:await btn.evaluate(n=>n.outerHTML),bubbles:await p.locator('.me-say,.say,.speech').evaluateAll(ns=>ns.filter(n=>getComputedStyle(n).visibility!=='hidden').map(n=>n.outerHTML.slice(0,1500)))})
 }
 await p.screenshot({path:'docs/fix08/reference-hiring-desktop.png'})
 fs.writeFileSync('docs/fix08/reference-hiring.html.txt',await p.content())
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,650));await qs.first().click();await p.waitForTimeout(900)
 result.mobile={scroll:await p.evaluate(()=>scrollY),portrait:await p.locator('.hero .me,.intro .me,[data-me]').first().evaluate(n=>n.getBoundingClientRect().toJSON())}
 await p.screenshot({path:'docs/fix08/reference-hiring-mobile.png'})
 await p.goto('https://krishnagupta.web.app/postcards',{waitUntil:'networkidle'});await p.waitForTimeout(1500)
 result.postcards={url:p.url(),text:await p.locator('main').innerText(),form:await p.locator('form').evaluateAll(ns=>ns.map(n=>n.outerHTML.slice(0,8000)))}
 await p.screenshot({path:'docs/fix08/reference-postcards.png'})
 fs.writeFileSync('docs/fix08/reference-postcards.html.txt',await p.content())
 fs.writeFileSync('docs/fix08/reference.json',JSON.stringify(result,null,2));console.log({questions:texts,postcardUrl:p.url()})
}finally{await b.close()}

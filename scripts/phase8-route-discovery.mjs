import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'});const requestContext=await browser.newContext()
const base='https://krishnagupta.web.app', paths=['/','/about','/work','/case-studies','/human','/postcards']
const out={capturedAt:new Date().toISOString(),pages:[],links:[]};let internal=[]
try{for(const path of paths){const page=await browser.newPage();const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:30000});await page.waitForTimeout(600);const item=await page.evaluate(()=>({title:document.title,hrefs:[...document.querySelectorAll('a[href]')].map(a=>({href:a.href,text:a.textContent?.trim().replace(/\s+/g,' ').slice(0,90)}))}));out.pages.push({path,status:response?.status(),title:item.title});out.links.push(...item.hrefs.map(x=>({...x,source:path})));await page.close()}
internal=[...new Set(out.links.map(x=>{try{const u=new URL(x.href);return u.origin===base?u.pathname+u.search:null}catch{return null}}).filter(Boolean))]
for(const path of internal){const response=await requestContext.request.get(base+path,{timeout:20000});out.pages.push({path,status:response.status(),discoveredBy:'internal-link',url:response.url()})}
}catch(e){out.error=String(e)}finally{await requestContext.close();await browser.close()}
await mkdir('docs/phase8',{recursive:true});await writeFile('docs/phase8/reference-link-discovery.json',JSON.stringify({...out,uniqueInternalPaths:internal},null,2));console.log(JSON.stringify({pages:out.pages,internal},null,2))


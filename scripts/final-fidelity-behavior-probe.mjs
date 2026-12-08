import { chromium } from 'playwright'
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'})
try{
 const context=await browser.newContext({viewport:{width:1440,height:900}})
 const page=await context.newPage(); await page.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'}); await page.waitForTimeout(500)
 const probe=page.locator('.profile .me')
 const clicks=[]
 for(let i=1;i<=30;i++){
  await probe.click({force:true}); await page.waitForTimeout(740)
  clicks.push(await page.evaluate(()=>({title:document.title,txt:[...document.querySelectorAll('.me-say')].map(e=>e.textContent).filter(Boolean).at(-1),classes:[...document.querySelectorAll('.me')].map(e=>({id:e.dataset.me,cls:e.className,expr:e.dataset.expression,aria:e.getAttribute('aria-label'),html:e.querySelector('.me-art')?.getAttribute('style')}))})))
 }
 const second=await context.newPage(); await second.goto('about:blank')
 const hidden=[]
 for(const ms of [500,1500,3500,7000]){
   await second.bringToFront(); await page.bringToFront(); await page.waitForTimeout(ms)
   hidden.push({after:ms,...await page.evaluate(()=>({title:document.title,body:document.body.innerText.slice(0,100),say:[...document.querySelectorAll('.me-say')].map(e=>e.textContent).filter(Boolean),expr:[...document.querySelectorAll('.me')].map(e=>e.dataset.expression||e.getAttribute('aria-label'))}))})
 }
 await second.close(); await page.bringToFront(); await page.waitForTimeout(800)
 const returned=await page.evaluate(()=>({title:document.title,say:[...document.querySelectorAll('.me-say')].map(e=>e.textContent).filter(Boolean),expr:[...document.querySelectorAll('.me')].map(e=>e.dataset.expression||e.getAttribute('aria-label'))}))
 console.log(JSON.stringify({clicks,hidden,returned},null,2))
}finally{await browser.close()}

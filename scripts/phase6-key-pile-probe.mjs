import { chromium } from 'playwright'
const b=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'})
try {
 const p=await b.newPage({viewport:{width:1440,height:900}}); await p.goto('https://krishnagupta.web.app',{waitUntil:'networkidle'}); await p.waitForTimeout(1400)
 const before=await p.evaluate(()=>({footer:document.querySelector('footer')?.innerText,canvas:[...document.querySelectorAll('canvas')].map(c=>({w:c.width,h:c.height,hash:c.toDataURL().slice(0,120)})),pile:document.querySelector('.pile')?.outerHTML.slice(0,8000)}))
 await p.keyboard.press('r'); await p.waitForTimeout(80); const r80=await p.evaluate(()=>({canvas:[...document.querySelectorAll('canvas')].map(c=>({w:c.width,h:c.height,hash:c.toDataURL().slice(0,120)})),bodyClass:document.body.className,htmlClass:document.documentElement.className})); await p.waitForTimeout(900); const r980=await p.evaluate(()=>({canvas:[...document.querySelectorAll('canvas')].map(c=>({w:c.width,h:c.height,hash:c.toDataURL().slice(0,120)})),bodyClass:document.body.className,htmlClass:document.documentElement.className}))
 await p.locator('.pile').scrollIntoViewIfNeeded(); await p.waitForTimeout(900)
 const pile=await p.evaluate(()=>({html:document.querySelector('.pile')?.outerHTML.slice(0,12000),objects:[...document.querySelectorAll('.pile [class]')].map(e=>({tag:e.tagName,cls:e.className,text:e.textContent?.trim().slice(0,35),style:e.getAttribute('style'),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})).filter(x=>x.rect.w&&x.rect.h)}))
 await p.screenshot({path:'docs/phase6-qa/reference/home-pile.png'})
 console.log(JSON.stringify({before,r80,r980,pile},null,2))
}finally{await b.close()}

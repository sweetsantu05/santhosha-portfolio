import { chromium } from 'playwright'
const base='https://krishnagupta.web.app'
const b=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'})
try {
 const p=await b.newPage({viewport:{width:1440,height:900}})
 await p.goto(base,{waitUntil:'networkidle'})
 const before=await p.evaluate(()=>({footer:document.querySelector('footer')?.innerText,canvas:[...document.querySelectorAll('canvas')].map(c=>({aria:c.getAttribute('aria-label'),w:c.width,h:c.height,data:c.toDataURL().slice(0,140)})),pile:[...document.querySelectorAll('section,div')].filter(e=>/maybe.?ll use this someday/i.test(e.innerText||'')&&e.querySelectorAll('*').length<30).map(e=>({tag:e.tagName,cls:e.className,text:e.innerText.trim().slice(0,200),html:e.outerHTML.slice(0,1500)})),tidy:[...document.querySelectorAll('button')].filter(e=>/tidy up/i.test(e.innerText)).map(e=>e.parentElement?.parentElement?.outerHTML.slice(0,2500))}))
 await p.keyboard.press('r'); await p.waitForTimeout(250)
 const afterR=await p.evaluate(()=>({canvas:[...document.querySelectorAll('canvas')].map(c=>c.toDataURL().slice(0,140)),bodyClass:document.body.className,theme:document.documentElement.dataset.theme,scrollY,active:document.activeElement?.tagName}))
 const c=p.locator('canvas').first(),box=await c.boundingBox()
 if(box){await p.mouse.move(box.x+box.width*.2,box.y+box.height*.5); const beforeMove=await c.evaluate(e=>e.toDataURL().slice(0,140));await p.mouse.move(box.x+box.width*.8,box.y+box.height*.4,{steps:7});await p.waitForTimeout(400); const afterMove=await c.evaluate(e=>e.toDataURL().slice(0,140));console.log('fish',JSON.stringify({before:before.canvas,afterR,beforeMove,afterMove},null,2))}
 console.log('home',JSON.stringify(before,null,2))
 await p.goto(base+'/postcards.html',{waitUntil:'networkidle'})
 const postcard=await p.evaluate(()=>{const box=e=>{if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),font:c.font,line:c.lineHeight,color:c.color,bg:c.backgroundColor,transform:c.transform,transition:c.transition,margin:c.margin,padding:c.padding}};return{body:document.body.innerText.slice(0,1400),heading:[...document.querySelectorAll('h1,h2')].map(e=>({text:e.innerText,...box(e)}),),form:box(document.querySelector('#pc-form')),stampTray:box(document.querySelector('.stamp-sheet')),stamps:[...document.querySelectorAll('.sheet-stamp,.sheet-item,.stamp-sheet img')].map(e=>({cls:e.className,alt:e.alt,src:e.currentSrc,...box(e)})),selected:document.querySelector('#pc-form')?.outerHTML.slice(0,5000),post:box(document.querySelector('.pc-post')),labels:[...document.querySelectorAll('label')].map(e=>({text:e.innerText,html:e.outerHTML.slice(0,350)})),pile:[...document.querySelectorAll('[class]')].filter(e=>typeof e.className==='string'&&/pile/i.test(e.className)).slice(0,20).map(e=>({tag:e.tagName,cls:e.className,text:e.innerText?.slice(0,80),...box(e)})),footer:document.querySelector('footer')?.innerText}})
 await p.screenshot({path:'docs/phase6-qa/reference/postcards-viewport.png',fullPage:false})
 await p.screenshot({path:'docs/phase6-qa/reference/postcards-full.png',fullPage:true})
 console.log('postcard',JSON.stringify(postcard,null,2))
}finally{await b.close()}

import { chromium } from 'playwright'
const b = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
try {
  for (const route of ['/case-studies', '/case-ambitio-chat', '/case-ambitio-calls']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
    await p.goto('https://krishnagupta.web.app' + route, { waitUntil: 'networkidle' })
    await p.evaluate(async () => { for (let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*.75) { scrollTo(0,y); await new Promise(r=>setTimeout(r,120)) }; scrollTo(0,0); await new Promise(r=>setTimeout(r,600)) })
    const target = await p.evaluate(() => ({
      cards: [...document.querySelectorAll('.cs-item')].map(e => ({ html:e.outerHTML.slice(0,3000), rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})() })),
      images: [...document.querySelectorAll('main img')].map(e => ({src:e.currentSrc,alt:e.alt,cls:e.className, parent:e.parentElement?.className,grand:e.parentElement?.parentElement?.className,rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})),
      selectors:[...document.querySelectorAll('main [class]')].filter(e=>/chat|call|preview|visual|diagram|screen|step|flow|interactive|demo/i.test(e.className)).slice(0,100).map(e=>({tag:e.tagName,cls:e.className,text:e.innerText?.slice(0,55),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})(),html:e.children.length===0?e.outerHTML.slice(0,200):''})),
    }))
    const preview = await p.locator('.cs-screen, .shot, .fcall').first()
    const beforeHover = await preview.evaluate(e => ({ cls:e.className, transform:getComputedStyle(e).transform, animation:getComputedStyle(e).animationName, children:[...e.querySelectorAll('*')].slice(0,12).map(n=>({cls:n.className,text:n.textContent?.trim().slice(0,50),transform:getComputedStyle(n).transform,opacity:getComputedStyle(n).opacity,animation:getComputedStyle(n).animationName})) }))
    const bounds = await preview.boundingBox()
    if (bounds) { await p.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.5); await p.waitForTimeout(800) }
    const afterHover = await preview.evaluate(e => ({ cls:e.className, transform:getComputedStyle(e).transform, animation:getComputedStyle(e).animationName, children:[...e.querySelectorAll('*')].slice(0,12).map(n=>({cls:n.className,text:n.textContent?.trim().slice(0,50),transform:getComputedStyle(n).transform,opacity:getComputedStyle(n).opacity,animation:getComputedStyle(n).animationName})) }))
    console.log(route, JSON.stringify({target, beforeHover, afterHover},null,2))
    await p.close()
  }
} finally { await b.close() }

import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const out = 'docs/final-fidelity-qa/reference'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const result = { inspectedAt: new Date().toISOString(), resources: [], home: {}, footer: {}, reactions: {}, scroll: [] }
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  page.on('response', async response => {
    const url = response.url()
    if (/krishnagupta\.web\.app/.test(url)) result.resources.push({ url, status: response.status(), type: response.headers()['content-type'] ?? '', bytes: Number(response.headers()['content-length'] ?? 0) })
  })
  await page.goto('https://krishnagupta.web.app/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)
  result.home.initial = await page.evaluate(() => ({ title: document.title, viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio, zoom: visualViewport?.scale }, docWidth: document.documentElement.scrollWidth, frame: [...document.querySelectorAll('body > *')].map(e => ({ tag: e.tagName, cls: e.className, rect: (()=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})() })), imgs: [...document.images].map(i=>({src:i.currentSrc,alt:i.alt,natural:[i.naturalWidth,i.naturalHeight],rect:(()=>{const r=i.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})), canvases:[...document.querySelectorAll('canvas')].map(c=>({cls:c.className,aria:c.getAttribute('aria-label'),size:[c.width,c.height],rect:(()=>{const r=c.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})), headings:[...document.querySelectorAll('h1,h2,h3')].map(e=>({text:e.innerText.trim().slice(0,70),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})) }))
  await page.screenshot({ path: `${out}/homepage-top-dark.png` })
  const canvas = page.locator('canvas').first();
  for (let n = 0; n < 7; n++) {
    await canvas.click({ position: { x: 40 + n * 17, y: 40 }, force: true })
    await page.waitForTimeout(800)
    result.home.carousel = result.home.carousel || []
    result.home.carousel.push(await page.evaluate(() => ({meta:[...document.querySelectorAll('[class]')].filter(e=>typeof e.className==='string'&&/art.*(count|meta)|painting.*meta/i.test(e.className)).map(e=>({cls:e.className,text:e.innerText})),imgs:[...document.images].map(i=>({src:i.currentSrc,alt:i.alt,natural:[i.naturalWidth,i.naturalHeight]})),canvas:[...document.querySelectorAll('canvas')].map(c=>({size:[c.width,c.height],hash:c.toDataURL().slice(0,100)}))})))
  }
  for (let y = 0; y < await page.locator('body').evaluate(e=>e.scrollHeight); y += 500) {
    await page.evaluate(y => scrollTo(0,y), y); await page.waitForTimeout(150)
    result.scroll.push(await page.evaluate(() => ({y:scrollY, items:[...document.querySelectorAll('h1,h2,h3,section,article')].filter(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).slice(0,12).map(e=>({tag:e.tagName,text:e.innerText.trim().replace(/\s+/g,' ').slice(0,55),cls:typeof e.className==='string'?e.className:'',top:Math.round(e.getBoundingClientRect().top),opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform,animation:getComputedStyle(e).transition}))})))
  }
  result.footer = await page.evaluate(() => {
    const scene=[...document.querySelectorAll('section,footer,div')].filter(e=>/maybe.?ll use this someday/i.test(e.innerText||'')&&e.querySelectorAll('*').length<60).sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)[0]
    return { text:scene?.innerText, html:scene?.outerHTML.slice(0,22000), rect:(()=>{const r=scene?.getBoundingClientRect();return r&&{x:r.x,y:r.y,w:r.width,h:r.height}})(), imgs:[...document.images].map(i=>({src:i.currentSrc,alt:i.alt,natural:[i.naturalWidth,i.naturalHeight],rect:(()=>{const r=i.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})), buttons:[...document.querySelectorAll('button')].map(b=>({text:b.innerText.trim(),aria:b.getAttribute('aria-label'),cls:b.className,html:b.outerHTML.slice(0,800)})) }
  })
  await page.screenshot({ path: `${out}/footer-scene-dark.png`, fullPage: true })
  const toys = page.locator('[class*="toy"], [class*="object"], [draggable="true"], [data-id]')
  result.footer.candidates = await toys.evaluateAll(es=>es.map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',aria:e.getAttribute('aria-label'),text:e.innerText?.trim().slice(0,80),html:e.outerHTML.slice(0,600)})))
  await writeFile(`${out}/inspection.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify({ output: `${out}/inspection.json`, resourceCount: result.resources.length, imageResources: result.resources.filter(r=>/image|font|audio/.test(r.type)), home: result.home, footer: { text:result.footer.text, rect:result.footer.rect, candidates:result.footer.candidates?.length } }, null, 2))
} finally { await browser.close() }

import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const base = 'https://krishnagupta.web.app'
const output = fileURLToPath(new URL('../docs/phase6-qa/reference/', import.meta.url))
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const result = { inspectedAt: new Date().toISOString(), routes: {}, homeLinks: [], postcard: {}, keyboardR: {}, pile: {}, fish: {} }
try {
  const home = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await home.goto(base, { waitUntil: 'networkidle' })
  result.homeLinks = await home.locator('a').evaluateAll(links => links.map(a => ({ text: a.innerText.trim(), href: a.href, cls: a.className })).filter(x => x.text || /post|stamp/i.test(x.cls)))
  result.postcard.initial = await home.evaluate(() => [...document.querySelectorAll('a,button')].filter(e => /postcard/i.test(e.innerText + ' ' + e.getAttribute('aria-label'))).map(e => ({ tag:e.tagName,text:e.innerText.trim(),href:e.href||null,aria:e.getAttribute('aria-label'),html:e.outerHTML.slice(0,700) })))
  const postEntry = home.locator('a,button').filter({ hasText: /postcard/i }).first()
  if (await postEntry.count()) {
    await postEntry.click({ force: true })
    await home.waitForTimeout(600)
    result.postcard.afterEntryClick = await home.evaluate(() => ({ url:location.href,title:document.title,body:document.body.innerText.slice(0,5000),dialogs:[...document.querySelectorAll('[role=dialog],dialog')].map(e=>e.outerHTML.slice(0,2000)),forms:[...document.querySelectorAll('form')].map(e=>e.outerHTML.slice(0,4000)),buttons:[...document.querySelectorAll('button')].map(e=>({text:e.innerText.trim(),label:e.getAttribute('aria-label'),cls:e.className})).slice(0,50),inputs:[...document.querySelectorAll('input,textarea,select')].map(e=>({tag:e.tagName,type:e.type,name:e.name,placeholder:e.placeholder,aria:e.getAttribute('aria-label')})),imgs:[...document.querySelectorAll('img')].map(e=>({src:e.currentSrc,alt:e.alt})) }))
    await home.screenshot({ path: join(output, 'postcard-entry-click.png'), fullPage: true })
  }
  await home.goto(base, { waitUntil: 'networkidle' })
  await home.evaluate(async () => { for (let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*.75) { scrollTo(0,y); await new Promise(r=>setTimeout(r,100)) }; scrollTo(0,0); await new Promise(r=>setTimeout(r,400)) })
  result.keyboardR.before = await home.evaluate(() => ({url:location.href,active:document.activeElement?.tagName,body:document.body.innerText.slice(0,1000),classes:[...document.querySelectorAll('[class]')].map(e=>e.className).filter(x=>typeof x==='string'&&/r-key|random|mode|dark|light|reverse|rain/i.test(x)).slice(0,30)}))
  await home.keyboard.press('r')
  await home.waitForTimeout(800)
  result.keyboardR.after = await home.evaluate(() => ({url:location.href,body:document.body.innerText.slice(0,1000),classes:[...document.querySelectorAll('[class]')].map(e=>e.className).filter(x=>typeof x==='string'&&/r-key|random|mode|dark|light|reverse|rain/i.test(x)).slice(0,30),theme:document.documentElement.dataset.theme,scrollY}))
  const fish = home.locator('canvas').first()
  if (await fish.count()) {
    result.fish.initial = await fish.evaluate(e=>({tag:e.tagName,cls:e.className,width:e.width,height:e.height,rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})(),html:e.outerHTML.slice(0,300)}))
    const b = await fish.boundingBox()
    if (b) { await home.mouse.move(b.x+b.width*.35,b.y+b.height*.5); await home.mouse.move(b.x+b.width*.6,b.y+b.height*.5,{steps:8}); await home.waitForTimeout(350); result.fish.afterMove=await fish.evaluate(e=>({style:e.getAttribute('style'),class:e.className,hash:e.toDataURL().slice(0,80)})) }
  } else result.fish.canvases = await home.locator('canvas').count()
  const pileItems = home.locator('.pile-object, .pile-item, [data-pile-item], .object')
  result.pile.count = await pileItems.count()
  result.pile.before = await pileItems.evaluateAll(xs=>xs.map(e=>({cls:e.className,style:e.getAttribute('style'),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})))
  if (await pileItems.count()) {
    const b=await pileItems.first().boundingBox()
    if(b){ await home.mouse.move(b.x+b.width/2,b.y+b.height/2); await home.mouse.down(); await home.mouse.move(b.x+b.width/2+100,b.y+b.height/2+20,{steps:5}); await home.mouse.up(); await home.waitForTimeout(1000); result.pile.afterRelease=await pileItems.evaluateAll(xs=>xs.map(e=>({cls:e.className,style:e.getAttribute('style'),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()}))) }
  }
  result.pile.controls = await home.locator('button').evaluateAll(xs=>xs.map(e=>({text:e.innerText.trim(),label:e.getAttribute('aria-label'),cls:e.className})).filter(x=>/tidy|pile/i.test(x.text+' '+x.label+' '+x.cls)))
  await home.screenshot({ path: join(output, 'home-light.png'), fullPage: true })
  await home.close()

  const routes = ['/about','/work','/case-studies','/case-ambitio-chat','/case-ambitio-calls','/human']
  for (const route of routes) {
    for (const theme of ['light','dark']) {
      const page=await browser.newPage({viewport:{width:1440,height:900}})
      await page.goto(base+route,{waitUntil:'networkidle'})
      const initial=await page.evaluate(()=>({title:document.title,bg:getComputedStyle(document.body).backgroundColor,attrs:[...document.documentElement.attributes].map(a=>[a.name,a.value])}))
      if((initial.bg==='rgb(10, 10, 10)')!==(theme==='dark')) await page.locator('.theme-btn').click()
      await page.waitForTimeout(350)
      const details=await page.evaluate(()=>({title:document.title,bg:getComputedStyle(document.body).backgroundColor,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,headings:[...document.querySelectorAll('h1,h2,h3')].slice(0,15).map(e=>({text:e.innerText.trim().slice(0,90),font:getComputedStyle(e).font})),links:[...document.querySelectorAll('main a')].map(a=>({text:a.innerText.trim().slice(0,80),href:a.href})),buttons:[...document.querySelectorAll('button')].map(b=>({text:b.innerText.trim().slice(0,70),label:b.getAttribute('aria-label'),cls:b.className})).filter(b=>b.text||b.label),forms:[...document.querySelectorAll('form')].map(f=>f.outerHTML.slice(0,1000)),images:[...document.querySelectorAll('main img,main canvas')].slice(0,25).map(e=>({tag:e.tagName,src:e.currentSrc||'',alt:e.alt||'',cls:typeof e.className==='string'?e.className:''}))}))
      result.routes[`${route}:${theme}`]={initial,details}
      await page.screenshot({path:join(output,`${route.slice(1)}-${theme}.png`),fullPage:true})
      await page.close()
    }
  }
  const postcardPage=await browser.newPage({viewport:{width:1440,height:900}})
  await postcardPage.goto(base+'/postcards.html',{waitUntil:'networkidle'})
  for(const theme of ['light','dark']){
    const background=await postcardPage.evaluate(()=>getComputedStyle(document.body).backgroundColor)
    if((background==='rgb(10, 10, 10)')!==(theme==='dark')) await postcardPage.locator('.theme-btn').click()
    await postcardPage.waitForTimeout(300)
    const details=await postcardPage.evaluate(()=>{const card=document.querySelector('.pc')?.getBoundingClientRect();return{title:document.title,bg:getComputedStyle(document.body).backgroundColor,card:card?{x:Math.round(card.x),y:Math.round(card.y),width:Math.round(card.width),height:Math.round(card.height)}:null,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}})
    result.postcard[theme]=details
    await postcardPage.screenshot({path:join(output,`postcards-${theme}-1440x900.png`),fullPage:true})
    await postcardPage.setViewportSize({width:390,height:844})
    await postcardPage.waitForTimeout(200)
    await postcardPage.screenshot({path:join(output,`postcards-${theme}-390x844.png`),fullPage:true})
    await postcardPage.setViewportSize({width:1440,height:900})
  }
  await postcardPage.close()
  await writeFile(join(output,'measurements.json'),JSON.stringify(result,null,2))
  console.log(JSON.stringify({homeLinks:result.homeLinks,postcard:result.postcard,keyboardR:result.keyboardR,fish:result.fish,pile:result.pile,routes:Object.fromEntries(Object.entries(result.routes).map(([k,v])=>[k,{title:v.details.title,bg:v.details.bg,scrollHeight:v.details.scrollHeight,headings:v.details.headings,links:v.details.links.filter(l=>/case-|post|stamp/i.test(l.href+l.text))}]))},null,2))
} finally { await browser.close() }

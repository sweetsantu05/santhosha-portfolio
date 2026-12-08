import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const output = new URL('../docs/phase7-1b-qa/reference/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const results = { captures: [], samples: [], transitions: [] }
try {
  for (const [name, viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]) {
    const context = await browser.newContext({ viewport, reducedMotion:'no-preference' })
    const page = await context.newPage()
    page.on('console', message => { if(message.type()==='error') results.consoleErrors ??= [], results.consoleErrors.push(message.text()) })
    const started=Date.now()
    await page.goto('https://krishnagupta.web.app/',{waitUntil:'commit'})
    for(const ms of [0,100,250,450,600,650,700,750,800,850,900,1000,1100,1250,1500]) {
      const remaining=ms-(Date.now()-started); if(remaining>0) await page.waitForTimeout(remaining)
      const sample = await page.evaluate(() => {
        const isVisible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.03}
        const rect=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),opacity:s.opacity,transform:s.transform,radius:s.borderRadius,bg:s.backgroundColor,border:s.borderColor}}
        const candidates=[...document.querySelectorAll('img[src*="me.webp"],.me,.me-art,.profile')].filter(isVisible)
        const page=document.querySelector('.page'),root=document.documentElement
        return {time:performance.now(),title:document.title,scrollY,viewport:{w:innerWidth,h:innerHeight,dpr:devicePixelRatio},body:{bg:getComputedStyle(document.body).backgroundColor,overflow:getComputedStyle(document.body).overflow},theme:root.dataset.theme,classes:{root:root.className,page:page?.className,intro:document.querySelector('.intro')?.className},portrait:candidates.map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',id:e.id,visible:isVisible(e),...rect(e)})),navVisible:[...document.querySelectorAll('nav a')].some(e=>!!(e.offsetWidth||e.offsetHeight)),heroVisible:!!document.querySelector('canvas')?.getBoundingClientRect().width}
      })
      results.samples.push({scenario:name,elapsedMs:Date.now()-started,...sample})
      const path=fileURLToPath(new URL(`${name}-cold-${String(ms).padStart(4,'0')}ms.png`,output))
      await page.screenshot({path,animations:'allow'}); results.captures.push(path)
    }
    results.controls=await page.evaluate(()=>({storage:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])),buttons:[...document.querySelectorAll('button')].map(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),title:e.title,cls:e.className,visible:!!(e.offsetWidth||e.offsetHeight)})),navigation:[...document.querySelectorAll('nav a')].map(e=>({text:e.innerText,href:e.href,visible:!!(e.offsetWidth||e.offsetHeight)}))}))
    const nav=page.locator('a[href*="about.html"]:visible').first()
    if(await nav.count()) { await nav.click(); await page.waitForTimeout(500); const before=await page.title(); await page.goBack(); await page.waitForTimeout(300); results.transitions.push({scenario:name,action:'navigate about then back',title:await page.title(),prior:before}) }
    const warmStarted=Date.now(); await page.reload({waitUntil:'commit'}); await page.waitForTimeout(100); await page.screenshot({path:fileURLToPath(new URL(`${name}-warm-0100ms.png`,output))}); await page.waitForTimeout(650); await page.screenshot({path:fileURLToPath(new URL(`${name}-warm-0750ms.png`,output))}); results.transitions.push({scenario:name,action:'warm reload',title:await page.title(),elapsedMs:Date.now()-warmStarted,classes:await page.locator('html').getAttribute('class'),storage:await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))})
    await page.locator('button[aria-label*="switch between light and dark"]').click().catch(()=>{})
    const darkState=await page.evaluate(()=>({theme:document.documentElement.dataset.theme,storage:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))}))
    results.transitions.push({scenario:name,action:'theme toggle',...darkState})
    await context.close()
  }
  await writeFile(new URL('sequence-observations.json',output),JSON.stringify(results,null,2))
  console.log(JSON.stringify({result:'captured',scenarios:['desktop','mobile'],frameCount:results.captures.length,transitions:results.transitions,consoleErrors:results.consoleErrors??[]},null,2))
} finally { await browser.close() }

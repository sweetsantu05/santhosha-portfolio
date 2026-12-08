import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const out = fileURLToPath(new URL('../docs/phase5-qa/reference/', import.meta.url))
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const report = []
try {
  for (const viewport of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport })
      await page.goto('https://krishnagupta.web.app/human', { waitUntil: 'networkidle' })
      const initial = await page.evaluate(() => ({ title: document.title, bg: getComputedStyle(document.body).backgroundColor, attrs: [...document.documentElement.attributes].map(a => [a.name, a.value]), buttons: [...document.querySelectorAll('button')].map(b => ({ text: b.innerText.trim(), cls: b.className, label: b.getAttribute('aria-label') })) }))
      if ((initial.bg === 'rgb(10, 10, 10)') !== (theme === 'dark')) await page.locator('.theme-btn').click()
      await page.waitForTimeout(500)
      await page.evaluate(async () => { for (let y=0; y<document.documentElement.scrollHeight; y+=innerHeight*.7) { scrollTo(0,y); await new Promise(r=>setTimeout(r,100)) } scrollTo(0,0); await new Promise(r=>setTimeout(r,500)) })
      const details = await page.evaluate(() => {
        const box = e => { if (!e) return null; const r=e.getBoundingClientRect(),c=getComputedStyle(e); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),font:c.font,color:c.color,bg:c.backgroundColor,margin:c.margin,padding:c.padding} }
        return { title:document.title, bg:getComputedStyle(document.body).backgroundColor, scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight, headings:[...document.querySelectorAll('h1,h2,h3')].map(e=>({text:e.innerText,...box(e)})), nodes:[...document.querySelectorAll('main article,main section,main p,main img,main audio,main button,main a,main blockquote,main [class*=player],main [class*=gallery]')].map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:e.innerText?.trim().slice(0,150),src:e.currentSrc||'',alt:e.alt||'',...box(e)})), buttons:[...document.querySelectorAll('button')].map(b=>({text:b.innerText.trim(),cls:b.className,label:b.getAttribute('aria-label')})), links:[...document.querySelectorAll('main a')].map(a=>({text:a.innerText.trim(),href:a.href})), media:[...document.querySelectorAll('audio,video,source')].map(m=>({tag:m.tagName,src:m.currentSrc||m.src||m.getAttribute('src')})) }
      })
      await page.screenshot({path:join(out,`${viewport.name}-${theme}.png`),fullPage:true})
      report.push({viewport:viewport.name,theme,initial,details})
      await page.close()
    }
  }
  await writeFile(join(out,'measurements.json'),JSON.stringify(report,null,2))
  console.log(JSON.stringify(report.map(x=>({viewport:x.viewport,theme:x.theme, title:x.details.title, bg:x.details.bg, scrollWidth:x.details.scrollWidth,scrollHeight:x.details.scrollHeight,headings:x.details.headings,nodes:x.details.nodes.filter(n=>n.tag==='IMG'||n.tag==='AUDIO'||n.tag==='BUTTON'||n.tag==='BLOCKQUOTE'||/human|player|art|essay|quote/i.test(n.cls))})),null,2))
} finally { await browser.close() }

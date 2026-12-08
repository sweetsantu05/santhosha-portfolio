import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const base = 'https://krishnagupta.web.app'
const routes = ['/case-studies', '/case-ambitio-chat', '/case-ambitio-calls']
const out = fileURLToPath(new URL('../docs/phase4-qa/reference/', import.meta.url))
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const report = []
await mkdir(out, { recursive: true })
try {
  for (const route of routes) {
    for (const size of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
      for (const theme of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: { width: size.width, height: size.height } })
        await page.goto(base + route, { waitUntil: 'networkidle' })
        const before = await page.evaluate(() => ({ htmlClass: document.documentElement.className, bodyClass: document.body.className, htmlAttrs: [...document.documentElement.attributes].map(a => [a.name, a.value]), bodyAttrs: [...document.body.attributes].map(a => [a.name, a.value]), storage: Object.keys(localStorage), buttons: [...document.querySelectorAll('button')].map(b => ({ cls: b.className, label: b.getAttribute('aria-label'), title: b.title, text: b.innerText.trim() })).slice(0, 12), bg: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.body).color }))
        if ((before.bg === 'rgb(10, 10, 10)') !== (theme === 'dark')) await page.locator('.theme-btn').click()
        await page.waitForTimeout(650)
        const afterThemeClick = await page.evaluate(() => ({ htmlClass: document.documentElement.className, bodyClass: document.body.className, htmlAttrs: [...document.documentElement.attributes].map(a => [a.name, a.value]), bodyAttrs: [...document.body.attributes].map(a => [a.name, a.value]), bg: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.body).color, heading: getComputedStyle(document.querySelector('h1')).color }))
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y=0; y<h; y+=innerHeight*.7) { scrollTo(0,y); await new Promise(r=>setTimeout(r,120)) } scrollTo(0,0); await new Promise(r=>setTimeout(r,700)) })
        const details = await page.evaluate(() => {
          const box = e => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), font: c.font, color: c.color, bg: c.backgroundColor, margin: c.margin, padding: c.padding } }
          const main = document.querySelector('main') || document.querySelector('#main-content') || document.body
          return { title: document.title, theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, bodyInk: getComputedStyle(document.body).color, h1Ink: getComputedStyle(document.querySelector('h1')).color, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, header: box(document.querySelector('header')), main: box(main), headings: [...document.querySelectorAll('h1,h2,h3')].slice(0, 12).map(e => ({ text: e.innerText.trim(), ...box(e) })), sections: [...document.querySelectorAll('main section, main article, main [class*=project]')].slice(0, 16).map(e => ({ cls: typeof e.className === 'string' ? e.className : e.tagName, text: e.innerText.trim().slice(0, 100), ...box(e) })), visualGroups: [...document.querySelectorAll('[class*=preview],[class*=visual],[class*=diagram],[class*=demo],[class*=mock]')].slice(0, 30).map(e=>({cls:typeof e.className==='string'?e.className:'',text:e.innerText?.trim().slice(0,80),...box(e)})), visuals: [...document.querySelectorAll('svg,canvas,img')].slice(0, 20).map(e => ({ tag: e.tagName, cls: e.getAttribute('class'), alt: e.getAttribute('alt'), ...box(e) })), actions: [...document.querySelectorAll('button,a')].map(e => ({ tag: e.tagName, text: e.innerText.trim().slice(0, 70), cls: typeof e.className === 'string' ? e.className : '', label: e.getAttribute('aria-label') })).filter(e => e.text || e.label).slice(0, 40) }
        })
        await page.screenshot({ path: join(out, `${route.slice(1)}-${size.name}-${theme}.png`), fullPage: true })
        const diagram = page.locator('.cs-item, [class*=case-visual], [class*=preview], [class*=visual], [class*=diagram], [class*=demo]').filter({ visible: true }).last()
        let interaction = null
        if (await diagram.count()) {
          const node = await diagram.elementHandle()
          const beforeHover = await node.evaluate(e => ({ transform: getComputedStyle(e).transform, attr: e.getAttribute('style') }))
          const r = await node.boundingBox()
          if (r) { await page.mouse.move(r.x + r.width * .5, r.y + r.height * .5); await page.waitForTimeout(700) }
          const afterHover = await node.evaluate(e => ({ transform: getComputedStyle(e).transform, attr: e.getAttribute('style') }))
          interaction = { beforeHover, afterHover }
        }
        report.push({ route, viewport: size.name, requestedTheme: theme, before, afterThemeClick, details, interaction })
        await page.close()
      }
    }
  }
  await writeFile(join(out, 'measurements.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify({ result: 'captured', entries: report.length, path: out, routes }, null, 2))
} finally { await browser.close() }

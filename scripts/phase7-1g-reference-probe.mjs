import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const output = 'docs/phase7-1g-qa/reference'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, recordVideo: { dir: output, size: { width: 1440, height: 900 } } })
const result = { inspectedAt: new Date().toISOString(), routes: {}, interactions: [] }
try {
  for (const route of ['/', '/about', '/work', '/case-studies', '/case-studies/real-time-messaging', '/human', '/postcards']) {
    await page.goto(`https://krishnagupta.web.app${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {})
    await page.waitForTimeout(500)
    const path = await page.evaluate(() => location.pathname)
    const routeData = await page.evaluate(() => ({ title: document.title, url: location.href, toys: [...document.querySelectorAll('[data-pile-item]')].map(el => ({ id: el.getAttribute('data-pile-item'), label: el.getAttribute('aria-label'), html: el.innerHTML.slice(0, 300) })), name: [...document.querySelectorAll('h1')].map(el => ({ text: el.innerText, rect: (() => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height} })() })), noteButtons: [...document.querySelectorAll('button')].filter(el => /music|note|play|song/i.test(`${el.getAttribute('aria-label')} ${el.title} ${el.innerText}`)).map(el => ({ label: el.getAttribute('aria-label'), title: el.title, text: el.innerText, cls: el.className })), audio: [...document.querySelectorAll('audio')].map(el => ({ src: el.currentSrc || el.src, paused: el.paused, duration: el.duration })) }))
    result.routes[route] = { resolvedPath: path, ...routeData }
    if (route === '/') await page.screenshot({ path: `${output}/home-top.png` })
    if (route === '/case-studies/real-time-messaging') await page.screenshot({ path: `${output}/individual-case.png` })
  }
  await page.goto('https://krishnagupta.web.app/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(2000)
  await page.evaluate(() => {
    window.__phase71gMutations = []
    new MutationObserver(records => {
      const mapped = records.map(r => ({ type: r.type, added: [...r.addedNodes].filter(n => n instanceof Element).map(n => `${n.tagName}.${n.className}`), target: r.target instanceof Element ? `${r.target.tagName}.${r.target.className}` : r.target.nodeName }))
      window.__phase71gMutations.push(...mapped)
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'src', 'hidden'] })
    window.__phase71gAudio = []
    document.addEventListener('play', e => window.__phase71gAudio.push({ kind: 'play', src: e.target.currentSrc || e.target.src }), true)
    document.addEventListener('playing', e => window.__phase71gAudio.push({ kind: 'playing', src: e.target.currentSrc || e.target.src }), true)
  })
  result.interactions.push({ stage: 'before', ...(await page.evaluate(() => ({ stage: document.querySelector('.pile-stage')?.getBoundingClientRect().toJSON(), toys:[...document.querySelectorAll('[data-pile-item]')].map(e=>e.dataset.pileItem), audio:[...document.querySelectorAll('audio')].map(a=>a.src) }))) })
  for (const id of ['magnifier','camera','flute','cassette','duck','watch','hourglass','nokia','book','feather','chai','tripod','nautilus']) {
    const toy = page.locator(`[data-pile-item="${id}"]`).first()
    if (!await toy.count()) continue
    await toy.scrollIntoViewIfNeeded()
    await toy.click({ timeout: 4000 }).catch(() => {})
    await page.waitForTimeout(700)
    const state = await page.evaluate(() => ({ texts: [...document.querySelectorAll('[role=status], [aria-live]')].map(el=>el.innerText).filter(Boolean), added:window.__phase71gMutations?.flatMap(r=>r.added).filter(Boolean).slice(-20), audio:window.__phase71gAudio, screenshotName: location.pathname }))
    result.interactions.push({ id, ...state })
    if (['magnifier','camera','flute','cassette'].includes(id)) await page.screenshot({ path: `${output}/toy-${id}-click.png` })
  }
  const name = page.locator('h1').first()
  await name.scrollIntoViewIfNeeded().catch(()=>{})
  await page.waitForTimeout(500)
  const noteButton = page.locator('button').filter({ has: page.locator('svg') }).filter({ hasText: '' }).first()
  const musicCandidates = page.locator('button[aria-label*="music" i],button[aria-label*="song" i],button[title*="music" i],button[title*="song" i]')
  result.nameControls = await musicCandidates.evaluateAll(nodes=>nodes.map(el=>({label:el.getAttribute('aria-label'),title:el.title,cls:el.className,rect:el.getBoundingClientRect().toJSON()})))
  if (await musicCandidates.count()) { await musicCandidates.first().click(); await page.waitForTimeout(1800); result.nameClick = await page.evaluate(()=>({name:document.querySelector('h1')?.innerText, audio:window.__phase71gAudio, mutations:window.__phase71gMutations?.slice(-40)})); await page.screenshot({path:`${output}/name-music-click.png`}) }
  await page.screenshot({ path: `${output}/footer-after-interactions.png` })
  await writeFile(`${output}/interaction-probe.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify({routes:Object.keys(result.routes), toyCounts:Object.fromEntries(Object.entries(result.routes).map(([r,d])=>[r,d.toys?.length])), interactions:result.interactions.map(({id, texts, audio})=>({id, texts:texts?.slice(-5), audio:audio?.slice(-3)})), nameControls:result.nameControls, nameClick:result.nameClick},null,2))
} finally { await page.close(); await browser.close() }

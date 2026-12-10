import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const out = 'docs/phase7-1f-qa'
await mkdir(`${out}/reference`, { recursive: true })
await mkdir(`${out}/local`, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const result = { viewport: { width: 1440, height: 900 }, zoom: 1, dpr: 1, routes: {} }
const measure = async (page, path, source) => {
  await page.goto(`${source}${path}`, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForTimeout(1200)
  if (path === '/') await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {})
  const info = await page.evaluate(() => {
    const box = el => { if (!el) return null; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { width: Math.round(r.width), height: Math.round(r.height), fontSize: s.fontSize, lineHeight: s.lineHeight, padding: s.padding } }
    const sections = [...document.querySelectorAll('main section')].slice(0, 8).map(el => ({ heading: el.querySelector('h1,h2,h3')?.textContent?.trim().slice(0, 50) ?? '', ...box(el) }))
    const testimonial = [...document.querySelectorAll('section')].find(el => /what people say/i.test(el.textContent ?? ''))
    const parts = testimonial ? [...testimonial.querySelectorAll('h2,blockquote,.testimonial-slide,.testimonial-carousel-heading,.testimonial-pagination,.testimonial-byline,.testimonial-count,.testimonial-preview-note')].map(el => ({ name: el.className?.baseVal ?? el.className ?? el.tagName, ...box(el) })) : []
    return { title: document.title, viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio }, header: box(document.querySelector('header')), main: box(document.querySelector('main')), content: box(document.querySelector('main')?.firstElementChild), titleElement: box(document.querySelector('h1')), testimonial: box(testimonial), testimonialParts: parts, sections }
  })
  if (source.includes('krishnagupta')) await page.screenshot({ path: `${out}/reference/${path === '/' ? 'home' : path.slice(1)}.png` })
  else await page.screenshot({ path: `${out}/local/${path === '/' ? 'home' : path.slice(1)}.png` })
  const carousel = page.locator('section').filter({ hasText: 'what people say' }).first()
  if (await carousel.count()) {
    await carousel.scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    const root = source.includes('krishnagupta') ? 'reference' : 'local'
    await page.screenshot({ path: `${out}/${root}/${path === '/' ? 'home' : path.slice(1)}-testimonials.png` })
  }
  return info
}
try {
  const page = await browser.newPage({ viewport: result.viewport, deviceScaleFactor: 1 })
  await page.addInitScript(() => localStorage.setItem('santhosha-theme', 'light'))
  for (const path of ['/', '/about', '/work', '/case-studies', '/human', '/postcards']) {
    result.routes[path] = { reference: await measure(page, path, 'https://krishnagupta.web.app'), local: await measure(page, path, 'http://127.0.0.1:5173') }
  }
  await writeFile(`${out}/dimension-comparison.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
  await page.close()
} finally { await browser.close() }

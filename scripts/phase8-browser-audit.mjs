import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = 'docs/phase8'
const localBase = 'http://127.0.0.1:4173'
const referenceBase = 'https://krishnagupta.web.app'
const routes = [
  { name: 'home', referencePath: '/', localPath: '/' },
  { name: 'about', referencePath: '/about', localPath: '/about' },
  { name: 'work', referencePath: '/work', localPath: '/work' },
  { name: 'case-studies', referencePath: '/case-studies', localPath: '/case-studies' },
  { name: 'reference-messaging-study', referencePath: '/case-studies/real-time-messaging', localPath: null },
  { name: 'ai-case-study', referencePath: null, localPath: '/case-studies/ai-developer-platform' },
  { name: 'incident-case-study', referencePath: null, localPath: '/case-studies/incident-management' },
  { name: 'human', referencePath: '/human', localPath: '/human' },
  { name: 'postcards', referencePath: '/postcards', localPath: '/postcards' },
]
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const result = { capturedAt: new Date().toISOString(), viewport: { width: 1440, height: 900, dpr: 1 }, reference: [], local: [], errors: [] }

await Promise.all([
  mkdir(`${base}/visual-qa/reference`, { recursive: true }),
  mkdir(`${base}/visual-qa/local-after/routes`, { recursive: true }),
  mkdir(`${base}/performance`, { recursive: true }),
])

try {
  const referencePage = await browser.newPage({ viewport: result.viewport, deviceScaleFactor: 1 })
  await referencePage.addInitScript(() => {
    window.__phase8Cls = 0
    window.__phase8Lcp = null
    try {
      new PerformanceObserver(entries => entries.getEntries().forEach(entry => { if (!entry.hadRecentInput) window.__phase8Cls += entry.value })).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver(entries => entries.getEntries().forEach(entry => { window.__phase8Lcp = entry.startTime })).observe({ type: 'largest-contentful-paint', buffered: true })
    } catch { /* Unsupported performance observer types stay unavailable. */ }
  })
  referencePage.on('pageerror', error => result.errors.push({ side: 'reference', message: error.message }))
  for (const { name, referencePath: path } of routes.filter(route => route.referencePath)) {
    const entry = { name, path }
    try {
      const response = await referencePage.goto(`${referenceBase}${path}`, { waitUntil: 'domcontentloaded', timeout: 18000 })
      await referencePage.waitForTimeout(name === 'home' ? 5000 : 1200)
      entry.httpStatus = response?.status() ?? null
      entry.title = await referencePage.title()
      entry.headings = await referencePage.locator('h1,h2').allTextContents()
      entry.documentWidth = await referencePage.evaluate(() => document.documentElement.scrollWidth)
      entry.viewportWidth = result.viewport.width
      entry.pathAfterNavigation = new URL(referencePage.url()).pathname
      await referencePage.screenshot({ path: `${base}/visual-qa/reference/${name}-1440x900.png` })
      result.reference.push(entry)
    } catch (error) {
      entry.error = String(error)
      result.reference.push(entry)
    }
  }
  await referencePage.close()

  const context = await browser.newContext({ viewport: result.viewport, deviceScaleFactor: 1 })
  await context.addInitScript(() => {
    window.__phase8Cls = 0
    window.__phase8Lcp = null
    try {
      new PerformanceObserver(entries => entries.getEntries().forEach(entry => { if (!entry.hadRecentInput) window.__phase8Cls += entry.value })).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver(entries => entries.getEntries().forEach(entry => { window.__phase8Lcp = entry.startTime })).observe({ type: 'largest-contentful-paint', buffered: true })
    } catch { /* Unsupported performance observer types stay unavailable. */ }
  })
  const page = await context.newPage()
  page.on('pageerror', error => result.errors.push({ side: 'local', message: error.message }))
  await page.goto(localBase, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3600)
  const firstVisit = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource').filter(entry => /\.js(?:\?|$)/.test(entry.name))
    const paint = performance.getEntriesByType('paint')
    const lcp = window.__phase8Lcp ?? null
    return {
      title: document.title,
      width: innerWidth,
      height: innerHeight,
      documentWidth: document.documentElement.scrollWidth,
      jsResources: resources.map(entry => ({ url: entry.name, transferBytes: entry.transferSize || 0, decodedBytes: entry.decodedBodySize || 0 })),
      fcpMs: paint.find(entry => entry.name === 'first-contentful-paint')?.startTime ?? null,
      lcpMs: lcp,
      cls: window.__phase8Cls ?? 0,
      mainHeadings: [...document.querySelectorAll('h1,h2')].slice(0, 8).map(element => element.textContent?.trim()),
    }
  })
  result.localInitial = firstVisit
  await page.screenshot({ path: `${base}/visual-qa/local-after/home-1440x900.png` })
  result.local.push({ name: 'home', path: '/', title: firstVisit.title, documentWidth: firstVisit.documentWidth, viewportWidth: firstVisit.width, headings: firstVisit.mainHeadings })

  for (const { name, localPath: path } of routes.filter(route => route.localPath && route.localPath !== '/')) {
    const entry = { name, path }
    try {
      const response = await page.goto(`${localBase}${path}`, { waitUntil: 'networkidle' })
      await page.locator('h1').first().waitFor({ state: 'visible', timeout: 6000 })
      entry.httpStatus = response?.status() ?? null
      entry.title = await page.title()
      entry.headings = (await page.locator('h1,h2').allTextContents()).map(value => value.trim()).slice(0, 12)
      entry.documentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      entry.viewportWidth = result.viewport.width
      entry.initialRouteJs = await page.evaluate(() => performance.getEntriesByType('resource').filter(e => /\.js(?:\?|$)/.test(e.name)).map(e => ({ file: e.name.split('/').at(-1), transferBytes: e.transferSize || 0 })))
      await page.screenshot({ path: `${base}/visual-qa/local-after/routes/${name}-1440x900.png` })
      result.local.push(entry)
    } catch (error) {
      entry.error = String(error)
      result.local.push(entry)
    }
  }

  await page.goto(localBase, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3400)
  const sceneInitial = await page.locator('.pile-stage .pile-object').count()
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForSelector('.pile-stage .pile-object', { timeout: 12000 })
  await page.waitForTimeout(1800)
  const sceneLoaded = await page.locator('.pile-stage .pile-object').count()
  const tidy = page.getByRole('button', { name: /tidy up/i })
  const tidyAvailable = await tidy.count()
  if (tidyAvailable) await tidy.click()
  result.localPlayground = { initialObjectsBeforeFooterApproach: sceneInitial, objectsAfterFooterApproach: sceneLoaded, tidyButtonFound: Boolean(tidyAvailable) }
  await page.screenshot({ path: `${base}/visual-qa/local-after/home-footer-1440x900.png` })

  const responsive = []
  for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(size)
    await page.goto(`${localBase}/about`, { waitUntil: 'networkidle' })
    responsive.push({ ...size, documentWidth: await page.evaluate(() => document.documentElement.scrollWidth), horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) })
  }
  result.localResponsive = responsive
  await context.close()

  await writeFile(`${base}/phase8-browser-results.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify({ reference: result.reference.map(({ name, httpStatus, pathAfterNavigation, error }) => ({ name, httpStatus, pathAfterNavigation, error })), local: result.local.map(({ name, httpStatus, error }) => ({ name, httpStatus, error })), initial: { fcpMs: firstVisit.fcpMs, lcpMs: firstVisit.lcpMs, cls: firstVisit.cls, js: firstVisit.jsResources }, playground: result.localPlayground, responsive, errors: result.errors }, null, 2))
} finally {
  await browser.close()
}

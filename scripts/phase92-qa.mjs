import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'

const root = process.cwd()
const out = resolve(root, 'docs/phase9.2')
const originalResume = 'C:/Users/santosh/Downloads/Santhosha_Resume (2).pdf'
const copiedResume = resolve(root, 'public/resume/Santhosha_Mohananda_Resume.pdf')
const expectedResumeHash = createHash('sha256').update(await readFile(originalResume)).digest('hex')
const serverPath = resolve(root, 'node_modules/vite/bin/vite.js')
const report = { browser: 'Chromium', previewUrl: 'http://127.0.0.1:5212', testedWidths: [320, 375, 390, 402, 430, 768, 1024, 1440, 1920], themes: ['light', 'dark'], routes: [], carousel: {}, resume: {}, errors: [], result: 'FAIL' }

async function startServer(mode, port) {
  const args = [serverPath, mode, '--host', '127.0.0.1', '--port', String(port), '--strictPort']
  const child = spawn(process.execPath, args, { cwd: root, stdio: 'ignore', windowsHide: true })
  const url = `http://127.0.0.1:${port}`
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw new Error(`${mode} server exited before becoming ready (${child.exitCode})`)
    try { if ((await fetch(url)).ok) return { child, url } } catch {}
    await delay(250)
  }
  child.kill()
  throw new Error(`${mode} server did not become ready at ${url}`)
}

async function navigateRoute(page, base, route, selector) {
  const destination = new URL(route, base)
  if (new URL(page.url()).pathname !== destination.pathname) {
    await page.evaluate(path => {
      history.pushState({}, '', path)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }, destination.pathname)
  }
  await page.locator(selector).waitFor({ state: 'visible', timeout: 10000 })
}

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
let preview, dev
try {
  await mkdir(out, { recursive: true })
  await mkdir(resolve(out, 'after'), { recursive: true })
  preview = await startServer('preview', 5212)
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()) })

  const routes = ['/', '/about', '/work', '/case-studies', '/case-studies/ai-developer-platform', '/case-studies/incident-management', '/human', '/postcards', '/postcard']
  const routeSelectors = { '/': '.home-page', '/about': '.about-page', '/work': '.work-page', '/case-studies': '.case-list-page', '/case-studies/ai-developer-platform': '.case-study-page', '/case-studies/incident-management': '.case-study-page', '/human': '.human-page', '/postcards': '.postcard-page', '/postcard': '.postcard-page' }
  await page.goto(preview.url, { waitUntil: 'domcontentloaded' })
  await page.locator('.home-page').waitFor({ state: 'visible', timeout: 15000 })
  for (const width of report.testedWidths) for (const theme of report.themes) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 })
    for (const route of routes) {
      await navigateRoute(page, preview.url, route, routeSelectors[route])
      await page.locator(routeSelectors[route]).waitFor({ state: 'visible', timeout: 15000 })
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      })
      if (width <= 520) await page.waitForFunction(() => {
        const aboutLink = document.querySelector('.nav-link[href="/about"]')
        return !aboutLink || getComputedStyle(aboutLink).display === 'none'
      }, null, { timeout: 3000 })
      await page.evaluate(value => document.documentElement.setAttribute('data-theme', value), theme)
      const layout = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, theme: document.documentElement.dataset.theme }))
      const overflowing = layout.document > layout.viewport ? await page.evaluate(() => [...document.querySelectorAll('body *')].map(element => ({ tag: element.tagName, className: typeof element.className === 'string' ? element.className : '', text: element.textContent?.trim().slice(0, 50), left: Math.round(element.getBoundingClientRect().left), right: Math.round(element.getBoundingClientRect().right), width: Math.round(element.getBoundingClientRect().width) })).filter(element => element.right > innerWidth + 1 || element.left < -1).sort((a,b) => b.right - a.right).slice(0, 10)) : []
      assert.ok(layout.document <= layout.viewport, `horizontal overflow at ${width}px ${theme} ${route}: ${layout.document}px ${JSON.stringify(overflowing)}`)
      assert.equal(layout.theme, theme)
      if (route === '/') {
        assert.equal(await page.locator('.testimonial-carousel').count(), 0, 'unverified sample testimonials must stay hidden in production')
      }
      if (route === '/about') {
        const text = await page.locator('body').innerText()
        assert.match(text, /Master of Computer Applications \(MCA\)/)
        assert.match(text, /completed · 2025/i)
        assert.doesNotMatch(text, /December 2024|2024 grad/i)
      }
      if (route === '/work') {
        assert.match(await page.locator('.wise-company-meta').innerText(), /Nov 2025\s*[-–—]\s*Dec 2026/)
      }
      if (width === 1440 && theme === 'light') report.routes.push({ route, horizontalOverflow: false, productionTestimonialsHidden: route === '/' })
    }
  }

  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(preview.url, { waitUntil: 'domcontentloaded' })
  await page.screenshot({ path: resolve(out, 'after/home-desktop-light.png'), fullPage: true })
  await page.locator('.profile-separator').first().screenshot({ path: resolve(out, 'after/profile-divider-light.png') })
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  await page.locator('.profile-separator').first().screenshot({ path: resolve(out, 'after/profile-divider-dark.png') })
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  await page.goto(`${preview.url}/work`, { waitUntil: 'domcontentloaded' })
  await page.screenshot({ path: resolve(out, 'after/work-desktop-light.png'), fullPage: true })
  await page.goto(`${preview.url}/about`, { waitUntil: 'domcontentloaded' })
  await page.locator('.about-page').waitFor({ state: 'visible', timeout: 15000 })
  await page.screenshot({ path: resolve(out, 'after/about-desktop-light.png'), fullPage: true })
  await page.goto(preview.url, { waitUntil: 'domcontentloaded' })
  await page.locator('.home-page').waitFor({ state: 'visible', timeout: 15000 })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  await page.screenshot({ path: resolve(out, 'after/home-mobile-dark.png'), fullPage: true })

  const pdfResponse = await context.request.get(`${preview.url}/resume/Santhosha_Mohananda_Resume.pdf`)
  assert.equal(pdfResponse.status(), 200)
  assert.match(pdfResponse.headers()['content-type'] ?? '', /application\/pdf/i)
  const servedHash = createHash('sha256').update(await pdfResponse.body()).digest('hex')
  assert.equal(servedHash, expectedResumeHash, 'served PDF must match the supplied file')
  report.resume = { status: pdfResponse.status(), contentType: pdfResponse.headers()['content-type'], originalMatches: servedHash === expectedResumeHash }

  await page.goto(preview.url, { waitUntil: 'domcontentloaded' })
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'View resume PDF in a new tab' }).click(),
  ])
  await popup.waitForLoadState('domcontentloaded').catch(() => {})
  assert.match(popup.url(), /\/resume\/Santhosha_Mohananda_Resume\.pdf$/)
  await popup.close()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download resume PDF' }).click(),
  ])
  assert.equal(createHash('sha256').update(await readFile(await download.path())).digest('hex'), expectedResumeHash)
  report.resume.viewInNewTab = 'pass'
  report.resume.download = 'pass'
  await context.close()

  dev = await startServer('dev', 5213)
  const devContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const devPage = await devContext.newPage()
  devPage.on('pageerror', error => report.errors.push(error.message))
  devPage.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()) })
  await devPage.goto(dev.url, { waitUntil: 'domcontentloaded' })
  const carousel = devPage.locator('.testimonial-carousel').first()
  await carousel.scrollIntoViewIfNeeded()
  assert.equal(await devPage.locator('.testimonial-dot').count(), 4)
  assert.equal(await devPage.locator('.testimonial-byline,.testimonial-author,.testimonial-role,.testimonial-link').count(), 0)
  assert.equal(await devPage.getByText(/Reviewer [A-D]|sample design preview/i).count(), 0)
  assert.match(await devPage.locator('.testimonial-count').innerText(), /1\s*\/\s*4/)
  await devPage.getByRole('button', { name: 'Show testimonial 4 of 4' }).click()
  assert.match(await devPage.locator('.testimonial-count').innerText(), /4\s*\/\s*4/)
  await carousel.focus()
  await devPage.keyboard.press('ArrowLeft')
  assert.match(await devPage.locator('.testimonial-count').innerText(), /3\s*\/\s*4/)
  await devPage.locator('.testimonial-slide').evaluate(element => {
    const target = element.closest('.testimonial-carousel')
    const dispatch = (type, x) => {
      const touch = new Touch({ identifier: 5, target, clientX: x, clientY: 100 })
      target.dispatchEvent(new TouchEvent(type, { bubbles: true, changedTouches: [touch], touches: type === 'touchend' ? [] : [touch] }))
    }
    dispatch('touchstart', 310)
    dispatch('touchend', 205)
  })
  assert.match(await devPage.locator('.testimonial-count').innerText(), /4\s*\/\s*4/)
  await devPage.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  await devPage.locator('.testimonial-carousel').first().screenshot({ path: resolve(out, 'after/testimonials-desktop-dark.png') })
  await devPage.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  await devPage.locator('.testimonial-carousel').first().screenshot({ path: resolve(out, 'after/testimonials-desktop-light.png') })
  await devPage.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await devPage.locator('.testimonial-slide').evaluate(element => getComputedStyle(element).animationName), 'none')
  await devPage.setViewportSize({ width: 390, height: 844 })
  await devPage.locator('.testimonial-carousel').first().screenshot({ path: resolve(out, 'after/testimonials-mobile-light.png') })
  report.carousel = { developmentOnlySampleNotice: await devPage.locator('.testimonial-preview-note').count() === 1, anonymousOnly: true, itemCount: 4, pagination: 'pass', keyboard: 'pass', touchSwipe: 'pass', reducedMotion: 'pass' }
  await devContext.close()

  assert.deepEqual(report.errors, [])
  report.result = 'PASS'
} catch (error) {
  report.failure = error.message
  throw error
} finally {
  report.errors = [...new Set(report.errors)]
  await writeFile(resolve(out, 'TEST_RESULTS.json'), JSON.stringify(report, null, 2))
  if (dev?.child && dev.child.exitCode === null) dev.child.kill()
  if (preview?.child && preview.child.exitCode === null) preview.child.kill()
  await browser.close()
}

console.log(JSON.stringify(report, null, 2))

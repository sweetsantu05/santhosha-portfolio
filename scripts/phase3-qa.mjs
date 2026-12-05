import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const output = fileURLToPath(new URL('../docs/phase3-qa/', import.meta.url))
const widths = [320, 360, 375, 390, 430, 768, 1024, 1366, 1440, 1920]
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
const errors = []
try {
  await mkdir(output, { recursive: true })
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseUrl })
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()) })
    for (const route of ['/about', '/work']) {
      for (const width of widths) {
        await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 })
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
        await page.evaluate((value) => { document.documentElement.dataset.theme = value; localStorage.setItem('santhosha-theme', value) }, theme)
        await page.waitForTimeout(60)
        const metrics = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, viewport: innerWidth, frame: document.querySelector('.site-shell')?.getBoundingClientRect().width, title: document.querySelector('h1')?.textContent?.trim() }))
        assert.equal(metrics.title, route === '/about' ? 'about' : 'work')
        assert.ok(metrics.doc <= width, `Horizontal overflow ${route} ${theme} ${width}px: ${metrics.doc}`)
        assert.ok(metrics.frame <= Math.min(width, 768), `Frame too wide ${route} ${theme} ${width}px: ${metrics.frame}`)
      }
      const width = 1440
      await page.setViewportSize({ width, height: 1000 })
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
      await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
      await page.screenshot({ path: join(output, `${route.slice(1)}-desktop-${theme}.png`), fullPage: true })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
      await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
      await page.screenshot({ path: join(output, `${route.slice(1)}-mobile-${theme}.png`), fullPage: true })
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`${baseUrl}/about`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /santoshseadam2323@gmail.com/i }).click()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'santoshseadam2323@gmail.com')
    assert.equal(await page.locator('#copy-status').textContent(), 'copied')
    await page.goto(`${baseUrl}/work`, { waitUntil: 'networkidle' })
    const summary = page.getByRole('button', { name: /quick summary/i })
    await summary.click()
    assert.equal(await summary.getAttribute('aria-expanded'), 'true')
    assert.ok(await page.getByText(/one-year software development apprenticeship/i).count())
    const long = page.locator('.long-version-trigger')
    await long.click()
    assert.equal(await long.getAttribute('aria-expanded'), 'true')
    assert.equal(await page.locator('.contribution-list li').count(), 6)
    assert.ok(await page.getByText('Monitoring and discovery').count())
    await context.close()
  }
  assert.deepEqual(errors, [], `Browser errors: ${errors.join('; ')}`)
  console.log(JSON.stringify({ result: 'passed', routes: ['/about', '/work'], themes: ['light', 'dark'], widths, checks: ['no horizontal overflow', 'center frame max width', 'email copy', 'summary disclosure', 'long version disclosure', 'browser console'] }, null, 2))
} finally { await browser.close() }

import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const output = fileURLToPath(new URL('../docs/phase6-qa/local/', import.meta.url))
const viewports = [[1920,1080],[1440,900],[1366,768],[1024,768],[768,1024],[430,932],[390,844],[375,812],[360,800],[320,720]]
const routes = ['/', '/about', '/work', '/case-studies', '/case-studies/ai-developer-platform', '/case-studies/incident-management', '/human', '/postcard']
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
const errors = []
const results = []
try {
  await mkdir(output, { recursive: true })
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    await context.addInitScript(value => localStorage.setItem('santhosha-theme', value), theme)
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height })
      for (const route of routes) {
        const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' })
        assert.equal(response?.status(), 200, `${route} failed at ${width}×${height} ${theme}`)
        await page.locator('#main-content').waitFor()
        if (route === '/postcard') await page.waitForFunction(() => [...document.querySelectorAll('.stamp-choice img, .postage-frame img')].every(image => image.complete && image.naturalWidth > 0))
        const metrics = await page.evaluate(() => {
          const frame = document.querySelector('.site-shell')?.getBoundingClientRect()
          const nav = document.querySelector('.site-header')?.getBoundingClientRect()
          const postcard = document.querySelector('.postcard-paper')?.getBoundingClientRect()
          return {
            width: innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            frameWidth: frame?.width ?? 0,
            frameCentered: !frame || Math.abs(frame.left + frame.width / 2 - innerWidth / 2) < 1,
            navigationFits: !nav || nav.right <= innerWidth + 1,
            postcardFits: !postcard || (postcard.left >= -1 && postcard.right <= innerWidth + 1),
            postcardCard: postcard ? { x: Math.round(postcard.x), y: Math.round(postcard.y), width: Math.round(postcard.width), height: Math.round(postcard.height) } : null,
            theme: document.documentElement.dataset.theme,
          }
        })
        assert.ok(metrics.documentWidth <= width, `${route} horizontal overflow at ${width}px ${theme}: ${metrics.documentWidth}px`)
        assert.equal(metrics.frameWidth, Math.min(width, 720), `${route} frame width mismatch at ${width}px ${theme}`)
        assert.ok(metrics.frameCentered, `${route} frame is off-center at ${width}px ${theme}`)
        assert.ok(metrics.navigationFits, `${route} navigation overflows at ${width}px ${theme}`)
        assert.ok(metrics.postcardFits, `Postcard is clipped at ${width}px ${theme}`)
        assert.equal(metrics.theme, theme, `${route} theme did not initialize at ${width}px`)
        results.push({ route, theme, viewport: `${width}x${height}`, ...metrics })
        if (route === '/postcard' && (width === 1440 || width === 390)) await page.screenshot({ path: join(output, `postcard-${width}-${theme}.png`), fullPage: true })
      }
    }
    await context.close()
  }
  assert.deepEqual(errors, [], `Browser console errors: ${errors.join('; ')}`)
  await writeFile(join(output, 'responsive-matrix.json'), JSON.stringify({ routes, themes: ['light', 'dark'], viewports, results, consoleErrors: errors }, null, 2))
  console.log(JSON.stringify({ result: 'passed', routeCount: routes.length, viewports: viewports.length, themes: ['light', 'dark'], checks: ['direct route response', '720px centered frame', 'navigation bounds', 'horizontal overflow', 'postcard bounds and stamps', 'theme initialization', 'browser console'], captures: output }, null, 2))
} finally { await browser.close() }

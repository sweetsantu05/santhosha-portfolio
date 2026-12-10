import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const output = fileURLToPath(new URL('../docs/phase5-qa/local/', import.meta.url))
const viewports = [[1920,1080],[1440,900],[1366,768],[1024,768],[768,1024],[430,932],[390,844],[375,812],[360,800],[320,720]]
const widths = viewports.map(([width]) => width)
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
const errors = []
try {
  await mkdir(output, { recursive: true })
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    await page.addInitScript(value => { localStorage.setItem('santhosha-theme', value) }, theme)
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height })
      await page.goto(`${baseUrl}/human`, { waitUntil: 'networkidle' })
      for (const image of await page.locator('.human-print img').all()) await image.scrollIntoViewIfNeeded()
      await page.waitForFunction(() => [...document.querySelectorAll('.human-print img')].every(img => img.complete && img.naturalWidth > 0))
      await page.evaluate(() => window.scrollTo(0, 0))
      const metrics = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth,
        frame: document.querySelector('.site-shell')?.getBoundingClientRect().width,
        title: document.querySelector('h1')?.textContent?.trim(),
        pageTitle: document.title,
        bg: getComputedStyle(document.body).backgroundColor,
        gallery: [...document.querySelectorAll('.human-print img')].map(img => ({ width: img.clientWidth, height: img.clientHeight, complete: img.complete && img.naturalWidth > 0 })),
        audioSources: document.querySelectorAll('audio').length,
      }))
      assert.equal(metrics.title, 'still figuring things out.')
      assert.equal(metrics.pageTitle, 'Human — Santhosha Mohananda')
      assert.ok(metrics.doc <= width, `Horizontal overflow at ${width}px ${theme}: ${metrics.doc}`)
      assert.equal(metrics.frame, Math.min(width, 720))
      assert.equal(metrics.gallery.length, 6)
      assert.ok(metrics.gallery.every(img => img.complete && img.width > 0), `Featured image failed at ${width}px ${theme}`)
      assert.equal(metrics.audioSources, 0, 'No audio element is created before user activation')
      assert.equal(metrics.bg, theme === 'dark' ? 'rgb(10, 10, 10)' : 'rgb(253, 253, 252)')
    }
    for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.goto(`${baseUrl}/human`, { waitUntil: 'networkidle' })
      await page.locator('.human-print img').last().scrollIntoViewIfNeeded()
      await page.waitForFunction(() => [...document.querySelectorAll('.human-print img')].every(img => img.complete && img.naturalWidth > 0))
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForTimeout(100)
      await page.screenshot({ path: join(output, `${name}-${theme}.png`), fullPage: true })
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    const firstPrint = page.locator('.human-print').first()
    await firstPrint.scrollIntoViewIfNeeded()
    await firstPrint.hover({ force: true, position: { x: 14, y: 14 } })
    await page.screenshot({ path: join(output, `desktop-gallery-hover-${theme}.png`) })
    await firstPrint.focus()
    await page.keyboard.press('Enter')
    const viewer = page.getByRole('dialog', { name: 'Painting 1 of 54' })
    await viewer.waitFor()
    await page.screenshot({ path: join(output, `desktop-gallery-viewer-${theme}.png`) })
    assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.getByRole('dialog', { name: 'Painting 2 of 54' }).count(), 1)
    await page.keyboard.press('Escape')
    assert.equal(await viewer.count(), 0)
    assert.equal(await page.evaluate(() => document.body.style.overflow), '')
    assert.equal(await firstPrint.evaluate(node => node === document.activeElement), true)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${baseUrl}/human`, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('.human-player-button').isDisabled(), true)
    assert.equal(await page.locator('.human-wave-bar').count(), 64)
    assert.equal(await page.locator('.human-player-attribution').count(), 0)
    assert.match(await page.locator('.human-player-top').innerText(), /audio unavailable/)
    assert.equal(await page.locator('audio').count(), 0, 'Unlicensed reference track is not substituted')
    await context.close()
  }
  assert.deepEqual(errors, [], `Browser errors: ${errors.join('; ')}`)
  console.log(JSON.stringify({ result: 'passed', route: '/human', themes: ['light', 'dark'], widths, checks: ['responsive frame and overflow', 'theme colors', 'lazy image loads', 'gallery hover, expansion and viewer screenshots', 'viewer keyboard navigation', 'Escape close', 'scroll lock and focus restoration', 'truthful unavailable original-audio state', 'no unlicensed substitute track', 'page title', 'browser console'], screenshots: output }, null, 2))
} finally { await browser.close() }

import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const root = fileURLToPath(new URL('../docs/phase7-1b-qa/', import.meta.url))
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
const results = []
const errors = []
async function visiblePoint(page, id, rect) {
  return page.evaluate(({ id, rect }) => {
    const target = document.querySelector(`[data-pile-item="${id}"]`)
    for (let y=.18;y<=.82;y+=.16) for(let x=.12;x<=.88;x+=.16) {
      const px=rect.x+rect.width*x, py=rect.y+rect.height*y
      if(document.elementFromPoint(px,py)?.closest(`[data-pile-item="${id}"]`)===target)return{x:px,y:py}
    }
    return{x:rect.x+rect.width/2,y:rect.y+rect.height/2}
  }, { id, rect })
}
try {
  await mkdir(join(root, 'entrance'), { recursive: true })
  await mkdir(join(root, 'toys'), { recursive: true })
  for (const [name, width, height, theme] of [['desktop', 1440, 900, 'light'], ['mobile', 390, 844, 'dark']]) {
    const context = await browser.newContext({ viewport: { width, height } })
    await context.addInitScript(value => localStorage.setItem('santhosha-theme', value), theme)
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(`${name}: ${error.message}`))
    page.on('console', message => { if (message.type() === 'error') errors.push(`${name}: ${message.text()}`) })
    await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
    const overlay = page.locator('.entrance-overlay')
    await overlay.waitFor({ state: 'visible' })
    const start = await page.locator('.entrance-portrait').boundingBox()
    assert.ok(start)
    assert.ok(Math.abs(start.width - 200) <= 1, `${name} entrance portrait width ${start.width}`)
    assert.ok(Math.abs(start.height - 200) <= 1, `${name} entrance portrait height ${start.height}`)
    assert.ok(Math.abs(start.x + start.width / 2 - width / 2) <= 1, `${name} entrance portrait horizontal center`)
    assert.ok(Math.abs(start.y + start.height / 2 - height / 2) <= 1, `${name} entrance portrait vertical center`)
    assert.equal(await page.locator('nav').first().evaluate(element => getComputedStyle(element).visibility), 'hidden')
    await page.screenshot({ path: join(root, 'entrance', `${name}-${theme}-centered.png`) })
    await page.waitForFunction(() => document.documentElement.dataset.entrance === 'done', null, { timeout: 7000 })
    const avatar = page.locator('[data-profile-avatar]')
    const avatarBox = await avatar.boundingBox()
    assert.ok(avatarBox)
    const settled = await page.evaluate(() => ({ entry: document.documentElement.dataset.entrance, width: document.documentElement.scrollWidth }))
    assert.equal(settled.entry, 'done')
    assert.ok(settled.width <= width)
    await page.screenshot({ path: join(root, 'entrance', `${name}-${theme}-profile.png`) })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.locator('.entrance-overlay').waitFor({ state: 'visible' })
    await page.waitForFunction(() => document.documentElement.dataset.entrance === 'done', null, { timeout: 7000 })
    await context.close()
    results.push({ kind: 'first-entry', viewport: `${width}x${height}`, theme, start, avatarBox })
  }

  const reduced = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const reducedPage = await reduced.newPage()
  await reducedPage.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
  assert.equal(await reducedPage.locator('.entrance-overlay').count(), 0, 'reduced motion skips intro')
  await reduced.close()

  const direct = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const directPage = await direct.newPage()
  await directPage.goto(`${baseUrl}/about`, { waitUntil: 'domcontentloaded' })
  assert.equal(await directPage.locator('.entrance-overlay').count(), 0, 'deep link skips homepage intro')
  await direct.close()

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(`toys: ${error.message}`))
  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await page.locator('.pile-stage').waitFor()
  const toy = page.locator('[data-pile-item="flute"]')
  const before = await toy.boundingBox()
  assert.ok(before)
  const grabPoint = await visiblePoint(page, 'flute', before)
  await page.mouse.move(grabPoint.x, grabPoint.y)
  await page.mouse.down()
  await page.mouse.move(grabPoint.x + 24, grabPoint.y - 12, { steps: 3 })
  await toy.dispatchEvent('pointercancel', { pointerId: 1, bubbles: true })
  await page.mouse.up()
  const cancelled = await toy.boundingBox()
  await page.waitForTimeout(120)
  const afterCancel = await toy.boundingBox()
  assert.ok(cancelled && afterCancel && Math.abs(afterCancel.x - cancelled.x) < 12, 'pointer cancellation releases without a throw')
  await page.getByRole('button', { name: 'tidy up' }).click()
  await page.waitForTimeout(850)
  const resetBeforeThrow = await toy.boundingBox()
  assert.ok(resetBeforeThrow)
  const throwPoint = await visiblePoint(page, 'flute', resetBeforeThrow)
  await page.mouse.move(throwPoint.x, throwPoint.y)
  await page.mouse.down()
  for (let step = 1; step <= 12; step++) {
    await page.mouse.move(throwPoint.x + 90 * step / 12, throwPoint.y - 55 * step / 12)
    await page.waitForTimeout(20)
  }
  await page.mouse.up()
  await page.waitForTimeout(220)
  const thrown = await toy.boundingBox()
  assert.ok(thrown && resetBeforeThrow && (Math.abs(thrown.x - resetBeforeThrow.x) > 30 || Math.abs(thrown.y - resetBeforeThrow.y) > 20), 'drag moves toy')
  await page.getByRole('button', { name: 'tidy up' }).click()
  await page.waitForTimeout(850)
  const tidy = await toy.boundingBox()
  assert.ok(tidy && Math.abs(tidy.y - thrown.y) > 10, 'tidy returns toy to pile position')
  await page.screenshot({ path: join(root, 'toys', 'desktop-tidy.png') })
  await page.setViewportSize({ width: 390, height: 844 })
  const resized = await toy.boundingBox()
  assert.ok(resized && resized.width < before.width, 'toy body and artwork scale down after resize')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'mobile no horizontal overflow')
  await page.goto(`${baseUrl}/postcard`, { waitUntil: 'domcontentloaded' })
  await page.locator('.postcard-paper').waitFor()
  assert.equal(await page.locator('.postcard-form').count(), 1)
  await page.locator('#postcard-message').fill('   ')
  await page.getByRole('button', { name: /post it/ }).click()
  await page.getByText('Write a short message before posting.').waitFor({ state: 'visible' })
  await page.locator('#postcard-message').fill('A note for the future.')
  await page.getByRole('button', { name: /post it/ }).click()
  await page.locator('#postcard-error').filter({ hasText: /storage is not connected yet/i }).waitFor({ state: 'visible' })
  assert.equal(await page.locator('#postcard-message').inputValue(), 'A note for the future.', 'failed submit preserves the draft')
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 0, 'postcard does not use mailto delivery')
  await page.screenshot({ path: join(root, 'toys', 'mobile-postcard-validation.png'), fullPage: true })
  await context.close()
  assert.deepEqual(errors, [], `browser errors: ${errors.join('; ')}`)
  await writeFile(join(root, 'phase7-1b-results.json'), JSON.stringify({ result: 'passed', entrance: results, entranceReplaysOnReload: true, reducedMotion: 'passed', deepLink: 'passed', toyDrag: 'passed', pointerCancel: 'passed', tidy: 'passed', resize: 'passed', postcardValidation: 'passed', unavailableBackendDraftPreserved: 'passed', browserErrors: errors }, null, 2))
  console.log(JSON.stringify({ result: 'passed', entrance: results.length, entranceReplaysOnReload: true, reducedMotion: true, deepLink: true, toyDrag: true, pointerCancel: true, tidy: true, resize: true, postcardValidation: true, unavailableBackendDraftPreserved: true, captures: root }, null, 2))
} finally { await browser.close() }

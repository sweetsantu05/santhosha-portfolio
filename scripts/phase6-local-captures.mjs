import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const output = fileURLToPath(new URL('../docs/phase6-qa/local/', import.meta.url))
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
try {
  await mkdir(output, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(base, { waitUntil: 'networkidle' })
  const stage = page.locator('.goldfish-stage')
  await stage.waitFor(); await page.waitForTimeout(800)
  await stage.screenshot({ path: join(output, 'fish-before-1440.png') })
  const box = await stage.boundingBox()
  if (box) {
    await page.mouse.move(box.x + box.width * .2, box.y + box.height * .5)
    await page.mouse.move(box.x + box.width * .72, box.y + box.height * .42, { steps: 8 })
    await page.waitForTimeout(80)
    await stage.screenshot({ path: join(output, 'fish-during-1440.png') })
    await page.mouse.move(0, 0); await page.waitForTimeout(800)
    await stage.screenshot({ path: join(output, 'fish-after-1440.png') })
  }
  const pile = page.locator('.draggable-pile')
  await pile.scrollIntoViewIfNeeded(); await page.waitForTimeout(300)
  await pile.screenshot({ path: join(output, 'pile-before-1440.png') })
  const item = page.locator('.pile-object').first(); const itemBox = await item.boundingBox()
  if (itemBox) {
    await page.mouse.move(itemBox.x + itemBox.width / 2, itemBox.y + itemBox.height / 2); await page.mouse.down()
    await page.mouse.move(itemBox.x + itemBox.width / 2 + 115, itemBox.y + itemBox.height / 2 + 28, { steps: 7 })
    await pile.screenshot({ path: join(output, 'pile-during-1440.png') })
    await page.mouse.up(); await page.waitForTimeout(180)
    await pile.screenshot({ path: join(output, 'pile-release-1440.png') })
    await page.waitForTimeout(1000)
    await pile.screenshot({ path: join(output, 'pile-after-inertia-1440.png') })
    await page.getByRole('button', { name: 'Tidy up the object pile' }).click(); await page.waitForTimeout(700)
    await pile.screenshot({ path: join(output, 'pile-after-tidy-1440.png') })
  }
  await page.locator('.postcard-trigger').click(); await page.waitForURL('**/postcard')
  await page.locator('.postcard-compose').screenshot({ path: join(output, 'postcard-before-1440.png') })
  await page.locator('.stamp-choice[aria-label^="Goldfish painting"]').click()
  await page.locator('.postcard-compose').screenshot({ path: join(output, 'postcard-goldfish-selected-1440.png') })
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(`${base}/postcard`, { waitUntil: 'networkidle' })
  await page.screenshot({ path: join(output, 'postcard-mobile-light-390.png'), fullPage: true })
  await page.getByRole('button', { name: 'Switch to dark appearance' }).click(); await page.waitForTimeout(240)
  await page.screenshot({ path: join(output, 'postcard-mobile-dark-390.png'), fullPage: true })
  console.log(JSON.stringify({ result: 'captured', viewport: '1440×900 and 390×844', states: ['fish before/during/after pointer movement', 'pile before/during/release/after inertia/after tidy', 'postcard before and after stamp selection', 'postcard mobile light/dark'], directory: output }, null, 2))
} finally { await browser.close() }

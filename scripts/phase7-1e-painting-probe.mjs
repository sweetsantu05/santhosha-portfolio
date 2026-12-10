import { chromium } from 'playwright'
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
try {
  await page.goto(process.env.QA_BASE_URL ?? 'http://127.0.0.1:5173', { waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {})
  const stage = page.locator('.goldfish-stage')
  await stage.scrollIntoViewIfNeeded()
  await page.waitForTimeout(250)
  const canvas = page.locator('.goldfish-canvas')
  const rect = await canvas.boundingBox()
  const pixels = () => canvas.evaluate(el => {
    const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
    let hash = 2166136261
    for (const byte of data) hash = Math.imul(hash ^ byte, 16777619)
    return hash >>> 0
  })
  const before = await pixels()
  for (const f of [.15, .25, .35, .5, .65, .8, .9]) {
    await page.mouse.move(rect.x + rect.width * f, rect.y + rect.height * (.2 + f * .5), { steps: 5 })
    await page.waitForTimeout(35)
  }
  await page.waitForTimeout(100)
  const during = await pixels()
  await page.screenshot({ path: 'docs/phase7-1e-qa/local/painting-interaction.png' })
  console.log(JSON.stringify({ before, during, changed: before !== during, reducedMotion: await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), rect, canvas: await canvas.evaluate(el => ({ width: el.width, height: el.height, visible: !!(el.offsetWidth && el.offsetHeight) })) }))
} finally { await browser.close() }

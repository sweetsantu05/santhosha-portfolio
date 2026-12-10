import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const out = 'docs/phase7-1e-qa/reference'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
const result = { routes: [], themes: [], character: [], carousel: {} }
try {
  await page.goto('https://krishnagupta.web.app/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  const character = async () => page.evaluate(() => ({
    title: document.title,
    expressionClasses: [...document.querySelectorAll('[data-me],.pile-me,.avatar')].slice(0,5).map(el => String(el.className)),
    visibleSleepIndicators: document.querySelectorAll('[class*=sleep], [class*=zz]').length,
    observedDialogues: [...document.querySelectorAll('[aria-live], [class*=say], [class*=speech], [class*=dialog]')].map(el => el.textContent?.trim()).filter(Boolean).filter(text => text.length < 100).slice(-8),
  }))
  result.character.push({ stage: 'visible', ...await character() })
  await page.evaluate(() => {
    let visibleState = 'hidden'
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibleState })
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => visibleState === 'hidden' })
    window.__setAuditVisibility = next => { visibleState = next; document.dispatchEvent(new Event('visibilitychange')) }
    window.__setAuditVisibility('hidden')
  })
  await page.waitForTimeout(2600)
  result.character.push({ stage: 'hidden after 2.6s', ...await character() })
  await page.evaluate(() => window.__setAuditVisibility('visible'))
  await page.waitForTimeout(600)
  result.character.push({ stage: 'return after 0.6s', ...await character() })
  await page.waitForTimeout(3000)
  result.character.push({ stage: 'return after 3.6s', ...await character() })

  const section = page.locator('section').filter({ has: page.getByText('what people say', { exact: true }) }).first()
  if (await section.count()) {
    await section.scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    const snapshot = async () => section.evaluate(el => ({
      counter: [...el.querySelectorAll('*')].map(x => x.textContent?.trim()).find(x => /^\d+\s*\/\s*\d+$/.test(x || '')) || null,
      buttons: [...el.querySelectorAll('button')].map(x => ({ pressed: x.getAttribute('aria-pressed'), type: x.className })),
      dots: [...el.querySelectorAll('[class*=dot], [aria-current], [aria-pressed]')].map(x => ({ role: x.getAttribute('role'), current: x.getAttribute('aria-current'), pressed: x.getAttribute('aria-pressed'), cls: x.className })),
    }))
    result.carousel.before = await snapshot()
    await page.waitForTimeout(9000)
    result.carousel.afterNineSeconds = await snapshot()
    const btn = section.locator('button').nth(1)
    if (await btn.count()) {
      await btn.click().catch(() => {})
      await page.waitForTimeout(400)
      result.carousel.afterManual = await snapshot()
    }
  }

  const theme = page.locator('button.theme-btn, button[aria-label*="appearance"]').first()
  if (await theme.count()) {
    for (const direction of ['light-to-dark', 'dark-to-light']) {
      const before = await character()
      await theme.click()
      await page.waitForTimeout(180)
      await page.screenshot({ path: `${out}/theme-${direction}-180ms.png` })
      const during = await character()
      await page.waitForTimeout(850)
      const after = await character()
      result.themes.push({ direction, before, during, after })
    }
  }

  for (const path of ['/about', '/work', '/case-studies', '/human', '/postcards']) {
    const response = await page.goto(`https://krishnagupta.web.app${path}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(700)
    result.routes.push({ path, status: response?.status(), title: await page.title(), headingCount: await page.locator('h1').count() })
  }
  await writeFile(`${out}/interaction-audit.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify({ routes: result.routes, character: result.character, carousel: result.carousel, themes: result.themes }, null, 2))
} finally {
  await context.close()
  await browser.close()
}

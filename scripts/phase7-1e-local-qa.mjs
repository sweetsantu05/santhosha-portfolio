import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:5173'
const output = 'docs/phase7-1e-qa/local'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: output, size: { width: 1440, height: 900 } } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const results = { routes: [], responsive: [], interactions: [] }
try {
  await page.addInitScript(() => localStorage.setItem('santhosha-theme', 'light'))
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {})
  const instagram = page.locator('a[href="https://www.instagram.com/santosh.m.suvarna/?hl=en"]')
  assert.equal(await instagram.count(), 1, 'Owner Instagram link missing')
  assert.equal(await instagram.innerText(), 'instagram')
  assert.equal(await instagram.getAttribute('target'), '_blank')
  const carousel = page.locator('.testimonial-carousel').first()
  assert.equal(await carousel.locator('.testimonial-dot').count(), 4)
  assert.match(await carousel.locator('.testimonial-preview-note').innerText(), /sample text, not real recommendations/)
  await carousel.locator('.testimonial-dot').nth(1).click()
  assert.equal(await carousel.locator('.testimonial-count').innerText(), '2 / 4')
  results.interactions.push('Instagram destination and social label', 'development-only preview label and manual testimonial selection')
  await page.screenshot({ path: `${output}/home-top.png` })

  for (const path of ['/about', '/work', '/case-studies', '/human', '/postcards']) {
    const response = await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' })
    assert.equal(response?.status(), 200, `${path} did not return 200`)
    assert.equal(await page.locator('h1').count(), 1, `${path} heading missing`)
    results.routes.push({ path, status: response?.status() })
  }
  await page.goto(`${base}/about`, { waitUntil: 'domcontentloaded' })
  const aboutHeadings = await page.locator('h2').allTextContents()
  for (const heading of ['what people say', 'right now', 'education']) assert(aboutHeadings.some(text => text.toLowerCase() === heading), `About section missing: ${heading}`)
  await page.screenshot({ path: `${output}/about-top.png` })

  const theme = page.locator('.theme-control')
  await theme.click()
  await page.waitForTimeout(180)
  await page.screenshot({ path: `${output}/theme-radial-mid.png` })
  await page.waitForTimeout(900)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), 'dark')
  assert.equal(await page.evaluate(() => scrollY), 0)
  results.interactions.push('theme transition finishes in dark mode without scroll movement')

  for (const width of [1920, 1440, 1366, 1024, 768, 430, 390, 375, 360, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(80)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    assert.equal(overflow, false, `About page horizontal overflow at ${width}px`)
    results.responsive.push(width)
  }

  await page.goto(`${base}/postcards`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(150)
  const mailbox = page.locator('.postcard-mailbox')
  await mailbox.waitFor()
  assert.match(await mailbox.innerText(), /waiting for its Firebase connection/)
  assert.match(await mailbox.innerText(), /Please try again later/)
  assert.doesNotMatch(await mailbox.innerText(), /docs\/POSTCARD_BACKEND_SETUP/)
  results.interactions.push('postcard setup message is visitor-safe while Firebase is unconfigured')
  assert.deepEqual(errors, [])
  await writeFile(`${output}/phase7-1e-results.json`, JSON.stringify({ result: 'passed', ...results, pageErrors: errors }, null, 2))
  console.log(JSON.stringify({ result: 'passed', ...results, pageErrors: errors }, null, 2))
} finally {
  await page.close()
  await browser.close()
}

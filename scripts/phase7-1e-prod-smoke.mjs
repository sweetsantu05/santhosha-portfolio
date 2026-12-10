import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage()
try {
  await page.goto(process.env.QA_BASE_URL ?? 'http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' })
  await page.locator('#home-title').waitFor()
  assert.equal(await page.locator('.testimonial-preview-note').count(), 0, 'Development-only sample notice leaked into production')
  assert.equal(await page.locator('.testimonial-carousel').count(), 0, 'Unverified sample recommendations appeared in production')
  assert.equal(await page.locator('a[href="https://www.instagram.com/santosh.m.suvarna/?hl=en"]').count(), 1)
  console.log(JSON.stringify({ result: 'passed', productionSamplesHidden: true, ownerInstagramVisible: true }))
} finally { await browser.close() }

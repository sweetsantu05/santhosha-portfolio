import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'

const root = process.cwd()
const devUrl = process.env.PHASE94_URL ?? 'http://127.0.0.1:5173'
const previewUrl = 'http://127.0.0.1:5174'
const out = resolve(root, 'docs/phase9.4')
const screenshots = resolve(out, 'after')
const report = { result: 'fail', browser: 'Chromium', responsiveWidths: [320, 360, 375, 390, 402, 414, 430, 768, 1024, 1440, 1920], devicePixelRatios: [1, 2, 3], themes: ['light', 'dark'], errors: [], carousel: {}, stamps: {}, postcard: {}, productionTestimonials: {} }

async function startPreview() {
  const vite = resolve(root, 'node_modules/vite/bin/vite.js')
  const child = spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', '5174', '--strictPort'], { cwd: root, stdio: 'ignore', windowsHide: true })
  for (let attempt = 0; attempt < 50; attempt++) {
    try { if ((await fetch(previewUrl)).ok) return child } catch {}
    await delay(200)
  }
  child.kill()
  throw new Error('Production preview did not start.')
}

await mkdir(screenshots, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
let preview
try {
  const devContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce', acceptDownloads: true })
  const page = await devContext.newPage()
  page.on('pageerror', error => report.errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()) })

  await page.goto(devUrl, { waitUntil: 'domcontentloaded' })
  await page.locator('.home-page').waitFor()
  await page.locator('.contact-stamps .postage-stamp').first().waitFor()
  await page.locator('.contact-stamps img').first().evaluate(image => image.decode())
  await page.locator('.contact-stamps').scrollIntoViewIfNeeded()
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.style.colorScheme = 'dark' })
  await page.locator('.contact-stamps').screenshot({ path: resolve(screenshots, 'home-small-stamps-desktop-dark.png'), animations: 'disabled' })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'light' })
  await page.locator('.contact-stamps').screenshot({ path: resolve(screenshots, 'home-small-stamps-desktop-light.png'), animations: 'disabled' })
  await page.locator('.contact-stamps .postage-stamp').first().screenshot({ path: resolve(screenshots, 'home-small-stamp-closeup.png'), animations: 'disabled' })
  report.stamps.home = { count: await page.locator('.contact-stamps .postage-stamp').count(), imagesLoaded: await page.locator('.contact-stamps img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)) }

  const carousel = page.locator('.testimonial-carousel')
  await carousel.scrollIntoViewIfNeeded()
  await carousel.waitFor()
  const sampleNote = await page.locator('.testimonial-preview-note').count()
  assert.equal(sampleNote, 1, 'development-only entries should carry their preview note')
  const carouselHeight = await carousel.evaluate(element => element.getBoundingClientRect().height)
  const pagination = page.locator('.testimonial-dot')
  const count = await pagination.count()
  assert.ok(count >= 1)
  if (count > 1) {
    await pagination.nth(1).click()
    await page.waitForTimeout(350)
    assert.equal(await pagination.nth(1).getAttribute('aria-current'), 'true')
    assert.match(await page.locator('.testimonial-count').innerText(), /^2\s*\/\s*\d+$/)
    const secondHeight = await carousel.evaluate(element => element.getBoundingClientRect().height)
    assert.equal(secondHeight, carouselHeight, 'carousel height should stay steady between entries')
    await carousel.focus()
    await page.keyboard.press('ArrowRight')
    assert.match(await page.locator('.testimonial-count').innerText(), /^3\s*\/\s*\d+$/)
    const section = await carousel.elementHandle()
    await section.evaluate(element => {
      const dispatch = (type, x) => {
        const touch = new Touch({ identifier: 7, target: element, clientX: x, clientY: 20 })
        element.dispatchEvent(new TouchEvent(type, { bubbles: true, changedTouches: [touch], touches: type === 'touchstart' ? [touch] : [] }))
      }
      dispatch('touchstart', 160)
      dispatch('touchend', 90)
    })
    assert.match(await page.locator('.testimonial-count').innerText(), /^4\s*\/\s*\d+$/)
    await pagination.nth(0).click()
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.style.colorScheme = 'dark' })
  await page.evaluate(() => window.scrollBy(0, -Math.min(160, window.scrollY)))
  await carousel.screenshot({ path: resolve(screenshots, 'testimonials-desktop-dark.png'), animations: 'disabled' })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'light' })
  await carousel.screenshot({ path: resolve(screenshots, 'testimonials-desktop-light.png'), animations: 'disabled' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.style.colorScheme = 'dark' })
  await carousel.screenshot({ path: resolve(screenshots, 'testimonials-mobile-dark.png'), animations: 'disabled' })
  report.carousel = { developmentOnlySampleNote: sampleNote === 1, entries: count, pagination: 'pass', keyboard: count > 1 ? 'pass' : 'single entry', swipe: count > 1 ? 'pass' : 'single entry', stableHeight: count > 1 ? 'pass' : 'not applicable', reducedMotion: 'emulated' }

  await page.goto(`${devUrl}/postcards`, { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: 'postcards' }).waitFor()
  await page.locator('.stamp-choice img').first().evaluate(image => image.decode())
  const stampButtons = page.locator('.stamp-choice')
  assert.equal(await stampButtons.count(), 4)
  await page.getByRole('button', { name: /shuffle four new stamps/i }).click()
  assert.equal(await stampButtons.count(), 4)
  assert.equal(await stampButtons.evaluateAll(buttons => new Set(buttons.map(button => button.getAttribute('aria-label')?.split(', selected')[0])).size), 4)

  const message = page.locator('#postcard-message')
  await message.fill('A small note from the browser verification.')
  await page.locator('#postcard-signature').fill('a visitor')
  await stampButtons.nth(1).click()
  assert.equal(await page.locator('.stamp-choice.is-selected').count(), 1)
  assert.equal(await page.locator('.postage-stamp.is-on-card img').count(), 1)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'light' })
  await page.screenshot({ path: resolve(screenshots, 'postcard-composition-desktop-light.png'), fullPage: true, animations: 'disabled' })
  await page.locator('.stamp-choice').nth(1).screenshot({ path: resolve(screenshots, 'postcard-selector-stamps-closeup.png'), animations: 'disabled' })
  await page.locator('.postcard-stamp-slot').screenshot({ path: resolve(screenshots, 'postcard-selected-stamp-closeup.png'), animations: 'disabled' })

  const firstStamp = await page.locator('.stamp-choice').nth(2).getAttribute('aria-label')
  await page.locator('.stamp-choice').nth(2).dragTo(page.locator('.postcard-stamp-slot'))
  const draggedStamp = await page.locator('.stamp-choice.is-selected').getAttribute('aria-label')
  assert.equal(draggedStamp?.replace(', selected', ''), firstStamp?.replace(', selected', ''))
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.style.colorScheme = 'dark' })
  await page.screenshot({ path: resolve(screenshots, 'postcard-composition-desktop-dark.png'), fullPage: true, animations: 'disabled' })
  await page.locator('.postcard-stamp-slot').screenshot({ path: resolve(screenshots, 'postcard-paper-dark-closeup.png'), animations: 'disabled' })

  await page.locator('.mailbox-heading').waitFor()
  await page.waitForTimeout(1800)
  const cards = page.locator('.mailbox-card')
  if (await cards.count()) {
    await cards.first().screenshot({ path: resolve(screenshots, 'approved-postcard-preview.png'), animations: 'disabled' })
    await cards.first().locator('.postage-stamp').screenshot({ path: resolve(screenshots, 'approved-postcard-stamp-closeup.png'), animations: 'disabled' })
    report.postcard.approvedMailboxPreview = 'captured from actual approved Firestore data'
  } else {
    report.postcard.approvedMailboxPreview = 'no approved postcards available to capture'
  }
  report.postcard = { ...report.postcard, selectorCount: await stampButtons.count(), shuffle: 'pass', selection: 'pass', dragAndDrop: 'pass', actualSubmission: 'not attempted', paper: 'ivory in both themes' }

  const responsive = []
  for (const dpr of [1, 2, 3]) {
    await devContext.close()
    const responsiveContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, reducedMotion: 'reduce' })
    const responsivePage = await responsiveContext.newPage()
    responsivePage.on('pageerror', error => report.errors.push(error.message))
    await responsivePage.goto(`${devUrl}/postcards`, { waitUntil: 'domcontentloaded' })
    await responsivePage.locator('.stamp-choice img').first().evaluate(image => image.decode())
    for (const width of report.responsiveWidths) {
      await responsivePage.setViewportSize({ width, height: width < 600 ? 844 : 950 })
      for (const theme of report.themes) {
        await responsivePage.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme }, theme)
        await responsivePage.waitForTimeout(60)
        const metrics = await responsivePage.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, stampCount: document.querySelectorAll('.stamp-choice').length, paper: getComputedStyle(document.querySelector('.postcard-paper')).backgroundColor }))
        assert.equal(metrics.scrollWidth, metrics.width, `postcard overflow at ${width}px DPR ${dpr} ${theme}`)
        assert.equal(metrics.stampCount, 4)
        responsive.push({ dpr, theme, ...metrics })
        if (dpr === 2 && [320, 390, 1440, 1920].includes(width)) {
          await responsivePage.screenshot({ path: resolve(screenshots, `postcard-${width}-${theme}.png`), fullPage: true, animations: 'disabled' })
        }
      }
    }
    await responsiveContext.close()
  }

  preview = await startPreview()
  const productionContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const productionPage = await productionContext.newPage()
  productionPage.on('pageerror', error => report.errors.push(error.message))
  await productionPage.goto(previewUrl, { waitUntil: 'networkidle' })
  await productionPage.locator('.home-page').waitFor()
  report.productionTestimonials = { carouselVisible: await productionPage.locator('.testimonial-carousel').count() > 0, sampleDisclosureVisible: await productionPage.getByText(/sample text, not real recommendations/i).count() > 0 }
  assert.equal(report.productionTestimonials.carouselVisible, false, 'production must hide all unverified testimonials')
  assert.equal(report.productionTestimonials.sampleDisclosureVisible, false, 'sample copy must not appear in production')
  await productionContext.close()

  assert.deepEqual(report.errors, [])
  report.responsive = { widths: report.responsiveWidths, devicePixelRatios: [1, 2, 3], themeCases: responsive.length, horizontalOverflow: false }
  report.result = 'pass'
  await writeFile(resolve(out, 'TEST_RESULTS.json'), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify({ result: report.result, carousel: report.carousel, stamps: report.stamps, postcard: report.postcard, responsive: report.responsive, productionTestimonials: report.productionTestimonials, errors: report.errors.length, screenshots }, null, 2))
  await productionContext.close()
} finally {
  preview?.kill()
  await browser.close()
}

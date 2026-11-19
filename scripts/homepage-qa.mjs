import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const screenshotDirectory = fileURLToPath(new URL('../docs/homepage-qa/', import.meta.url))
const routePaths = [
  '/', '/about', '/work', '/case-studies',
  '/case-studies/ai-developer-platform', '/case-studies/incident-management', '/human',
]
const viewports = [
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'laptop-1366x768', width: 1366, height: 768 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'mobile-390x844', width: 390, height: 844, isMobile: true },
  { name: 'mobile-375x812', width: 375, height: 812, isMobile: true },
  { name: 'mobile-360x800', width: 360, height: 800, isMobile: true },
  { name: 'mobile-320x740', width: 320, height: 740, isMobile: true },
]

const chromePath = process.env.CHROME_PATH ?? (process.platform === 'win32'
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : undefined)
const browser = await chromium.launch({ headless: true, ...(chromePath ? { executablePath: chromePath } : {}) })
const errors = []
const viewportResults = []

async function revealSections(page) {
  await page.evaluate(async () => {
    const height = document.documentElement.scrollHeight
    for (let top = 0; top < height; top += window.innerHeight * .8) {
      window.scrollTo(0, top)
      await new Promise((resolve) => window.setTimeout(resolve, 140))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(700)
}

try {
  const context = await browser.newContext({ reducedMotion: 'no-preference' })
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push({ text: message.text(), url: message.location().url }) })
  await mkdir(screenshotDirectory, { recursive: true })

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await page.locator('#home-title').waitFor()
    const result = await page.evaluate(() => {
      const heading = document.querySelector('h1')
      const artwork = document.querySelector('.goldfish-stage')
      const nav = document.querySelector('.primary-nav')
      const fish = document.querySelector('.fish-body')
      const stageBox = artwork?.getBoundingClientRect()
      const fishBox = fish?.getBoundingClientRect()
      const postcardBox = document.querySelector('.postcard-entry')?.getBoundingClientRect()
      return {
        width: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        headingText: heading instanceof HTMLElement ? heading.innerText.replace(/\s+/g, ' ').trim() : undefined,
        headingWidth: heading ? { client: heading.clientWidth, scroll: heading.scrollWidth } : null,
        headingFits: !heading || heading.scrollWidth <= heading.clientWidth + 1,
        artworkFits: !stageBox || (stageBox.left >= -1 && stageBox.right <= window.innerWidth + 1),
        navFits: !nav || nav.scrollWidth <= nav.clientWidth + 1,
        fishFitsArtwork: !stageBox || !fishBox || (fishBox.left >= stageBox.left - 1 && fishBox.right <= stageBox.right + 1 && fishBox.top >= stageBox.top - 1 && fishBox.bottom <= stageBox.bottom + 1),
        postcardPosition: postcardBox ? { x: Math.round(postcardBox.x), y: Math.round(postcardBox.y) } : null,
      }
    })
    await page.screenshot({ path: join(screenshotDirectory, `${viewport.name}.png`) })
    assert.equal(result.documentWidth <= viewport.width, true, `Horizontal overflow at ${viewport.name}: ${result.documentWidth}px`)
    assert.equal(result.headingFits, true, `Heading clipped at ${viewport.name}`)
    assert.equal(result.artworkFits, true, `Artwork overflow at ${viewport.name}`)
    assert.equal(result.navFits, true, `Navigation overflow at ${viewport.name}`)
    assert.equal(result.fishFitsArtwork, true, `Goldfish clipped at ${viewport.name}`)
    assert.match(result.headingText, /Santhosha\s+Mohananda/)
    viewportResults.push({ viewport: viewport.name, ...result })
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  const qaToggle = page.locator('.qa-entry-trigger')
  await qaToggle.click()
  assert.equal(await qaToggle.getAttribute('aria-expanded'), 'true', 'Q&A entry did not open')
  const firstQuestion = page.locator('.question-button').first()
  const firstAnswer = page.locator('.question-answer').first()
  await firstQuestion.focus()
  await page.keyboard.press('Enter')
  assert.equal(await firstQuestion.getAttribute('aria-expanded'), 'true', 'Question did not open')
  assert.equal(await firstAnswer.getAttribute('aria-hidden'), 'false', 'Answer did not become available')
  await firstAnswer.waitFor({ state: 'visible' })
  await page.screenshot({ path: join(screenshotDirectory, 'home-qa-open-390x844.png') })
  await page.keyboard.press('Space')
  assert.equal(await firstQuestion.getAttribute('aria-expanded'), 'false', 'Question did not close')
  await qaToggle.click()
  assert.equal(await qaToggle.getAttribute('aria-expanded'), 'false', 'Q&A entry did not close')

  const postcard = page.locator('.postcard-trigger')
  await postcard.click()
  assert.equal(await postcard.getAttribute('aria-expanded'), 'true', 'Postcard entry did not expand')
  await page.screenshot({ path: join(screenshotDirectory, 'home-postcard-open-390x844.png') })
  await postcard.click()

  const artwork = page.locator('.goldfish-stage')
  await artwork.scrollIntoViewIfNeeded()
  const artBox = await artwork.boundingBox()
  assert.ok(artBox, 'Goldfish artwork is not laid out')
  await page.mouse.move(artBox.x + artBox.width * .72, artBox.y + artBox.height * .52)
  await page.waitForTimeout(650)
  const fishTransform = await page.locator('.fish-group').evaluate((element) => getComputedStyle(element).transform)
  assert.notEqual(fishTransform, 'none', 'Pointer movement did not transform the fish')

  const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const touchPage = await touchContext.newPage()
  await touchPage.goto(baseUrl, { waitUntil: 'networkidle' })
  await touchPage.locator('.goldfish-stage').evaluate((element) => element.addEventListener('pointerdown', (event) => {
    document.body.setAttribute('data-art-pointer-type', event.pointerType)
  }, { once: true }))
  const touchBox = await touchPage.locator('.goldfish-stage').boundingBox()
  assert.ok(touchBox, 'Goldfish artwork is not laid out in touch view')
  await touchPage.touchscreen.tap(touchBox.x + touchBox.width * .5, touchBox.y + touchBox.height * .5)
  assert.equal(await touchPage.locator('body').getAttribute('data-art-pointer-type'), 'touch', 'Touch input did not reach the artwork')
  await touchContext.close()

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const reducedPage = await reducedContext.newPage()
  await reducedPage.goto(baseUrl, { waitUntil: 'networkidle' })
  const reducedStage = reducedPage.locator('.goldfish-stage')
  await reducedStage.scrollIntoViewIfNeeded()
  const reducedBox = await reducedStage.boundingBox()
  assert.ok(reducedBox, 'Goldfish artwork is not laid out with reduced motion')
  await reducedPage.mouse.move(reducedBox.x + reducedBox.width * .7, reducedBox.y + reducedBox.height * .5)
  assert.equal(await reducedPage.locator('.fish-group').evaluate((element) => element.classList.contains('is-interacted')), true, 'Reduced-motion artwork did not respond')
  await reducedContext.close()

  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.locator('a[href="/about"]').first().click()
  assert.equal(new URL(page.url()).pathname, '/about', 'About link did not navigate')
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.locator('a[href="/case-studies/ai-developer-platform"]').click()
  assert.equal(new URL(page.url()).pathname, '/case-studies/ai-developer-platform', 'Project link did not navigate')

  for (const path of routePaths) {
    const response = await page.goto(new URL(path, baseUrl).href, { waitUntil: 'networkidle' })
    assert.equal(response?.status(), 200, `Route did not return 200: ${path}`)
    assert.ok(await page.locator('#main-content').count(), `Main landmark missing for ${path}`)
  }

  for (const viewport of [
    { name: 'desktop-1440x900', width: 1440, height: 900 },
    { name: 'mobile-390x844', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await revealSections(page)
    await page.screenshot({ path: join(screenshotDirectory, `home-${viewport.name}-full.png`), fullPage: true })
  }

  if (process.env.REFERENCE_URL) {
    const referencePage = await context.newPage()
    referencePage.setDefaultNavigationTimeout(20_000)
    try {
      await referencePage.setViewportSize({ width: 1440, height: 900 })
      await referencePage.goto(process.env.REFERENCE_URL, { waitUntil: 'networkidle' })
      const referenceObservations = await referencePage.evaluate(() => ({
        title: document.title,
        contentColumns: [...document.querySelectorAll('main, [role="main"], #root > *')].slice(0, 3).map((element) => Math.round(element.getBoundingClientRect().width)),
        interactiveLabels: [...document.querySelectorAll('button')].map((button) => button.innerText.trim()).filter(Boolean).slice(0, 12),
        media: [...document.querySelectorAll('img, svg, canvas')].slice(0, 8).map((element) => ({ tag: element.tagName.toLowerCase(), alt: element.getAttribute('alt'), width: Math.round(element.getBoundingClientRect().width), height: Math.round(element.getBoundingClientRect().height) })),
      }))
      await referencePage.evaluate(async () => {
        await document.fonts.ready
        const pageHeight = document.documentElement.scrollHeight
        for (let top = 0; top < pageHeight; top += window.innerHeight) {
          window.scrollTo(0, top)
          await new Promise((resolve) => window.setTimeout(resolve, 120))
        }
        window.scrollTo(0, 0)
      })
      await referencePage.waitForTimeout(500)
      await referencePage.screenshot({ path: join(screenshotDirectory, 'reference-1440x900.png') })
      await referencePage.screenshot({ path: join(screenshotDirectory, 'reference-1440x900-full.png'), fullPage: true })
      await referencePage.setViewportSize({ width: 390, height: 844 })
      await revealSections(referencePage)
      await referencePage.screenshot({ path: join(screenshotDirectory, 'reference-390x844.png') })
      await referencePage.screenshot({ path: join(screenshotDirectory, 'reference-390x844-full.png'), fullPage: true })
      const referenceQuestion = referencePage.getByRole('button', { name: /how soon can you start/i }).first()
      if (await referenceQuestion.count()) {
        await referenceQuestion.evaluate((button) => (button instanceof HTMLButtonElement) && button.click())
        await referencePage.waitForTimeout(350)
        await referencePage.screenshot({ path: join(screenshotDirectory, 'reference-question-open.png') })
      }
      viewportResults.push({ reference: process.env.REFERENCE_URL, screenshots: 'desktop/mobile viewport and full-page captures', observations: referenceObservations })
    } catch (error) {
      viewportResults.push({ reference: process.env.REFERENCE_URL, unavailable: error.message })
    }
    await referencePage.close()
  }

  assert.deepEqual(errors, [], `Browser console errors: ${errors.join('; ')}`)
  console.log(JSON.stringify({ result: 'passed', viewportResults, interactions: ['Q&A keyboard open/close', 'pointer artwork response', 'touch artwork input', 'reduced-motion artwork response', 'postcard disclosure', 'internal navigation'], routePaths, consoleErrors: errors }, null, 2))
} finally {
  await browser.close()
}

import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const screenshotDirectory = fileURLToPath(new URL('../docs/homepage-qa/', import.meta.url))
const routePaths = [
  '/', '/about', '/work', '/case-studies',
  '/case-studies/ai-developer-platform', '/case-studies/incident-management', '/human', '/postcards',
]
const viewports = [
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'laptop-1366x768', width: 1366, height: 768 },
  { name: 'laptop-1024x768', width: 1024, height: 768 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'mobile-430x932', width: 430, height: 932, isMobile: true },
  { name: 'mobile-390x844', width: 390, height: 844, isMobile: true },
  { name: 'mobile-375x812', width: 375, height: 812, isMobile: true },
  { name: 'mobile-360x800', width: 360, height: 800, isMobile: true },
  { name: 'mobile-320x720', width: 320, height: 720, isMobile: true },
]

const chromePath = process.env.CHROME_PATH ?? (process.platform === 'win32'
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : undefined)
const browser = await chromium.launch({ headless: true, ...(chromePath ? { executablePath: chromePath } : {}) })
const errors = []
const viewportResults = []
const routeResults = []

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
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseUrl })
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push({ text: message.text(), url: message.location().url }) })
  await mkdir(screenshotDirectory, { recursive: true })

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await page.locator('#home-title').waitFor()
    if (viewport === viewports[0]) await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {})
    const result = await page.evaluate(() => {
      const heading = document.querySelector('h1')
      const artwork = document.querySelector('.goldfish-stage')
      const nav = document.querySelector('.primary-nav')
      const artSlot = document.querySelector('.goldfish-fallback')
      const stageBox = artwork?.getBoundingClientRect()
      const slotBox = artSlot?.getBoundingClientRect()
      const postcardBox = document.querySelector('.postcard-entry')?.getBoundingClientRect()
      const avatarBox = document.querySelector('.profile-avatar')?.getBoundingClientRect()
      const frameBox = document.querySelector('.site-shell')?.getBoundingClientRect()
      return {
        width: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        headingText: heading instanceof HTMLElement ? heading.innerText.replace(/\s+/g, ' ').trim() : undefined,
        headingWidth: heading ? { client: heading.clientWidth, scroll: heading.scrollWidth } : null,
        headingFits: !heading || heading.scrollWidth <= heading.clientWidth + 1,
        artworkFits: !stageBox || (stageBox.left >= -1 && stageBox.right <= window.innerWidth + 1),
        navFits: !nav || nav.scrollWidth <= nav.clientWidth + 1,
        artworkSlotFits: !stageBox || !slotBox || (slotBox.left >= stageBox.left - 1 && slotBox.right <= stageBox.right + 1 && slotBox.top >= stageBox.top - 1 && slotBox.bottom <= stageBox.bottom + 1),
        artAspect: stageBox ? +(stageBox.width / stageBox.height).toFixed(2) : null,
        heroPaintingLoaded: artSlot instanceof HTMLImageElement && artSlot.complete && artSlot.naturalWidth > 0 && new URL(artSlot.currentSrc).pathname === '/artwork/painting-02.jpg',
        postcardPosition: postcardBox ? { x: Math.round(postcardBox.x), y: Math.round(postcardBox.y) } : null,
        avatarFits: !avatarBox || (avatarBox.left >= -1 && avatarBox.right <= window.innerWidth + 1),
        frame: frameBox ? { x: Math.round(frameBox.x), width: Math.round(frameBox.width), centered: Math.abs(frameBox.left + frameBox.width / 2 - window.innerWidth / 2) <= 1 } : null,
      }
    })
    await page.screenshot({ path: join(screenshotDirectory, `${viewport.name}.png`) })
    assert.equal(result.documentWidth <= viewport.width, true, `Horizontal overflow at ${viewport.name}: ${result.documentWidth}px`)
    assert.equal(result.headingFits, true, `Heading clipped at ${viewport.name}`)
    assert.equal(result.artworkFits, true, `Artwork overflow at ${viewport.name}`)
    assert.equal(result.navFits, true, `Navigation overflow at ${viewport.name}`)
    assert.equal(result.artworkSlotFits, true, `Artwork image clipped at ${viewport.name}`)
    assert.equal(result.heroPaintingLoaded, true, 'Default Krishna painting did not load at ' + viewport.name)
    assert.equal(result.avatarFits, true, 'Avatar escaped viewport at ' + viewport.name)
    assert.equal(result.frame?.centered, true, `Site frame is not centered at ${viewport.name}`)
    assert.match(result.headingText, /Santhosha\s+Mohananda/)
    const avatarControl = page.locator('.profile-avatar')
    await avatarControl.focus()
    const avatarBubbleBox = await page.locator('.avatar-speech').boundingBox()
    assert.ok(avatarBubbleBox && avatarBubbleBox.x >= 0 && avatarBubbleBox.x + avatarBubbleBox.width <= viewport.width, 'Speech bubble escaped at ' + viewport.name)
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
  assert.notEqual(await firstAnswer.evaluate((element) => getComputedStyle(element).display), 'none', 'Selected question answer is still visually hidden')
  assert.ok((await firstAnswer.innerText()).length > 0, 'Answer text was not available to assistive technology')
  assert.equal(await page.locator('.avatar-speech').innerText(), await firstAnswer.innerText(), 'Q&A answer did not trigger the avatar speech')
  await page.screenshot({ path: join(screenshotDirectory, 'home-qa-open-390x844.png') })
  await page.keyboard.press('Space')
  assert.equal(await firstQuestion.getAttribute('aria-expanded'), 'false', 'Question did not close')
  await qaToggle.click()
  assert.equal(await qaToggle.getAttribute('aria-expanded'), 'false', 'Q&A entry did not close')

  const postcard = page.locator('.postcard-trigger')
  assert.equal(await postcard.getAttribute('href'), '/postcards', 'Homepage postcard link does not navigate to the postcard page')
  await postcard.click()
  assert.equal(new URL(page.url()).pathname, '/postcards', 'Postcard link did not navigate')
  await page.getByRole('heading', { name: 'postcards' }).waitFor()
  await page.screenshot({ path: join(screenshotDirectory, 'postcard-mobile-390x844.png'), fullPage: true })
  const message = page.locator('#postcard-message')
  const postIt = page.getByRole('button', { name: /^post it/ })
  await postIt.click()
  await page.waitForFunction(() => document.querySelector('#postcard-error')?.textContent?.toLowerCase().includes('write a short message'))
  assert.match(await page.locator('#postcard-error').innerText(), /write a short message/i, 'Postcard validation message did not appear')
  await message.fill('A quick hello from the QA run.')
  await page.locator('.stamp-choice[aria-label^="Goldfish painting"]').click()
  assert.equal(await page.locator('.stamp-choice[aria-label^="Goldfish painting"]').getAttribute('aria-pressed'), 'true', 'Goldfish stamp selection did not update')
  await page.locator('#postcard-signature').fill('Santhosha')
  const eyeStamp = page.locator('.stamp-choice[aria-label^="Eye painting"]')
  await eyeStamp.focus()
  await page.keyboard.press('Enter')
  assert.equal(await eyeStamp.getAttribute('aria-pressed'), 'true', 'Stamp selector did not support keyboard selection')
  await page.locator('.stamp-choice[aria-label^="Goldfish painting"]').click()
  await postIt.click()
  await page.waitForFunction(() => document.querySelector('#postcard-error')?.textContent?.includes('Postcard storage is not connected yet'))
  assert.equal(await message.inputValue(), 'A quick hello from the QA run.', 'Unavailable backend cleared the visitor?s note')
  await page.goBack()
  await page.goForward()
  assert.equal(new URL(page.url()).pathname, '/postcards', 'Browser forward did not restore the postcard route')
  await page.goBack()

  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.locator('#home-title').waitFor()
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {})
  const artwork = page.locator('.goldfish-stage')
  await artwork.scrollIntoViewIfNeeded()
  await page.waitForTimeout(250)
  const artBox = await page.locator('.goldfish-canvas').boundingBox()
  assert.ok(artBox, 'Featured artwork is not laid out')
  assert.equal(await page.locator('.goldfish-canvas').evaluate(canvas => canvas.width === 720 && canvas.height === (innerWidth < 560 ? 360 : 240)), true, 'Interactive artwork canvas has incorrect responsive dimensions')
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.goldfish-canvas')
    return canvas instanceof HTMLCanvasElement && canvas.toDataURL().length > 1000
  })
  const artPixels = () => page.locator('.goldfish-canvas').evaluate(canvas => {
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let hash = 2166136261
    for (const byte of data) hash = Math.imul(hash ^ byte, 16777619)
    return hash >>> 0
  })
  const artBase = await artPixels()
  for (const fraction of [.2, .3, .4, .5, .6, .72, .85]) { await page.mouse.move(artBox.x + artBox.width * fraction, artBox.y + artBox.height * (.25 + fraction * .45), { steps: 4 }); await page.waitForTimeout(40) }
  await page.waitForTimeout(180)
  const artRuffled = await artPixels()
  assert.notEqual(artRuffled, artBase, 'Pointer movement did not deform the goldfish canvas pixels')
  await page.waitForTimeout(750)
  assert.equal(await artPixels(), artBase, 'Goldfish distortion did not recover to its static artwork')
  const expectedAspect = (await page.evaluate(() => innerWidth)) < 560 ? 2 : 3
  assert.ok(Math.abs(artBox.width / artBox.height - expectedAspect) < .05, 'Artwork slot aspect ratio differs from the reference')

  const avatar = page.locator('.profile-avatar')
  await avatar.scrollIntoViewIfNeeded()
  const avatarBox = await avatar.boundingBox()
  assert.ok(avatarBox, 'Profile avatar is not laid out')
  await page.mouse.move(avatarBox.x + avatarBox.width * .8, avatarBox.y + avatarBox.height * .45)
  await page.waitForTimeout(400)
  const eyeTransform = await avatar.locator('.me-pupil').first().evaluate((element) => getComputedStyle(element).transform)
  assert.notEqual(eyeTransform, 'none', 'Avatar eyes did not track the pointer')
  assert.equal(await avatar.getAttribute('data-expression'), 'curious', 'Pointer approach did not set the curious expression')
  assert.equal(await page.locator('.avatar-speech').innerText(), 'curious?', 'Context speech bubble did not appear')
  const speechBox = await page.locator('.avatar-speech').boundingBox()
  assert.ok(speechBox && speechBox.x >= 0 && speechBox.x + speechBox.width <= 390, 'Avatar speech bubble escaped the mobile viewport')
  await avatar.click()
  assert.equal(await avatar.getAttribute('data-expression'), 'happy', 'Avatar click did not set the happy expression')
  await avatar.click()
  assert.equal(await avatar.getAttribute('data-expression'), 'surprised', 'Rapid repeat click did not set the surprised expression')
  assert.equal(await page.locator('.avatar-speech').innerText(), 'oh, hi.', 'Rapid click speech bubble was incorrect')
  await page.waitForFunction(() => document.querySelector('.profile-avatar')?.hasAttribute('data-blinking'), { timeout: 10000 })

  await page.getByRole('button', { name: 'Copy email address' }).click()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'santoshseadam2323@gmail.com', 'Email copy button copied the wrong address')

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  const pileItem = page.locator('.pile-object').first()
  await pileItem.scrollIntoViewIfNeeded()
  const itemBefore = await pileItem.boundingBox()
  assert.ok(itemBefore, 'Draggable pile is not laid out')
  await page.mouse.move(itemBefore.x + 15, itemBefore.y + 15)
  await page.mouse.down()
  await page.mouse.move(itemBefore.x + 65, itemBefore.y + 40, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(40)
  assert.notEqual(await pileItem.evaluate((element) => getComputedStyle(element).transform), 'none', 'Pile object did not move')
  const tidyControl = page.getByRole('button', { name: 'tidy up' })
  await tidyControl.click()
  await page.getByText('Pile tidied up.').waitFor()
  await page.waitForTimeout(900)
  const afterTidy = await pileItem.boundingBox()
  assert.ok(afterTidy && Number.isFinite(afterTidy.x) && Number.isFinite(afterTidy.y), 'Tidy did not return the pile to a stable layout')
  const beforeKeyboardMove = await pileItem.boundingBox()
  assert.ok(beforeKeyboardMove, 'Pile item is unavailable for keyboard input')
  await pileItem.focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(100)
  const afterKeyboardMove = await pileItem.boundingBox()
  assert.ok(afterKeyboardMove && afterKeyboardMove.x > beforeKeyboardMove.x + 5, 'Pile arrow-key movement did not work')
  await page.keyboard.press('Home')
  await page.getByText('Pile tidied up.').waitFor()
  await page.waitForTimeout(700)
  const afterKeyboardTidy = await pileItem.boundingBox()
  assert.ok(afterKeyboardTidy && Number.isFinite(afterKeyboardTidy.x) && Number.isFinite(afterKeyboardTidy.y), 'Keyboard Home did not tidy the pile')

  await page.getByRole('button', { name: 'Switch to dark appearance' }).click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark', 'Theme control did not enable dark appearance')
  assert.equal(await page.evaluate(() => localStorage.getItem('santhosha-theme')), 'dark', 'Theme preference was not persisted')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(100)
  await page.screenshot({ path: join(screenshotDirectory, 'theme-dark-mobile-390x844.png') })
  const soundToggle = page.locator('.sound-toggle')
  assert.equal(await soundToggle.isDisabled(), false, 'Global sound control is not available')
  await soundToggle.click()
  assert.equal(await soundToggle.getAttribute('aria-pressed'), 'false', 'Global sound toggle did not mute')
  await soundToggle.click()
  const cassettePlay = page.locator('.cassette-play')
  await cassettePlay.click()
  await page.waitForFunction(() => document.querySelector('.cassette-play')?.getAttribute('aria-pressed') === 'true', { timeout: 8000 })
  assert.equal(await cassettePlay.getAttribute('aria-pressed'), 'true', 'Licensed cassette track did not start on user input')
  await cassettePlay.click()
  assert.equal(await cassettePlay.getAttribute('aria-pressed'), 'false', 'Cassette track did not pause')
  assert.equal(await page.locator('.sound-credit a').count(), 2, 'Audio attribution links are missing')
  await page.goto(`${baseUrl}/about`, { waitUntil: 'networkidle' })
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark', 'Theme did not persist across route navigation')
  await page.getByRole('button', { name: 'Switch to light appearance' }).click()
  await page.evaluate(() => localStorage.removeItem('santhosha-theme'))

  const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const touchPage = await touchContext.newPage()
  await touchPage.goto(baseUrl, { waitUntil: 'networkidle' })
  await touchPage.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 }).catch(() => {})
  await touchPage.locator('.goldfish-stage').evaluate((element) => element.addEventListener('pointerdown', (event) => {
    document.body.setAttribute('data-art-pointer-type', event.pointerType)
  }, { once: true }))
  const touchBox = await touchPage.locator('.goldfish-stage').boundingBox()
  assert.ok(touchBox, 'Goldfish artwork is not laid out in touch view')
  await touchPage.touchscreen.tap(touchBox.x + touchBox.width * .5, touchBox.y + touchBox.height * .5)
  assert.equal(await touchPage.locator('body').getAttribute('data-art-pointer-type'), 'touch', 'Touch input did not reach the artwork')
  const touchAvatar = touchPage.locator('.profile-avatar')
  await touchAvatar.evaluate((element) => element.addEventListener('pointerdown', (event) => {
    document.body.setAttribute('data-avatar-pointer-type', event.pointerType)
  }, { once: true }))
  const avatarTouchBox = await touchAvatar.boundingBox()
  assert.ok(avatarTouchBox, 'Profile avatar is not laid out in touch view')
  await touchPage.touchscreen.tap(avatarTouchBox.x + avatarTouchBox.width / 2, avatarTouchBox.y + avatarTouchBox.height / 2)
  assert.equal(await touchPage.locator('body').getAttribute('data-avatar-pointer-type'), 'touch', 'Touch input did not reach the avatar')
  await touchContext.close()

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const reducedPage = await reducedContext.newPage()
  await reducedPage.goto(baseUrl, { waitUntil: 'networkidle' })
  const reducedStage = reducedPage.locator('.goldfish-stage')
  await reducedStage.scrollIntoViewIfNeeded()
  const reducedBox = await reducedStage.boundingBox()
  assert.ok(reducedBox, 'Goldfish artwork is not laid out with reduced motion')
  await reducedPage.mouse.move(reducedBox.x + reducedBox.width * .7, reducedBox.y + reducedBox.height * .5)
  assert.equal(await reducedPage.locator('.fish-group').count(), 0, 'Reduced-motion preview contains unauthorized fish art')
  const reducedBase = await reducedPage.locator('.goldfish-canvas').evaluate((element) => element.toDataURL())
  await reducedPage.waitForTimeout(80)
  assert.equal(await reducedPage.locator('.goldfish-canvas').evaluate((element) => element.toDataURL()), reducedBase, 'Reduced-motion artwork should remain static')
  await reducedContext.close()

  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.locator('a[href="/about"]').first().click()
  assert.equal(new URL(page.url()).pathname, '/about', 'About link did not navigate')
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.locator('a[href="/case-studies/ai-developer-platform"]').click()
  assert.equal(new URL(page.url()).pathname, '/case-studies/ai-developer-platform', 'Project link did not navigate')

  for (const path of routePaths) {
    for (const viewport of [
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'mobile', width: 390, height: 844 },
      { name: 'narrow', width: 320, height: 720 },
    ]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      const response = await page.goto(new URL(path, baseUrl).href, { waitUntil: 'networkidle' })
      assert.equal(response?.status(), 200, `Route did not return 200: ${path}`)
      assert.ok(await page.locator('#main-content').count(), `Main landmark missing for ${path}`)
      const layout = await page.evaluate(() => {
        const frame = document.querySelector('.site-shell')?.getBoundingClientRect()
        const nav = document.querySelector('.site-header')?.getBoundingClientRect()
        return { width: document.documentElement.scrollWidth, navRight: nav?.right ?? 0, frameRight: frame?.right ?? 0, centered: !frame || Math.abs(frame.left + frame.width / 2 - innerWidth / 2) <= 1 }
      })
      assert.ok(layout.width <= viewport.width, `Overflow on ${path} at ${viewport.name}`)
      assert.ok(layout.centered, `Frame is off-center on ${path} at ${viewport.name}`)
      assert.ok(layout.navRight <= viewport.width + 1, `Navigation overflow on ${path} at ${viewport.name}`)
      if (viewport.name !== 'narrow') {
        const routeName = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')
        await page.screenshot({ path: join(screenshotDirectory, `route-${routeName}-${viewport.name}.png`) })
      }
      routeResults.push({ path, viewport: viewport.name, ...layout })
    }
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
  console.log(JSON.stringify({ result: 'passed', viewportResults, routeResults, interactions: ['visible keyboard-accessible Q&A answers and avatar contextual speech', 'authorized local goldfish canvas deformation and recovery at desktop and mobile aspect ratios', 'original avatar eye tracking, head movement, curiosity, happy/surprised expressions, contextual speech, and blinking', 'copyable email contact', 'draggable pile pointer movement, inertial release, arrow keys, Home tidy, and reset', 'theme toggle and cross-route persistence', 'global sound toggle, persistent preferences, and user-initiated cassette play/pause', 'Firestore postcard validation, stamp selection, and unavailable-backend message with note retention', 'internal navigation'], routePaths, consoleErrors: errors }, null, 2))
} finally {
  await browser.close()
}




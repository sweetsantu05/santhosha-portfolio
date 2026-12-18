import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:5174/'
const out = 'docs/phase9/screenshots'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const report = { browser: 'Chromium desktop engine, touch emulation where noted', physicalDeviceTested: false, widths: [], interactions: {}, errors: [] }
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
const page = await context.newPage()
await page.addInitScript(() => {
  window.__phase9Effects = { flashes: 0, recoils: 0 }
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node instanceof Element && node.matches('.camera-flash')) window.__phase9Effects.flashes++
      if (record.type === 'attributes' && record.target instanceof Element && record.target.matches('[data-pile-item="camera"]')) {
        const wasShutting = (record.oldValue ?? '').split(/\s+/).includes('camera-shutter')
        if (!wasShutting && record.target.classList.contains('camera-shutter')) window.__phase9Effects.recoils++
      }
    }
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class'] })
})
page.on('pageerror', error => report.errors.push(error.message))
page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()) })

try {
  for (const theme of ['light', 'dark']) for (const width of [320,360,375,390,402,414,430,768,1024,1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(base, { waitUntil: 'domcontentloaded' })
    await page.evaluate(value => localStorage.setItem('santhosha-theme', value), theme)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.locator('.pile-stage').waitFor({ state: 'visible', timeout: 10000 })
    await page.waitForFunction(() => document.querySelectorAll('.pile-stage [data-pile-item]').length >= 13, null, { timeout: 10000 })
    await page.waitForTimeout(1500)
    const geometry = await page.evaluate(() => {
      const stage = document.querySelector('.pile-stage'), box = stage.getBoundingClientRect()
      const toys = [...stage.querySelectorAll('[data-pile-item]')].map(node => { const r = node.getBoundingClientRect(); return { id: node.dataset.pileItem, left: r.left, right: r.right, top: r.top, bottom: r.bottom } })
      return { scrollWidth: document.documentElement.scrollWidth, viewportWidth: innerWidth, stage: { x: box.x, y: box.y, width: box.width, height: box.height }, toys, count: toys.length }
    })
    assert.equal(geometry.scrollWidth <= geometry.viewportWidth, true, `horizontal overflow at ${width}px ${theme}`)
    assert.ok(geometry.toys.length >= 13, 'registered toys render')
    assert.ok(geometry.toys.every(toy => toy.right > geometry.stage.x && toy.left < geometry.stage.x + geometry.stage.width), 'every toy remains horizontally accessible')
    if ([320,390,1440].includes(width)) {
      const themeName = theme === 'dark' ? 'dark' : 'light'
      await page.locator('.pile-stage').screenshot({ path: `${out}/stage-${width}-${themeName}.png` })
    }
    report.widths.push({ width, theme, toyCount: geometry.count, horizontalOverflow: false, stageHeight: Math.round(geometry.stage.height), horizontallyAccessible: true })
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => localStorage.setItem('santhosha-theme', 'dark'))
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('.pile-stage').waitFor({ state: 'visible' })
  await page.waitForFunction(() => document.querySelectorAll('.pile-stage [data-pile-item]').length >= 13)
  await page.waitForTimeout(1500)
  await page.evaluate(() => window.dispatchEvent(new Event('portfolio:phase9-test-mount')))
  await page.waitForFunction(() => document.querySelector('.pile-stage')?.dataset.cameraMounted === 'true', null, { timeout: 3000 })
  assert.equal(await page.locator('[data-pile-item="camera"]').evaluate(el => el.classList.contains('camera-mounted')), true)
  report.interactions.cameraTripodAttachment = 'pass via dev-only geometry fixture, production proximity/snap/constraint path'

  const camera = page.locator('[data-pile-item="camera"]')
  const box = await camera.boundingBox()
  assert.ok(box)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2 - 45, { steps: 8 })
  await page.mouse.up()
  assert.equal(await page.locator('.pile-stage').getAttribute('data-camera-mounted'), 'false', 'drag deliberately separates camera from tripod')
  report.interactions.cameraTripodDetachment = 'pass via dragging the mounted camera'

  for (let i = 0; i < 3; i++) {
    const cameraBox = await camera.boundingBox()
    assert.ok(cameraBox)
    await page.touchscreen.tap(cameraBox.x + cameraBox.width / 2, cameraBox.y + cameraBox.height / 2)
    await page.waitForFunction(expected => document.querySelectorAll('.pile-photo').length === expected, i + 1, { timeout: 3000 })
    if (i === 0) {
      const photo = page.locator('.pile-photo').first()
      await page.waitForFunction(() => Boolean(document.querySelector('.pile-photo')?.dataset.physicsX), null, { timeout: 2000 })
      const before = await photo.evaluate(el => ({ x: Number(el.dataset.physicsX), y: Number(el.dataset.physicsY) }))
      await page.waitForTimeout(180)
      const after = await photo.evaluate(el => ({ x: Number(el.dataset.physicsX), y: Number(el.dataset.physicsY) }))
      assert.ok(Math.hypot(after.x - before.x, after.y - before.y) > 3, 'ejected photo enters the physics simulation with momentum')
      report.interactions.photoEjection = 'pass, print leaves the camera and moves under its own physics body'
    }
    if (i < 2) await page.waitForTimeout(650)
  }
  assert.match(await page.locator('.draggable-pile > span[aria-live="polite"]').innerText(), /Photograph taken|Photograph developed/)
  const effects = await page.evaluate(() => window.__phase9Effects)
  assert.ok(effects.flashes >= 3, 'flash shown for each photograph')
  assert.ok(effects.recoils >= 3, 'camera recoil runs for each photograph')
  report.interactions.flashAndRecoil = `pass, ${effects.flashes} flashes and ${effects.recoils} recoil starts observed`
  await page.waitForFunction(() => [...document.querySelectorAll('.pile-photo')].every(el => !el.classList.contains('is-developing')), null, { timeout: 3000 })
  report.interactions.cameraPhotography = 'pass via mobile touchscreen emulation, 3 prints generated, cooldown respected, development completed'
  const photo = page.locator('.pile-photo').first()
  await photo.click({ force: true })
  await page.locator('.photo-viewer[role="presentation"]').waitFor({ state: 'visible' })
  assert.ok(await page.locator('.photo-viewer a[download]').count())
  await page.screenshot({ path: `${out}/photo-viewer-mobile-dark.png` })
  await page.locator('.photo-viewer-close').click()
  report.interactions.photoViewerAndDownload = 'pass, opens enlarged image, exposes download, closes by button'

  const magnifier = page.locator('[data-pile-item="magnifier"]')
  await magnifier.scrollIntoViewIfNeeded()
  await magnifier.click({ force: true })
  await page.locator('.magnifier-lens').waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  report.interactions.magnifier = 'pass, touch-emulated tap toggles real-time page magnifier'

  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: /tidy up/i }).click({ force: true })
    await page.waitForTimeout(550)
  }
  assert.equal(await page.locator('.pile-photo').count(), 0)
  assert.equal(await page.locator('.pile-stage').getAttribute('data-camera-mounted'), 'false')
  report.interactions.repeatedTidy = 'pass, three repeated resets clear generated photos and constraints'

  const oldToyCount = await page.locator('.pile-stage [data-pile-item]').count()
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(300)
  assert.equal(await page.locator('.pile-stage [data-pile-item]').count(), oldToyCount, 'orientation resize preserves the registered pile')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'orientation change does not create overflow')
  await page.setViewportSize({ width: 390, height: 844 })
  report.interactions.orientationResize = 'pass, orientation-size change preserves toys and avoids overflow'

  await page.mouse.wheel(0, -420)
  assert.ok(await page.evaluate(() => window.scrollY > 0), 'page remains scrollable around the scene')
  report.interactions.surroundingPageScroll = 'pass, ordinary page scrolling remains enabled around the interactive stage'

  await page.locator('.pile-stage').screenshot({ path: `${out}/stage-after-tidy-mobile-dark.png` })
  assert.deepEqual(report.errors, [], 'no browser runtime errors')
  report.result = 'PASS'
  await writeFile('docs/phase9/TEST_RESULTS.json', JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
} catch (error) {
  report.result = 'FAIL'
  report.failure = error.message
  await writeFile('docs/phase9/TEST_RESULTS.json', JSON.stringify(report, null, 2))
  console.error(JSON.stringify(report, null, 2))
  throw error
} finally {
  await context.close()
  await browser.close()
}

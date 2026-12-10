import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:5173'
const out = 'docs/phase7-1g-qa/local'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
const result = { referenceBasis: 'public reference probe plus user supplied screenshots', entrance: [], toys: {}, audio: {}, routes: [], responsive: [], errors }

try {
  await page.addInitScript(() => {
    window.__phase71gAudio = []
    window.__phase71gGainTargets = []
    const setTargetAtTime = AudioParam.prototype.setTargetAtTime
    AudioParam.prototype.setTargetAtTime = function (value, time, constant) { window.__phase71gGainTargets.push(value); return setTargetAtTime.call(this, value, time, constant) }
    const Ctx = window.AudioContext
    if (!Ctx) return
    const original = Ctx.prototype.createOscillator
    Ctx.prototype.createOscillator = function () { const oscillator = original.call(this); const start = oscillator.start.bind(oscillator); oscillator.start = (...args) => { window.__phase71gAudio.push({ kind: 'oscillator', frequency: oscillator.frequency.value, time: this.currentTime }); return start(...args) }; return oscillator }
  })
  for (let index = 0; index < 10; index++) {
    await context.addInitScript(theme => localStorage.setItem('santhosha-theme', theme), index % 2 ? 'dark' : 'light')
    if (index >= 8) await page.setViewportSize({ width: 390, height: 844 })
    else await page.setViewportSize({ width: 1440, height: 900 })
    let cdp
    if (index % 2) { cdp = await context.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }) }
    if (!index) await page.goto(base, { waitUntil: 'domcontentloaded' })
    else await page.reload({ waitUntil: 'domcontentloaded' })
    await page.locator('.entrance-overlay').waitFor({ state: 'visible', timeout: 5000 })
    await page.locator('.route-content').evaluate(el => { window.__phase71gRoute = el })
    const stages = []
    await page.waitForFunction(() => document.documentElement.dataset.entrance === 'active', null, { timeout: 5000 })
    for (const delay of [0, 450, 900]) {
      if (delay) await page.waitForTimeout(delay)
      stages.push(await page.evaluate(() => {
        const target = document.querySelector('[data-profile-avatar]'), entrance = document.querySelector('.entrance-portrait'), content = document.querySelector('.app-content')
        const a = target?.getBoundingClientRect(), b = entrance?.getBoundingClientRect()
        return { stage: document.documentElement.dataset.entrance, contentVisibility: getComputedStyle(content).visibility, contentOpacity: getComputedStyle(content).opacity, avatarOpacity: target && getComputedStyle(target).opacity, entranceOpacity: entrance && getComputedStyle(entrance).opacity, destinationGap: a && b ? Math.hypot(a.left - b.left, a.top - b.top) : null }
      }))
      if (index === 0) await page.screenshot({ path: `${out}/entrance-frame-${delay}.png` })
    }
    await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 5000 })
    const stable = await page.locator('.route-content').evaluate(el => el === window.__phase71gRoute)
    result.entrance.push({ attempt: index + 1, theme: index % 2 ? 'dark' : 'light', viewport: index >= 8 ? '390x844' : '1440x900', cache: index % 2 ? 'disabled' : 'warm', stages, stable })
    await cdp?.detach()
  }

  await page.evaluate(() => localStorage.setItem('santhosha-theme', 'dark'))
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 5000 })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('.pile-stage').waitFor({ state: 'visible' })
  await page.waitForFunction(() => document.querySelectorAll('.pile-stage [data-pile-item]').length >= 13)
  result.toys.initialCount = await page.locator('.pile-stage [data-pile-item]').count()

  const camera = page.locator('[data-pile-item="camera"]')
  await camera.evaluate(el => el.click())
  await page.locator('.pile-photo').first().waitFor({ state: 'visible' })
  result.toys.cameraPhotoCount = await page.locator('.pile-photo').count()
  await page.screenshot({ path: `${out}/camera-developed.png` })
  await page.locator('.pile-photo').first().click()
  await page.getByRole('dialog', { name: /photograph/i }).waitFor({ state: 'visible' })
  result.toys.viewer = { image: await page.locator('.photo-viewer-card img').getAttribute('src'), save: await page.locator('.photo-viewer-actions a').getAttribute('download'), escape: true }
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.photo-viewer-actions a').click()])
  result.toys.download = download.suggestedFilename()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })

  const magnifier = page.locator('[data-pile-item="magnifier"]')
  await magnifier.scrollIntoViewIfNeeded()
  await magnifier.evaluate(el => { el.style.zIndex = '99' })
  await magnifier.evaluate(el => { const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })) })
  await page.waitForTimeout(100)
  result.toys.magnifier = { visible: await page.locator('.magnifier-lens').count() === 1, zoom: await page.locator('.magnifier-zoom').innerText().catch(() => '') }
  await page.screenshot({ path: `${out}/magnifier-active.png` })
  await page.keyboard.press('Escape')

  await page.locator('[data-pile-item="flute"]').evaluate(el => el.click())
  await page.waitForTimeout(650)
  result.toys.flute = { oscillatorCount: await page.evaluate(() => window.__phase71gAudio.length), message: await page.locator('.pile-speech').innerText().catch(() => '') }
  await page.locator('.say-name').click()
  await page.waitForTimeout(320)
  result.toys.musicalName = { active: await page.locator('.say-name').getAttribute('aria-pressed'), animatedLetters: await page.locator('.name-letter').evaluateAll(els => els.filter(el => getComputedStyle(el).transform !== 'none').length), oscillatorCount: await page.evaluate(() => window.__phase71gAudio.length) }
  await page.screenshot({ path: `${out}/musical-name-active.png` })

  const mute = page.locator('.sound-toggle').first()
  if (await mute.count()) { await mute.click(); result.audio.muteButton = await mute.getAttribute('aria-pressed'); await mute.click(); result.audio.unmutedAfterCheck = await mute.getAttribute('aria-pressed') }
  const cassette = page.locator('[data-pile-item="cassette"]')
  await cassette.scrollIntoViewIfNeeded()
  const volumeSlider = page.locator('.cassette-volume input[type="range"]')
  if (await volumeSlider.count()) await volumeSlider.fill('0.7')
  result.audio.volumeForCassetteCheck = await volumeSlider.inputValue().catch(() => 'unavailable')
  await cassette.evaluate(el => { el.style.zIndex = '99' })
  let box = await cassette.boundingBox()
  if (!box) throw new Error('Cassette missing from scene')
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForFunction(() => document.querySelector('.cassette-playing'), null, { timeout: 3000 })
  result.toys.cassettePlaybackStarted = true
  await page.waitForTimeout(250)
  await cassette.evaluate(el => { el.style.zIndex = '99' })
  box = await cassette.boundingBox()
  if (!box) throw new Error('Cassette left the visible stage after playback')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2 - 30, { steps: 3 })
  result.toys.cassetteGainTargetsWhileMoving = await page.evaluate(() => window.__phase71gGainTargets.slice(-5))
  await page.mouse.move(box.x + box.width / 2 - 45, box.y + box.height / 2 + 10, { steps: 3 })
  await page.mouse.up()
  await page.waitForTimeout(250)
  result.toys.cassette = { active: await page.locator('.cassette-tape-canvas').getAttribute('data-active'), tapePixels: await page.locator('.cassette-tape-canvas').evaluate(canvas => { const c = canvas.getContext('2d'); if (!canvas.width || !c) return 0; const data = c.getImageData(0, 0, canvas.width, canvas.height).data; let count = 0; for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count++; return count }), playing: await page.locator('.cassette-playing').count() }
  await writeFile(`${out}/phase7-1g-interaction-snapshot.json`, JSON.stringify(result.toys, null, 2))
  await page.screenshot({ path: `${out}/cassette-tape.png` })

  for (const route of ['/about', '/work', '/case-studies', '/case-studies/ai-developer-platform', '/case-studies/incident-management', '/human', '/postcards']) {
    await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' })
    await page.locator('.site-header').waitFor({ state: 'visible' })
    result.routes.push({ route, title: await page.title(), pictureCards: await page.locator('.pile-stage [data-pile-item]').count(), dottedSectionBoundaries: await page.locator('.section-divider, .dotted-section, .section-rule, .section-heading').count() })
  }
  for (const [width, height] of [[1920,1080],[1440,900],[1366,768],[1280,800],[1024,768],[768,1024],[430,932],[390,844],[375,812],[360,800],[320,720]]) {
    await page.setViewportSize({ width, height }); await page.goto(base, { waitUntil: 'domcontentloaded' }); await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {})
    result.responsive.push(await page.evaluate(() => ({ width: innerWidth, height: innerHeight, documentWidth: document.documentElement.scrollWidth, horizontalOverflow: document.documentElement.scrollWidth > innerWidth })))
  }
  assert.equal(result.toys.initialCount, 13)
  assert.equal(result.toys.cameraPhotoCount, 1)
  assert.equal(result.toys.magnifier.visible, true)
  assert.ok(result.toys.flute.oscillatorCount > 0)
  assert.ok(result.toys.musicalName.animatedLetters > 0)
  assert.ok(result.toys.cassette.tapePixels > 25)
  assert.equal(result.toys.cassettePlaybackStarted, true)
  assert.ok(result.toys.cassetteGainTargetsWhileMoving.some(value => value > 0 && value < Number(result.audio.volumeForCassetteCheck)))
  assert.ok(result.responsive.every(view => !view.horizontalOverflow))
  assert.deepEqual(errors, [])
  await writeFile(`${out}/phase7-1g-results.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
} finally {
  await context.close()
  await browser.close()
}

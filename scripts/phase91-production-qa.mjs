import { strict as assert } from 'node:assert'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:4174/'
const out = 'docs/phase9.1/screenshots'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const mediaResponses = []
page.on('response', response => { if (new URL(response.url()).pathname.startsWith('/audio/')) mediaResponses.push({ path: new URL(response.url()).pathname, status: response.status() }) })
const report = { target: 'local Vite production preview', browser: 'Chromium', physicalDevicesTested: false, viewportChecks: [], routes: [], audio: {}, paintingReveal: {}, errors: [] }
page.on('pageerror', error => report.errors.push(error.message))
page.on('console', msg => { if (msg.type() === 'error') report.errors.push(msg.text()) })
await page.addInitScript(() => {
  localStorage.setItem('santhosha-theme', 'dark')
  localStorage.removeItem('santhosha-sound-muted')
  window.__audioProbe = { contexts: [], starts: 0 }
  const NativeContext = window.AudioContext
  Object.defineProperty(window, 'AudioContext', { configurable: true, writable: true, value: new Proxy(NativeContext, { construct(target, args) { const context = Reflect.construct(target, args, target); window.__audioProbe.contexts.push(context); return context } }) })
  const start = AudioScheduledSourceNode.prototype.start
  AudioScheduledSourceNode.prototype.start = function (...args) { if (this instanceof OscillatorNode) window.__audioProbe.starts++; return start.apply(this, args) }
})

for (const theme of ['light', 'dark']) for (const width of [320,360,375,390,402,414,430,768,1024,1440,1920]) {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(new URL('/human', base).href, { waitUntil: 'domcontentloaded' })
  await page.evaluate(value => { localStorage.setItem('santhosha-theme', value); document.documentElement.dataset.theme = value }, theme)
  await page.locator('.human-player').waitFor({ state: 'visible' })
  const start = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth, bars: document.querySelectorAll('.site-reading-progress').length, oldBars: document.querySelectorAll('.human-reading-progress').length, headerHeight: document.querySelector('.human-essay-header').getBoundingClientRect().height, playerTop: document.querySelector('.human-player').getBoundingClientRect().top }))
  assert.equal(start.overflow, false, `horizontal overflow ${width}px ${theme}`)
  assert.equal(start.bars, 1, 'one global progress indicator')
  assert.equal(start.oldBars, 0, 'old Human-only indicator removed')
  assert.ok(start.headerHeight < 300, `Human header no longer reserves fixed blank height (${start.headerHeight})`)
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await page.waitForFunction(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.site-reading-progress')).transform).a > .99, null, { timeout: 2500 })
  const bottomProgress = await page.locator('.site-reading-progress').evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a)
  assert.ok(bottomProgress > .99, `progress reaches bottom at ${width}px ${theme}: ${bottomProgress}`)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForFunction(() => new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.site-reading-progress')).transform).a < .01, null, { timeout: 2500 })
  const topProgress = await page.locator('.site-reading-progress').evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a)
  assert.ok(topProgress < .01, 'progress returns to 0 at top')
  report.viewportChecks.push({ width, theme, horizontalOverflow: false, indicatorCount: 1, headerHeight: Math.round(start.headerHeight), progressTop: topProgress, progressBottom: bottomProgress })
  if (theme === 'dark' && width === 390) await page.screenshot({ path: `${out}/after-human-player-mobile.png`, fullPage: true })
  if (theme === 'dark' && width === 1440) await page.screenshot({ path: `${out}/after-human-player-desktop.png`, fullPage: true })
}

// Verify the first trusted interaction initializes and plays through one context.
await page.setViewportSize({ width: 1280, height: 900 })
await page.goto(new URL('/human', base).href, { waitUntil: 'domcontentloaded' })
assert.equal(await page.evaluate(() => window.__audioProbe.contexts.length), 0, 'no context is created before user gesture')
await page.locator('.theme-control').click()
await page.waitForFunction(() => window.__audioProbe.contexts.length === 1 && window.__audioProbe.contexts[0].state === 'running' && window.__audioProbe.starts > 0, null, { timeout: 4000 })
report.audio.firstTrustedInteraction = 'pass, first click in a fresh browser context resumed one AudioContext and scheduled sound'
await page.reload({ waitUntil: 'domcontentloaded' })
assert.equal(await page.evaluate(() => window.__audioProbe.contexts.length), 0, 'fresh reload starts without an AudioContext')
await page.locator('.theme-control').click()
await page.waitForFunction(() => window.__audioProbe.contexts.length === 1 && window.__audioProbe.contexts[0].state === 'running' && window.__audioProbe.starts > 0)
report.audio.reloadRecovery = 'pass, normal reload also plays an effect on its first trusted interaction'
await page.locator('.sound-toggle').click()
assert.equal(await page.locator('.sound-toggle').getAttribute('aria-pressed'), 'false')
assert.equal(await page.evaluate(() => localStorage.getItem('santhosha-sound-muted')), 'true')
await page.locator('.sound-toggle').click()
assert.equal(await page.locator('.sound-toggle').getAttribute('aria-pressed'), 'true')
await page.waitForFunction(() => window.__audioProbe.starts >= 2)
report.audio.mutePreference = 'pass, mute state persisted and unmute restored effects'
const beforeSuspend = await page.evaluate(() => window.__audioProbe.starts)
await page.evaluate(async () => { await window.__audioProbe.contexts[0].suspend(); Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')) })
await page.waitForFunction(() => window.__audioProbe.contexts[0].state === 'running', null, { timeout: 4000 })
await page.locator('.theme-control').click()
await page.waitForFunction(n => window.__audioProbe.starts > n, beforeSuspend, { timeout: 3000 })
report.audio.backgroundRecovery = 'pass, resumed suspended context on return and trusted interaction'

// Native reading audio is played from its own trusted control and uses the production URL.
await page.locator('.human-player-button').click()
await page.waitForFunction(() => { const audio = document.querySelector('.human-player audio'); return !audio.paused || audio.error }, null, { timeout: 8000 })
const reading = await page.locator('.human-player audio').evaluate(audio => ({ src: audio.currentSrc, paused: audio.paused, error: audio.error?.code ?? 0 }))
assert.match(reading.src, /\/audio\/human-reading\.mp3$/)
assert.equal(reading.error, 0, 'reading track decoded without media error')
assert.equal(reading.paused, false, 'reading track started')
report.audio.readingPlayer = 'pass, local production asset started from the first play click'
await page.locator('.human-player-button').click()
await page.locator('.cassette-player').scrollIntoViewIfNeeded()
let delayedCassetteRequest = false
await page.route('**/audio/local-forecast.mp3', async route => { if (!delayedCassetteRequest) { delayedCassetteRequest = true; await new Promise(resolve => setTimeout(resolve, 450)) }; await route.continue() })
await page.locator('.cassette-play').click()
await page.waitForFunction(() => document.querySelector('.cassette-play')?.getAttribute('aria-pressed') === 'true', null, { timeout: 8000 })
await page.locator('.theme-control').click()
assert.equal(await page.locator('.cassette-play').getAttribute('aria-pressed'), 'true', 'sound effects coexist with cassette playback')
await page.locator('.cassette-play').click()
await page.waitForFunction(() => document.querySelector('.cassette-play')?.getAttribute('aria-pressed') === 'false')
assert.ok(mediaResponses.some(response => response.path === '/audio/local-forecast.mp3' && [200, 206].includes(response.status)), `cassette audio production path loads successfully: ${JSON.stringify(mediaResponses)}`)
report.audio.cassetteAndEffects = `pass, local production MP3 played after a simulated 450 ms delay and remained active with sound effects; asset response ${mediaResponses.find(response => response.path === '/audio/local-forecast.mp3')?.status}`

// Confirm shared provider/audio context persists when routing between pages.
for (const route of ['/','/about','/work','/case-studies','/case-studies/ai-developer-platform','/case-studies/incident-management','/human','/postcards','/postcard']) {
  await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' })
  await page.locator('.site-reading-progress').waitFor({ state: 'attached' })
  assert.equal(await page.locator('.site-reading-progress').count(), 1, `one shared indicator on ${route}`)
  const viewportWidth = route === '/about' ? 390 : 1440
  await page.setViewportSize({ width: viewportWidth, height: 900 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  assert.equal(overflow, false, `route horizontal overflow ${route}`)
  report.routes.push({ path: route, indicatorCount: 1, horizontalOverflow: false })
}
await page.goto(new URL('/human', base).href, { waitUntil: 'domcontentloaded' })
await page.locator('.theme-control').click()
await page.waitForFunction(() => window.__audioProbe.contexts.length === 1 && window.__audioProbe.contexts[0].state === 'running')
for (const route of ['/about', '/work', '/case-studies', '/human']) {
  await page.locator(`.nav-link[href="${route}"]`).click()
  await page.waitForTimeout(100)
  assert.equal(await page.evaluate(() => window.__audioProbe.contexts.length), 1, `one audio context after in-app navigation to ${route}`)
}
report.audio.routePersistence = 'pass, in-app route changes reuse one shared AudioContext; direct routes each load one global progress indicator'

// Re-enter Human, scroll quickly across print reveals, and ensure each print sounds once.
await page.goto(new URL('/human', base).href, { waitUntil: 'domcontentloaded' })
await page.locator('.human-stack-track').waitFor()
const initialStarts = await page.evaluate(() => window.__audioProbe.starts)
const galleryTop = await page.locator('.human-stack-track').evaluate(el => window.scrollY + el.getBoundingClientRect().top - 56)
const galleryHeight = await page.locator('.human-stack-track').evaluate(el => el.getBoundingClientRect().height)
await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), galleryTop + 40)
await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), galleryTop + galleryHeight - page.viewportSize().height)
await page.waitForTimeout(900)
const revealed = await page.locator('.human-stack-track').getAttribute('data-paintings-visible')
const startsAfterReveal = await page.evaluate(() => window.__audioProbe.starts)
assert.ok(Number(revealed) >= 5, `paintings revealed sequentially, visible=${revealed}`)
assert.ok(startsAfterReveal - initialStarts >= Number(revealed), `one or more short effects for ${revealed} reveals`)
await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), galleryTop + 40)
await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), galleryTop + galleryHeight - page.viewportSize().height)
await page.waitForTimeout(250)
const startsAfterRepeat = await page.evaluate(() => window.__audioProbe.starts)
assert.equal(startsAfterRepeat, startsAfterReveal, 'visible paintings do not produce duplicate reveal sounds')
report.paintingReveal = { status: 'pass', visiblePaintings: Number(revealed), oscillatorStarts: startsAfterReveal - initialStarts, repeatedScrollAddedSounds: false }

assert.deepEqual(report.errors, [], 'no browser console or runtime errors')
report.result = 'PASS'
await writeFile('docs/phase9.1/TEST_RESULTS.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
await browser.close()

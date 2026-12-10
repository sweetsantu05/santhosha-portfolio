import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:5173'
const out = 'docs/phase7-1f-qa/local'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const result = { entranceReloads: [], presence: [], routePresence: {}, aboutPortrait: {}, routeScene: {}, theme: {}, dimensions: {}, errors }
try {
  await page.addInitScript(() => localStorage.setItem('santhosha-theme', 'light'))
  for (let reload = 0; reload < 5; reload++) {
    await page.goto(base, { waitUntil: 'domcontentloaded' })
    const overlay = page.locator('.entrance-overlay')
    await overlay.waitFor({ state: 'visible' })
    const intro = await page.locator('.entrance-portrait').boundingBox()
    assert(intro && Math.abs(intro.x + intro.width / 2 - 720) <= 1 && Math.abs(intro.y + intro.height / 2 - 450) <= 1, 'Entrance portrait should begin at the viewport center')
    assert.equal(await page.locator('.entrance-greeting').innerText(), 'hi :)')
    const rootIdentity = await page.locator('.route-content').evaluate(element => { window.__phase71fRoot = element; return true })
    await overlay.waitFor({ state: 'detached', timeout: 8000 })
    await page.waitForTimeout(450)
    const stable = await page.locator('.route-content').evaluate(element => element === window.__phase71fRoot)
    assert.equal(stable, rootIdentity, 'Home route should not remount after entrance handoff')
    const landing = await page.locator('[data-profile-avatar]').boundingBox()
    result.entranceReloads.push({ reload: reload + 1, centered: true, greeting: true, landing, routeStable: stable })
    if (reload === 0) await page.screenshot({ path: `${out}/entrance-handed-off.png` })
  }

  await page.evaluate(() => {
    let visibility = 'hidden'
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => visibility === 'hidden' })
    window.__phase71fVisibility = next => { visibility = next; document.dispatchEvent(new Event('visibilitychange')) }
    window.__phase71fVisibility('hidden')
  })
  await page.waitForTimeout(80)
  result.presence.push({ stage: 'hidden', title: await page.title(), expression: await page.locator('[data-profile-avatar]').getAttribute('data-expression') })
  await page.evaluate(() => window.__phase71fVisibility('visible'))
  await page.evaluate(() => window.scrollTo(0, 80))
  await page.evaluate(() => { window.__phase71fEvents = []; window.addEventListener('pointermove', event => window.__phase71fEvents.push({ type: event.type, trusted: event.isTrusted, x: event.clientX, y: event.clientY }), true); window.addEventListener('portfolio:avatar-wake', event => window.__phase71fEvents.push({ type: event.type, message: event.detail?.message }), true) })
  await page.waitForTimeout(200)
  assert.equal(await page.locator('[data-profile-avatar]').getAttribute('data-expression'), 'sleepy', 'Visibility return and programmatic scroll must leave the avatar asleep')
  result.presence.push({ stage: 'returned-with-programmatic-scroll', title: await page.title(), expression: await page.locator('[data-profile-avatar]').getAttribute('data-expression') })
  await page.mouse.move(550, 300)
  await page.waitForTimeout(650)
  assert.notEqual(await page.locator('[data-profile-avatar]').getAttribute('data-expression'), 'sleepy', 'Trusted pointer movement should wake the avatar')
  result.presence.push({ stage: 'trusted-pointer-move', expression: await page.locator('[data-profile-avatar]').getAttribute('data-expression'), dialogue: await page.locator('.avatar-speech').innerText().catch(() => ''), events: await page.evaluate(() => window.__phase71fEvents) })

  await page.goto(`${base}/about`, { waitUntil: 'domcontentloaded' })
  const aboutAvatar = page.locator('.editorial-portrait [data-profile-avatar]')
  await aboutAvatar.waitFor({ state: 'visible' })
  assert.equal(await aboutAvatar.count(), 1)
  await aboutAvatar.click()
  await page.waitForTimeout(100)
  result.aboutPortrait = { expression: await aboutAvatar.getAttribute('data-expression'), speech: await page.locator('.editorial-portrait .avatar-speech').innerText().catch(() => ''), rect: await aboutAvatar.boundingBox() }
  assert(['happy', 'curious', 'surprised', 'sleepy'].includes(result.aboutPortrait.expression), 'About portrait click should trigger an expression')
  await page.screenshot({ path: `${out}/about-portrait-interaction.png` })
  await page.evaluate(() => {
    let visibility = 'hidden'
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => visibility === 'hidden' })
    window.__phase71fVisibility = next => { visibility = next; document.dispatchEvent(new Event('visibilitychange')) }
    window.__phase71fVisibility('hidden')
  })
  await page.waitForTimeout(80)
  const hiddenTitle = await page.title()
  await page.evaluate(() => window.__phase71fVisibility('visible'))
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('.pile-character').waitFor({ state: 'visible' })
  result.routePresence = { hiddenTitle, aboutExpression: await aboutAvatar.getAttribute('data-expression'), footerExpression: await page.locator('.pile-character').getAttribute('data-expression'), sleepingFlag: await page.locator('html').getAttribute('data-avatar-sleep') }
  assert.equal(result.routePresence.hiddenTitle, 'i noticed you left.')
  assert.equal(result.routePresence.aboutExpression, 'sleepy')
  assert.equal(result.routePresence.footerExpression, 'sleepy', 'A lazy-mounted footer character should inherit the sleeping state')
  await page.mouse.move(550, 300)
  await page.waitForTimeout(650)
  result.routePresence.woken = { aboutExpression: await aboutAvatar.getAttribute('data-expression'), footerExpression: await page.locator('.pile-character').getAttribute('data-expression'), sleepingFlag: await page.locator('html').getAttribute('data-avatar-sleep') }
  assert.notEqual(result.routePresence.woken.aboutExpression, 'sleepy')
  assert.notEqual(result.routePresence.woken.footerExpression, 'sleepy')
  assert.equal(result.routePresence.woken.sleepingFlag, null)

  await page.goto(`${base}/human`, { waitUntil: 'domcontentloaded' })
  assert.doesNotMatch(await page.locator('.human-player-wrap').innerText(), /license|reference track|redistribution/i)
  result.dimensions.audioPlayer = await page.locator('.human-player').evaluate(el => { const r = el.getBoundingClientRect(); return { width: r.width, height: r.height, button: el.querySelector('button')?.getBoundingClientRect().width, disabled: (el.querySelector('button')).disabled, status: el.querySelector('.human-player-top span:last-child')?.textContent } })
  assert.equal(result.dimensions.audioPlayer.disabled, true)
  await page.screenshot({ path: `${out}/human-audio-player.png` })

  const themeButton = page.locator('.theme-control')
  await themeButton.click()
  await page.waitForTimeout(180)
  result.theme.lightToDarkMid = await page.evaluate(() => {
    const snapshot = getComputedStyle(document.documentElement, '::view-transition-new(root)')
    return { theme: document.documentElement.dataset.theme, supported: 'startViewTransition' in document, animation: snapshot.animationName, radius: snapshot.getPropertyValue('--theme-radius'), mask: snapshot.maskImage, webkitMask: snapshot.webkitMaskImage }
  })
  await page.screenshot({ path: `${out}/theme-light-dark-180ms.png` })
  await page.waitForTimeout(180)
  await page.screenshot({ path: `${out}/theme-light-dark-360ms.png` })
  await page.waitForTimeout(720)
  await themeButton.click()
  await page.waitForTimeout(180)
  await page.screenshot({ path: `${out}/theme-dark-light-180ms.png` })
  result.theme.darkToLightMid = await page.evaluate(() => { const s = getComputedStyle(document.documentElement, '::view-transition-new(root)'); return { theme: document.documentElement.dataset.theme, animation: s.animationName, radius: s.getPropertyValue('--theme-radius'), mask: s.maskImage } })
  await page.waitForTimeout(180)
  await page.screenshot({ path: `${out}/theme-dark-light-360ms.png` })
  await page.waitForTimeout(900)

  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('.pile-stage').waitFor({ state: 'attached' })
  await page.locator('.pile-stage').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const homeDrop = await page.locator('.pile-stage').getAttribute('data-drop-started')
  assert.equal(homeDrop, 'true', 'Home toy scene should start when visible')
  await page.goto(`${base}/about`, { waitUntil: 'domcontentloaded' })
  const beforeAboutDrop = await page.locator('.pile-stage').count() ? await page.locator('.pile-stage').getAttribute('data-drop-started') : null
  assert.equal(beforeAboutDrop, null, 'A new route should begin with an unstarted toy scene')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.locator('.pile-stage').waitFor({ state: 'attached' })
  await page.locator('.pile-stage').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const aboutDrop = await page.locator('.pile-stage').getAttribute('data-drop-started')
  assert.equal(aboutDrop, 'true', 'About toy scene should start when visible')
  result.routeScene = { home: homeDrop, aboutBeforeVisible: beforeAboutDrop, aboutAfterVisible: aboutDrop }
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 8000 })
  result.dimensions.home = await page.evaluate(() => {
    const rect = selector => { const el = document.querySelector(selector); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height), font: getComputedStyle(el).font } }
    return { shell: rect('.site-shell'), nav: rect('.site-header'), hero: rect('.hero-artwork, .hero-painting, canvas'), avatar: rect('[data-profile-avatar]'), testimonials: rect('.testimonial-carousel') }
  })

  assert.deepEqual(errors, [])
  await writeFile(`${out}/phase7-1f-results.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify(result, null, 2))
} finally {
  await page.close()
  await browser.close()
}

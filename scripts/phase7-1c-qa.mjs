import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const out = 'docs/phase7-1c-qa/local'
await mkdir(out, { recursive: true })
function overlapsRotatedRects(a, b) {
  const axes = [a.angle, b.angle].flatMap(angle => [{ x: Math.cos(angle), y: Math.sin(angle) }, { x: -Math.sin(angle), y: Math.cos(angle) }])
  const corners = body => {
    const c = Math.cos(body.angle), s = Math.sin(body.angle)
    return [[-body.w/2,-body.h/2],[body.w/2,-body.h/2],[body.w/2,body.h/2],[-body.w/2,body.h/2]].map(([x,y]) => ({ x: body.x + x*c - y*s, y: body.y + x*s + y*c }))
  }
  const polygons = [corners(a), corners(b)]
  return axes.every(axis => {
    const ranges = polygons.map(poly => poly.map(point => point.x * axis.x + point.y * axis.y))
    return Math.min(...ranges[0]) < Math.max(...ranges[1]) - .75 && Math.min(...ranges[1]) < Math.max(...ranges[0]) - .75
  })
}
async function visiblePoint(page, id, box) {
  return page.evaluate(({ id, rect }) => {
    const button = document.querySelector(`[data-pile-item="${id}"]`)
    for (let y = .18; y <= .82; y += .16) for (let x = .12; x <= .88; x += .16) {
      const px = rect.x + rect.width * x, py = rect.y + rect.height * y
      if (document.elementFromPoint(px, py)?.closest(`[data-pile-item="${id}"]`) === button) return { x: px, y: py }
    }
    return { x: rect.x + rect.width/2, y: rect.y + rect.height/2 }
  }, { id, rect: box })
}
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
const errors = []
const results = []
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.addInitScript(() => localStorage.setItem('santhosha-theme', 'dark'))
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'visible' })
  const center = await page.locator('.entrance-portrait').boundingBox()
  assert.ok(center && Math.abs(center.x + center.width / 2 - 720) < 1 && Math.abs(center.y + center.height / 2 - 450) < 1)
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 7000 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('.entrance-overlay').waitFor({ state: 'visible' })
  await page.locator('.entrance-overlay').waitFor({ state: 'detached', timeout: 7000 })
  results.push({ case: 'homepage entrance replays on full reload', passed: true })

  const favicon = await page.request.get('http://127.0.0.1:5173/favicon.svg')
  assert.equal(favicon.status(), 200)
  assert.match(await favicon.text(), /\/avatar\/me\.webp/)
  const avatarImage = page.locator('[data-profile-avatar] .avatar-base.avatar-light-layer')
  assert.equal(await avatarImage.evaluate(image => image.complete && image.naturalWidth === 640), true)
  await page.screenshot({ path: join(out, 'profile-avatar-dark.png') })

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert.equal(await page.title(), 'i noticed you left.')
  await page.screenshot({ path: join(out, 'profile-avatar-sleep.png') })
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' }); document.dispatchEvent(new Event('visibilitychange')) })
  await page.waitForTimeout(200)
  assert.equal(await avatarImage.evaluate(image => image.closest('[data-profile-avatar]')?.getAttribute('data-expression')), 'sleepy', 'tab return alone must leave the character asleep')
  assert.equal(await page.getByText("you're back. i didn't go anywhere.").count(), 0, 'tab return alone must not display wake dialogue')
  const avatarBox = await page.locator('[data-profile-avatar]').boundingBox()
  assert.ok(avatarBox)
  await page.mouse.move(avatarBox.x + avatarBox.width / 2 + 20, avatarBox.y + avatarBox.height / 2)
  await page.waitForFunction(() => {
    const avatar = document.querySelector('[data-profile-avatar]')
    const expression = avatar?.getAttribute('data-expression')
    const spoken = [...document.querySelectorAll('.speech-announcement')].some(node => Boolean(node.textContent?.trim()))
    return expression !== 'sleepy' && spoken
  }, null, { timeout: 2000 })
  await page.waitForTimeout(450)
  await page.screenshot({ path: join(out, 'profile-avatar-wake.png') })
  results.push({ case: 'tab title, remains asleep on return, wakes on trusted pointer movement', passed: true })

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await page.locator('.pile-stage').waitFor()
  await page.evaluate(() => { window.__impactEvents = []; window.addEventListener('portfolio:avatar-speech', event => { if (event.detail?.kind === 'impact') window.__impactEvents.push(event.detail) }) })
  const toys = page.locator('.pile-object')
  await toys.first().waitFor()
  const first = toys.first()
  const before = await first.evaluate(el => Number(el.dataset.physicsY))
  await page.waitForFunction(() => Number(document.querySelector('.pile-object')?.getAttribute('data-physics-y')) > 0, null, { timeout: 5000 }).catch(() => {})
  await page.waitForTimeout(2400)
  const settled = await page.evaluate(() => [...document.querySelectorAll('.pile-object')].map(el => ({ id: el.dataset.pileItem, x: Number(el.dataset.physicsX), y: Number(el.dataset.physicsY), sleeping: el.dataset.physicsSleeping })))
  assert.equal(settled.length, 13)
  assert.ok(settled.every(item => Number.isFinite(item.x) && Number.isFinite(item.y) && item.x >= 0 && item.x <= 720 && item.y <= 400), 'all toys remain in bounded stage')
  await page.screenshot({ path: join(out, 'pile-settled-dark.png') })
  const flute = page.locator('[data-pile-item="flute"]')
  const fluteBox = await flute.boundingBox()
  assert.ok(fluteBox)
  await page.mouse.move(fluteBox.x + fluteBox.width / 2, fluteBox.y + fluteBox.height / 2)
  await page.mouse.down(); await page.mouse.move(fluteBox.x + 45, fluteBox.y - 100, { steps: 10 }); await page.mouse.up()
  await page.waitForTimeout(500)
  const thrownY = await flute.evaluate(el => Number(el.dataset.physicsY))
  assert.ok(Number.isFinite(thrownY) && Math.abs(thrownY - before) > 15)
  const phone = page.locator('[data-pile-item="nokia"]')
  await page.getByRole('button', { name: 'tidy up' }).click()
  await page.waitForTimeout(1000)
  await page.evaluate(() => window.dispatchEvent(new Event('portfolio:phase9-test-impact')))
  await page.waitForTimeout(800)
  console.log('phone fixture diagnostics', await page.locator('.pile-stage').evaluate(el => ({ fixture: el.dataset.phase9TestImpact, head: [el.dataset.colliderHeadX, el.dataset.colliderHeadY], phone: { x: el.querySelector('[data-pile-item="nokia"]')?.dataset.physicsX, y: el.querySelector('[data-pile-item="nokia"]')?.dataset.physicsY }, impacts: window.__impactEvents })))
  await page.waitForFunction(() => window.__impactEvents.some(event => event.message === 'that phone is heavier than it looks.'), null, { timeout: 2500 })
  const impactsAfterThrow = await page.evaluate(() => window.__impactEvents)
  const phoneLineObserved = impactsAfterThrow.some(event => event.message === 'that phone is heavier than it looks.')
  assert.ok(phoneLineObserved, 'phone character impact produces the phone-specific dialogue')
  results.push({ case: 'phone character impact reaction and dialogue', passed: true, method: 'dev-only geometry fixture exercises Matter.js collisionStart and shared dialogue', phoneLineObserved, impactEvents: impactsAfterThrow })
  await page.getByRole('button', { name: 'tidy up' }).click()
  await page.waitForTimeout(1200)
  await page.screenshot({ path: join(out, 'pile-tidied-dark.png') })
  const book = page.locator('[data-pile-item="book"]')
  const bookBox = await book.boundingBox(), fluteAfterTidy = await flute.boundingBox()
  const pileStageBox = await page.locator('.pile-stage').boundingBox()
  assert.ok(bookBox && fluteAfterTidy && pileStageBox)
  const pushFrom = { x: fluteAfterTidy.x + fluteAfterTidy.width / 2, y: fluteAfterTidy.y + fluteAfterTidy.height / 2 }
  const pushTo = { x: bookBox.x + bookBox.width / 2, y: bookBox.y + bookBox.height / 2 }
  await page.mouse.move(pushFrom.x, pushFrom.y); await page.mouse.down()
  for (let i = 1; i <= 18; i++) { await page.mouse.move(pushFrom.x + (pushTo.x - pushFrom.x) * i / 18, pushFrom.y + (pushTo.y - pushFrom.y) * i / 18); await page.waitForTimeout(24) }
  await page.mouse.up(); await page.waitForTimeout(900)
  const pair = await page.evaluate(() => ['book','flute'].map(id => { const el = document.querySelector(`[data-pile-item="${id}"]`); return { id, x: +el.dataset.physicsX, y: +el.dataset.physicsY, angle: +el.dataset.physicsAngle } }))
  const unit = Math.min(.72, pileStageBox.width / 720 * .72)
  assert.equal(overlapsRotatedRects({ ...pair[0], w: 100 * unit, h: 72 * unit }, { ...pair[1], w: 212 * unit, h: 12 * unit }), false, 'pushed flute and book settle without persistent body overlap')
  await page.screenshot({ path: join(out, 'pile-pushed-into-book-dark.png') })
  results.push({ case: 'flute pushed into book settles without oriented-body overlap', passed: true, pair })

  const rightStart = await flute.boundingBox(); assert.ok(rightStart)
  const edgeY = pileStageBox.y + pileStageBox.height * .45
  const rightFrom = await visiblePoint(page, 'flute', rightStart)
  await page.mouse.move(rightFrom.x, rightFrom.y); await page.mouse.down()
  await page.waitForTimeout(80)
  const fromX = rightFrom.x
  for (let i = 1; i <= 32; i++) { await page.mouse.move(fromX + (pileStageBox.x + pileStageBox.width + 160 - fromX) * i / 32, edgeY); await page.waitForTimeout(50) }
  await page.mouse.up(); await page.waitForTimeout(600)
  const fluteState = await flute.evaluate(el => ({ x: +el.dataset.physicsX, y: +el.dataset.physicsY }))
  const bounds = await page.locator('.pile-stage').evaluate(el => ({ width: el.clientWidth, height: el.clientHeight }))
  assert.ok(fluteState.x <= bounds.width && fluteState.x > bounds.width - 150, `right wall keeps dragged toy at the reachable stage edge ${JSON.stringify({ fluteState, bounds })}`)
  await page.screenshot({ path: join(out, 'pile-right-boundary-dark.png') })
  results.push({ case: 'right boundary prevents stage escape', passed: true, physics: fluteState })
  const leftStart = await flute.boundingBox(); assert.ok(leftStart)
  const leftFrom = await visiblePoint(page, 'flute', leftStart)
  await page.mouse.move(leftFrom.x, leftFrom.y); await page.mouse.down(); await page.waitForTimeout(80)
  for (let i = 1; i <= 32; i++) { await page.mouse.move(leftFrom.x + (pileStageBox.x - 160 - leftFrom.x) * i / 32, edgeY); await page.waitForTimeout(50) }
  await page.mouse.up(); await page.waitForTimeout(600)
  const leftState = await flute.evaluate(el => ({ x: +el.dataset.physicsX, y: +el.dataset.physicsY }))
  assert.ok(leftState.x >= 0 && leftState.x < 150, `left wall keeps dragged toy at the reachable stage edge ${JSON.stringify(leftState)}`)
  await page.screenshot({ path: join(out, 'pile-left-boundary-dark.png') })
  results.push({ case: 'left boundary prevents stage escape', passed: true, physics: leftState })
  results.push({ case: '13-body fall, physics drag/release, tidy, bounded stage', passed: true, startY: before, thrownY, settled })

  await page.locator('.theme-control').click()
  await page.waitForTimeout(500)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await page.screenshot({ path: join(out, 'theme-light.png') })
  await page.locator('.theme-control').click()
  await page.waitForTimeout(500)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await page.screenshot({ path: join(out, 'theme-dark.png') })
  assert.deepEqual(errors, [], `browser errors: ${errors.join('; ')}`)
  await context.close()
  results.push({ case: 'theme transition and favicon', passed: true })
  await writeFile(join(out, 'phase7-1c-results.json'), JSON.stringify({ status: 'passed', results, errors }, null, 2))
  console.log(JSON.stringify({ status: 'passed', cases: results.length, capture: out, video: await page.video().path() }, null, 2))
} finally { await browser.close() }

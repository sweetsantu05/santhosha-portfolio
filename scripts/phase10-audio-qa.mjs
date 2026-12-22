import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.QA_BASE_URL ?? 'http://127.0.0.1:4173'
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const results = { browser: 'Chromium desktop, headless', base, cases: [], errors: [] }

async function makePage(muted = false) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  page.on('pageerror', error => results.errors.push(error.message))
  await page.addInitScript(preMuted => {
    if (preMuted) localStorage.setItem('santhosha-sound-muted', 'true')
    const audit = { contexts: [], oscillatorStarts: 0 }
    Object.defineProperty(window, '__phase10AudioQA', { value: audit })
    const Native = window.AudioContext
    if (!Native) return
    class ObservedAudioContext extends Native {
      constructor(...args) { super(...args); audit.contexts.push(this) }
    }
    window.AudioContext = ObservedAudioContext
    const originalStart = Native.prototype.createOscillator
    Native.prototype.createOscillator = function (...args) {
      const oscillator = originalStart.apply(this, args)
      const start = oscillator.start.bind(oscillator)
      oscillator.start = (...startArgs) => { audit.oscillatorStarts++; return start(...startArgs) }
      return oscillator
    }
  }, muted)
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('.theme-control').waitFor()
  return { context, page }
}

try {
  for (const [caseName, warmFirst] of [['no-extra-wait-first-gesture', false], ['idle-warmed-gesture', true]]) {
    const { context, page } = await makePage(false)
    if (warmFirst) await page.waitForTimeout(1500)
    const before = await page.evaluate(() => ({ count: window.__phase10AudioQA.contexts.length, state: window.__phase10AudioQA.contexts[0]?.state ?? null, oscillatorStarts: window.__phase10AudioQA.oscillatorStarts, muted: document.querySelector('.sound-toggle')?.getAttribute('aria-pressed') }))
    await page.evaluate(value => { window.__phase10AudioQA.initialOscillators = value }, before.oscillatorStarts)
    await page.locator('.theme-control').click()
    await page.waitForFunction(() => window.__phase10AudioQA.contexts.length === 1 && window.__phase10AudioQA.contexts[0].state === 'running')
    await page.waitForTimeout(150)
    const firstEffectStarts = await page.evaluate(() => window.__phase10AudioQA.oscillatorStarts - window.__phase10AudioQA.initialOscillators)
    await page.locator('a[href="/about"]').first().click()
    await page.waitForURL('**/about')
    await page.locator('a[href="/"]').first().click()
    await page.waitForURL('**/')
    const recovery = await page.evaluate(async () => {
      const audio = window.__phase10AudioQA.contexts[0]
      await audio.suspend()
      document.dispatchEvent(new Event('visibilitychange'))
      await new Promise(resolve => setTimeout(resolve, 100))
      return { state: audio.state, contexts: window.__phase10AudioQA.contexts.length, oscillatorStarts: window.__phase10AudioQA.oscillatorStarts }
    })
    assert.equal(before.muted, 'true', 'new visitor should have sound enabled')
    assert.equal(recovery.state, 'running', 'audio should resume after becoming visible again')
    assert.equal(recovery.contexts, 1, 'route changes must keep one shared AudioContext')
    assert.ok(firstEffectStarts >= 1, 'first interaction should play its intended effect')
    results.cases.push({ name: caseName, beforeFirstGesture: before, firstEffectOscillators: firstEffectStarts, recoveryAfterRouteNavigation: recovery, pass: true })
    await context.close()
  }

  const { context, page } = await makePage(true)
  await page.waitForTimeout(1500)
  assert.equal(await page.evaluate(() => window.__phase10AudioQA.contexts.length), 0, 'saved mute should skip idle audio initialization')
  await page.locator('.theme-control').click()
  await page.waitForFunction(() => window.__phase10AudioQA.contexts.length === 1 && window.__phase10AudioQA.contexts[0].state === 'running')
  const muted = await page.evaluate(() => ({ muted: document.querySelector('.sound-toggle')?.getAttribute('aria-pressed'), oscillatorStarts: window.__phase10AudioQA.oscillatorStarts, contexts: window.__phase10AudioQA.contexts.length }))
  assert.equal(muted.muted, 'false', 'saved mute should remain respected')
  assert.equal(muted.oscillatorStarts, 0, 'muted first interaction should not emit sound')
  results.cases.push({ name: 'saved-mute-preference', result: muted, pass: true })
  await context.close()
  assert.deepEqual(results.errors, [], 'no browser runtime exceptions')
  results.result = 'PASS'
} catch (error) {
  results.result = 'FAIL'
  results.failure = error.message
  throw error
} finally {
  await mkdir('docs/phase10', { recursive: true })
  await writeFile('docs/phase10/audio-lifecycle.json', `${JSON.stringify(results, null, 2)}\n`)
  await browser.close()
  console.log(JSON.stringify(results, null, 2))
}

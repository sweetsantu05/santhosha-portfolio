import { chromium } from 'playwright'
import { mkdir, rename, writeFile } from 'node:fs/promises'

const url = process.env.PHASE8_LOCAL_URL || 'http://localhost:5173/'
const outputDir = 'docs/phase8/entrance/evidence'
await mkdir(outputDir, { recursive: true })
const scenarios = [
  { theme: 'light', device: 'desktop', viewport: { width: 1920, height: 900 } },
  { theme: 'dark', device: 'desktop', viewport: { width: 1920, height: 900 } },
  { theme: 'light', device: 'mobile', viewport: { width: 390, height: 844 } },
  { theme: 'dark', device: 'mobile', viewport: { width: 390, height: 844 } },
]
const browser = await chromium.launch({ headless: false, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const report = { startedAt: new Date().toISOString(), url, headedChrome: true, scenarios: [] }
const failures = []

try {
  for (const scenario of scenarios) {
    const context = await browser.newContext({
      viewport: scenario.viewport,
      deviceScaleFactor: 1,
      recordVideo: { dir: outputDir, size: scenario.viewport },
    })
    await context.addInitScript((theme) => {
      try { localStorage.setItem('santhosha-theme', theme) } catch {}
      window.__openingSamples = []
      const effectiveOpacity = (element) => {
        if (!element) return 0
        let opacity = 1
        for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
          const style = getComputedStyle(node)
          if (style.visibility !== 'visible' || style.display === 'none') return 0
          opacity *= Number(style.opacity)
        }
        return opacity
      }
      let last = -Infinity
      const sample = (time) => {
        if (time - last >= 16) {
          last = time
          const root = document.documentElement
          const portrait = document.querySelector('.entrance-portrait')
          const target = document.querySelector('[data-profile-avatar]')
          const app = document.querySelector('.app-content')
          const backdrop = document.querySelector('.entrance-backdrop')
          const greeting = document.querySelector('.entrance-greeting')
          const rect = (node) => {
            if (!node) return null
            const box = node.getBoundingClientRect()
            return { x: box.x, y: box.y, width: box.width, height: box.height, cx: box.x + box.width / 2, cy: box.y + box.height / 2 }
          }
          const box = rect(portrait), targetBox = rect(target)
          const pStyle = portrait ? getComputedStyle(portrait) : null
          const bStyle = backdrop ? getComputedStyle(backdrop) : null
          window.__openingSamples.push({
            time, state: root.dataset.entrance || 'unset',
            backdrop: backdrop ? Number(bStyle.opacity) : 0,
            appOpacity: effectiveOpacity(app), appFilter: app ? getComputedStyle(app).filter : 'none',
            portraitOpacity: portrait ? Number(pStyle.opacity) : 0,
            portraitEffectiveOpacity: effectiveOpacity(portrait), portraitVisibility: pStyle?.visibility || 'missing',
            portrait: box, target: targetBox, targetOpacity: target ? Number(getComputedStyle(target).opacity) : 0,
            targetEffectiveOpacity: effectiveOpacity(target), greeting: greeting?.textContent?.trim() || '',
            expression: portrait?.dataset.expression || '', targetExpression: target?.dataset.expression || '',
            distance: box && targetBox ? Math.hypot(box.cx - targetBox.cx, box.cy - targetBox.cy) : Infinity,
            overlayPresent: !!document.querySelector('.entrance-overlay'),
            heroTitleOpacity: effectiveOpacity(document.querySelector('#home-title')),
          })
          if (window.__openingSamples.length > 1000) window.__openingSamples.shift()
        }
        requestAnimationFrame(sample)
      }
      const start = () => requestAnimationFrame(sample)
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true })
      else start()
    }, scenario.theme)

    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    const runs = []
    for (let index = 0; index < 2; index++) {
      const cacheDisabled = (index === 1) !== (scenario.theme === 'dark')
      await cdp.send('Network.setCacheDisabled', { cacheDisabled })
      if (cacheDisabled) await cdp.send('Network.clearBrowserCache')
      if (index === 0) await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
      else await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 })

      await page.waitForFunction(() => window.__openingSamples?.some((sample) => sample.state === 'active'), null, { timeout: 10000 })
      if (index === 0) {
        await page.waitForFunction(() => window.__openingSamples?.some((sample) => sample.state === 'active' && sample.backdrop < .85 && sample.portrait && sample.distance > 30), null, { timeout: 10000 })
        await page.screenshot({ path: `${outputDir}/${scenario.theme}-${scenario.device}-mid-transition.png` })
        await page.waitForFunction(() => window.__openingSamples?.some((sample) => sample.state === 'active' && sample.distance < 3), null, { timeout: 10000 })
        await page.screenshot({ path: `${outputDir}/${scenario.theme}-${scenario.device}-landing.png` })
      }
      await page.waitForFunction(() => document.documentElement.dataset.entrance === 'done' && !document.querySelector('.entrance-overlay'), null, { timeout: 15000 })
      await page.waitForTimeout(300)
      const data = await page.evaluate(() => {
        const samples = window.__openingSamples
        const entrance = samples.filter((sample) => sample.state === 'active')
        const done = samples.findIndex((sample) => sample.state === 'done')
        const later = done >= 0 ? samples.slice(done) : []
        const landing = entrance.filter((sample) => sample.distance < 3)
        const portraitFades = entrance.filter((sample) => sample.portraitOpacity < .98)
        const revealStartedAt = entrance.findIndex((sample) => sample.appOpacity > .03)
        const activeAfterReveal = revealStartedAt < 0 ? [] : entrance.slice(revealStartedAt)
        const blankFrames = entrance.filter((sample) => sample.backdrop < .95 && sample.appOpacity < .02)
        const lateRevealFrames = landing.filter((sample) => sample.appOpacity < .92 || sample.backdrop > .06)
        const fadeFailures = portraitFades.filter((sample) => sample.backdrop > .06 || sample.appOpacity < .92 || sample.portraitEffectiveOpacity + sample.targetEffectiveOpacity < .9 || sample.expression !== sample.targetExpression)
        const blurAtLanding = landing.filter((sample) => sample.appFilter !== 'none' && sample.appFilter !== 'blur(0px)')
        let opacityDips = 0
        for (let i = 1; i < activeAfterReveal.length; i++) if (activeAfterReveal[i].appOpacity + .035 < activeAfterReveal[i - 1].appOpacity) opacityDips++
        return {
          state: document.documentElement.dataset.entrance,
          greeting: samples.find((sample) => sample.greeting)?.greeting || '',
          expression: samples.find((sample) => sample.greeting)?.expression || '',
          activeFrames: entrance.length, landingFrames: landing.length,
          portraitFadeFrames: portraitFades.length,
          minPortraitOpacity: entrance.length ? Math.min(...entrance.map((sample) => sample.portraitOpacity)) : null,
          minBackdropAtLanding: landing.length ? Math.min(...landing.map((sample) => sample.backdrop)) : null,
          minAppAtLanding: landing.length ? Math.min(...landing.map((sample) => sample.appOpacity)) : null,
          blankFrames: blankFrames.length, lateRevealFrames: lateRevealFrames.length,
          portraitFadeFailures: fadeFailures.length, appOpacityDipsAfterReveal: opacityDips,
          blurredHandoffFrames: blurAtLanding.length,
          postHandoffVisible: later.length > 0 && later.every((sample) => sample.appOpacity > .98 && sample.targetEffectiveOpacity > .98 && sample.backdrop === 0),
          imagesReady: [...document.querySelectorAll('.entrance-portrait img')].every((image) => image.complete && image.naturalWidth > 0),
          sampleCount: samples.length,
        }
      })
      const run = { reload: index + 1, cache: cacheDisabled ? 'cold' : 'warm', ...data }
      runs.push(run)
      console.log(`${scenario.theme}/${scenario.device} ${run.reload} ${run.cache}: frames=${run.activeFrames}, landing=${run.landingFrames}, blank=${run.blankFrames}, fadeFails=${run.portraitFadeFailures}, greeting=${JSON.stringify(run.greeting)}`)
      const prefix = `${scenario.theme}/${scenario.device} reload ${index + 1}`
      if (!run.activeFrames) failures.push(`${prefix}: no entrance frames were sampled`)
      if (!run.landingFrames) failures.push(`${prefix}: portrait never reached the destination while active`)
      if (run.blankFrames) failures.push(`${prefix}: ${run.blankFrames} frames expose the blank-screen gap`)
      if (run.lateRevealFrames) failures.push(`${prefix}: homepage/backdrop were not ready at portrait landing`)
      if (run.portraitFadeFailures) failures.push(`${prefix}: portrait faded without an opaque matching handoff`)
      if (run.blurredHandoffFrames) failures.push(`${prefix}: homepage was still blurred at avatar handoff`)
      if (run.appOpacityDipsAfterReveal) failures.push(`${prefix}: homepage opacity dipped after reveal started`)
      if (!run.postHandoffVisible) failures.push(`${prefix}: homepage or final portrait was not fully visible after handoff`)
      if (!run.imagesReady) failures.push(`${prefix}: entrance avatar art did not decode before handoff`)
    }
    report.scenarios.push({ theme: scenario.theme, device: scenario.device, viewport: scenario.viewport, runs })
    await page.close()
    const videoPath = await page.video()?.path()
    const videoFile = `${outputDir}/${scenario.theme}-${scenario.device}.webm`
    if (videoPath) await rename(videoPath, videoFile)
    report.scenarios.at(-1).video = videoFile
    await context.close()
  }

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const reducedPage = await reducedContext.newPage()
  await reducedPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await reducedPage.waitForSelector('[data-profile-avatar]', { timeout: 10000 })
  report.reducedMotion = await reducedPage.evaluate(() => ({
    entranceStage: document.documentElement.dataset.entrance || 'unset',
    overlayPresent: !!document.querySelector('.entrance-overlay'),
    appOpacity: getComputedStyle(document.querySelector('.app-content')).opacity,
    targetOpacity: getComputedStyle(document.querySelector('[data-profile-avatar]')).opacity,
  }))
  if (report.reducedMotion.entranceStage !== 'unset' || report.reducedMotion.overlayPresent || Number(report.reducedMotion.appOpacity) < .98 || Number(report.reducedMotion.targetOpacity) < .98) failures.push('Reduced motion did not open directly to the accessible homepage')
  await reducedContext.close()
} finally {
  await browser.close()
}

const allGreetings = report.scenarios.flatMap((scenario) => scenario.runs.map((run) => run.greeting))
report.uniqueGreetingCount = new Set(allGreetings).size
report.greetings = allGreetings
if (report.uniqueGreetingCount < 3) failures.push(`Only ${report.uniqueGreetingCount} greeting variations appeared across reloads`)
report.failures = failures
await mkdir(outputDir, { recursive: true })
await writeFile(`${outputDir}/results.json`, JSON.stringify(report, null, 2))
console.log(`Saved ${outputDir}/results.json; unique greetings: ${report.uniqueGreetingCount}`)
if (failures.length) {
  console.error(failures.map((failure) => `FAIL: ${failure}`).join('\n'))
  process.exitCode = 1
} else console.log('PASS: composited transition, continuous handoff, themes, viewports, reloads, cache modes, and greeting rotation')

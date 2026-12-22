import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://127.0.0.1:5173'
const out = resolve(process.cwd(), 'docs/phase10')
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.addInitScript(() => {
  const audit = { longTasks: [], contexts: [], oscillatorStarts: 0, reactCommits: 0, commitSamples: [] }
  Object.defineProperty(window, '__phase10Audio', { value: audit })
  const roots = new Map()
  let rendererId = 0
  Object.defineProperty(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', { value: {
    supportsFiber: true,
    renderers: new Map(),
    inject(renderer) { const id = ++rendererId; this.renderers.set(id, renderer); return id },
    getFiberRoots(id) { return roots.get(id) ?? new Set() },
    onCommitFiberRoot(id, root) {
      if (!roots.has(id)) roots.set(id, new Set())
      roots.get(id).add(root)
      audit.reactCommits++
      let fiber = root.current, count = 0
      const stack = [fiber]
      while (stack.length) {
        const item = stack.pop()
        if (!item) continue
        count++
        if (item.child) stack.push(item.child)
        if (item.sibling) stack.push(item.sibling)
      }
      audit.commitSamples.push({ at: performance.now(), fiberCount: count })
    },
    onPostCommitFiberRoot() {},
    onCommitFiberUnmount() {},
    onScheduleFiberRoot() {},
    checkDCE() {},
  } })
  try {
    const Native = window.AudioContext
    if (Native) {
      class ObservedAudioContext extends Native {
        constructor(...args) {
          super(...args)
          audit.contexts.push(this)
          this.addEventListener('statechange', () => {})
        }
      }
      window.AudioContext = ObservedAudioContext
      const createOscillator = Native.prototype.createOscillator
      Native.prototype.createOscillator = function (...args) {
        const oscillator = createOscillator.apply(this, args)
        const start = oscillator.start.bind(oscillator)
        oscillator.start = (...startArgs) => { audit.oscillatorStarts++; return start(...startArgs) }
        return oscillator
      }
    }
  } catch {}
  try {
    new PerformanceObserver(list => audit.longTasks.push(...list.getEntries().map(entry => ({ startTime: entry.startTime, duration: entry.duration })))).observe({ type: 'longtask', buffered: true })
  } catch {}
})

async function frameSample(ms) {
  return page.evaluate(async duration => {
    const deltas = []
    let last = performance.now()
    await new Promise(resolve => {
      const end = last + duration
      function frame(now) {
        deltas.push(now - last); last = now
        if (now < end) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
    const sorted = deltas.slice(1).sort((a, b) => a - b)
    const percentile = p => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0
    return { frames: deltas.length - 1, medianMs: percentile(.5), p95Ms: percentile(.95), p99Ms: percentile(.99), over16_7ms: deltas.filter(delta => delta > 16.7).length, over33ms: deltas.filter(delta => delta > 33).length }
  }, ms)
}

const routeResults = []
const routes = ['/', '/about', '/work', '/case-studies', '/case-studies/ai-developer-platform', '/case-studies/incident-management', '/human', '/postcards', '/resume']
try {
  for (const route of routes) {
    const start = Date.now()
    await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.site-shell')
    const navigation = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { domInteractiveMs: n?.domInteractive, domContentLoadedMs: n?.domContentLoadedEventEnd, loadMs: n?.loadEventEnd, fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime } })
    await page.waitForTimeout(300)
    routeResults.push({ route, navigation, elapsedToSelectorAnd300msSettle: Date.now() - start, title: await page.title() })
  }
  await page.evaluate(() => { try { localStorage.removeItem('santhosha-sound-muted') } catch {} })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.theme-control')
  // Allow the provider's idle audio warmup to run before measuring the first
  // trusted interaction, matching a visitor who reads before clicking.
  await page.waitForTimeout(1500)
  const nav = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0]
    const paint = Object.fromEntries(performance.getEntriesByType('paint').map(entry => [entry.name, entry.startTime]))
    const resources = performance.getEntriesByType('resource')
    return { domInteractiveMs: n?.domInteractive, domContentLoadedMs: n?.domContentLoadedEventEnd, loadMs: n?.loadEventEnd, paint, resourceCount: resources.length, transferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, 0) }
  })
  const session = await context.newCDPSession(page)
  await session.send('Profiler.enable')
  await session.send('Profiler.start')
  await page.evaluate(() => { window.__phase10Audio.longTasks = []; window.__phase10Audio.commitSamples = []; window.__phase10Audio.reactCommits = 0 })

  const coldAudioStart = await page.evaluate(() => ({ mutedPreference: localStorage.getItem('santhosha-sound-muted'), mutedButton: document.querySelector('.sound-toggle')?.getAttribute('aria-pressed'), contextCountBeforeGesture: window.__phase10Audio?.contexts.length ?? -1 }))
  await page.locator('.theme-control').click()
  await page.waitForTimeout(120)
  const coldAudioAfter = await page.evaluate(() => ({ contexts: window.__phase10Audio?.contexts.map(context => context.state), oscillatorStarts: window.__phase10Audio?.oscillatorStarts ?? 0 }))

  const framesBefore = await frameSample(1800)
  const avatar = page.locator('[data-profile-avatar]').first()
  if (await avatar.count()) {
    const box = await avatar.boundingBox()
    if (box) for (let i = 0; i < 50; i++) await page.mouse.move(box.x + 10 + (i % 30), box.y + 10 + (i % 20))
  }
  const framesAvatar = await frameSample(1600)

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(3500)
  const stage = page.locator('.pile-stage')
  const physics = { stageVisible: await stage.isVisible().catch(() => false), toyCount: await page.locator('.pile-object').count() }
  let framesPhysics = null
  if (physics.toyCount) {
    const toy = page.locator('.pile-object').first()
    const box = await toy.boundingBox()
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      for (let i = 0; i < 20; i++) await page.mouse.move(box.x + box.width / 2 + i * 9, box.y + box.height / 2 - i * 3, { steps: 1 })
      await page.mouse.up()
      framesPhysics = await frameSample(2200)
    }
  }
  const final = await page.evaluate(() => {
    const tasks = window.__phase10Audio?.longTasks ?? []
    return { longTaskCount: tasks.length, longTaskTotalMs: tasks.reduce((sum, task) => sum + task.duration, 0), longestTaskMs: Math.max(0, ...tasks.map(task => task.duration)), browser: navigator.userAgent, devicePixelRatio }
  })
  let cpu = null
  try {
    const result = await session.send('Profiler.stop')
    const profile = result.profile
    const self = new Map()
    for (let i = 0; i < (profile.samples?.length ?? 0); i++) self.set(profile.samples[i], (self.get(profile.samples[i]) ?? 0) + (profile.timeDeltas?.[i] ?? 0))
    const names = new Map(profile.nodes.map(node => [node.id, node.callFrame]))
    cpu = [...self].map(([id, microseconds]) => ({ function: names.get(id)?.functionName || '(anonymous)', url: names.get(id)?.url || '', selfMs: microseconds / 1000 })).sort((a, b) => b.selfMs - a.selfMs).slice(0, 15)
  } catch {}
  const commitStats = await page.evaluate(() => {
    const samples = window.__phase10Audio.commitSamples ?? []
    return { commits: window.__phase10Audio.reactCommits ?? 0, sampleCount: samples.length }
  })
  const report = { base, mode: /:417[34](?:\/|$)/.test(base) ? 'production-preview' : 'development', routeResults, navigation: nav, coldAudio: { before: coldAudioStart, afterFirstGesture: coldAudioAfter }, frameSamples: { idleAfterLoad: framesBefore, avatarPointerWorkload: framesAvatar, activePhysicsDrag: framesPhysics }, physics, runtime: final, reactCommitsDuringInteractions: commitStats, topCpuSamples: cpu, errors }
  await writeFile(resolve(out, `${report.mode}-after.json`), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify(report, null, 2))
} finally {
  await context.close()
  await browser.close()
}

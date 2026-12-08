import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const routes = {}
  for (const path of ['/', '/about.html', '/work.html', '/case-studies.html', '/human.html']) {
    await page.goto(`https://krishnagupta.web.app${path}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(100)
    routes[path] = await page.evaluate(() => [...document.querySelectorAll('h1, main > *, .reveal')].slice(0, 18).map(element => {
      const style = getComputedStyle(element)
      return { tag: element.tagName, cls: String(element.className), opacity: style.opacity, transform: style.transform, transition: style.transition, animation: style.animation, animations: element.getAnimations().map(item => ({ duration: item.effect?.getTiming().duration, easing: item.effect?.getTiming().easing, currentTime: item.currentTime, playState: item.playState })) }
    }))
  }
  await page.goto('https://krishnagupta.web.app/', { waitUntil: 'networkidle' })
  await page.locator('.pile').scrollIntoViewIfNeeded(); await page.waitForTimeout(800)
  const pile = page.locator('.pile-item.in').first()
  const drag = []
  const box = await pile.boundingBox()
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 105, box.y + box.height / 2 + 30, { steps: 8 }); await page.mouse.up()
    for (const delay of [60, 180, 400, 800, 1200]) {
      await page.waitForTimeout(delay)
      drag.push({ elapsedMs: delay, style: await pile.getAttribute('style'), rect: await pile.boundingBox() })
    }
  }
  const tidy = page.locator('.pile-tidy')
  const tidyStates = []
  if (await tidy.count()) {
    await tidy.click()
    for (const delay of [60, 180, 400, 800]) {
      await page.waitForTimeout(delay)
      tidyStates.push({ elapsedMs: delay, style: await pile.getAttribute('style') })
    }
  }
  console.log(JSON.stringify({ routes, drag, tidyStates }, null, 2))
} finally { await browser.close() }

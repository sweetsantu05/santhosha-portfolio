import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
try {
  const probe = async (pressR) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    await page.goto('https://krishnagupta.web.app/', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1800)
    const read = () => page.evaluate(() => ({
      htmlClass: document.documentElement.className,
      theme: document.documentElement.dataset.theme,
      storage: Object.fromEntries(Object.entries(localStorage)),
      audio: [...document.querySelectorAll('audio')].map(audio => ({ paused: audio.paused, muted: audio.muted, time: audio.currentTime })),
      soundButton: document.querySelector('.sound-toggle')?.getAttribute('aria-label'),
      canvas: [...document.querySelectorAll('canvas')].map(canvas => canvas.toDataURL().slice(0, 90)),
      bodyText: document.body.innerText.slice(-350),
    }))
    const before = await read()
    if (pressR) await page.keyboard.press('r')
    await page.waitForTimeout(120)
    const ms120 = await read()
    await page.waitForTimeout(400)
    const ms520 = await read()
    await page.waitForTimeout(700)
    const ms1220 = await read()
    await page.close()
    return { before, ms120, ms520, ms1220 }
  }
  const [withR, withoutR] = await Promise.all([probe(true), probe(false)])
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await page.goto('https://krishnagupta.web.app/', { waitUntil: 'networkidle' })
  await page.locator('.pile').scrollIntoViewIfNeeded()
  await page.waitForTimeout(900)
  const haptics = await page.evaluate(() => [...document.querySelectorAll('[data-haptic]')].map(element => ({ tag: element.tagName, cls: String(element.className), text: element.textContent?.trim().slice(0, 50), value: element.getAttribute('data-haptic') })))
  await page.close()
  console.log(JSON.stringify({ withR, withoutR, haptics }, null, 2))
} finally { await browser.close() }

import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const out = 'docs/phase7-1c-qa/reference'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const result = { observations: [], scenes: [] }
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, recordVideo: { dir: out, size: { width: 1440, height: 1000 } }, reducedMotion: 'no-preference' })
  const page = await context.newPage()
  await page.goto('https://krishnagupta.web.app/', { waitUntil: 'networkidle' })
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(3000)
  result.scenes.push(await page.evaluate(() => ({ title: document.title, pile: document.querySelector('[data-pile]')?.getBoundingClientRect().toJSON(), item: [...document.querySelectorAll('[data-pile-item]')].map(el => ({ id: el.dataset.pileItem, text: el.textContent?.trim(), rect: el.getBoundingClientRect().toJSON(), style: el.getAttribute('style'), html: el.outerHTML.slice(0, 260) })), labels: [...document.querySelectorAll('[data-pile] button,[data-pile] [role=button]')].map(el => ({ label: el.getAttribute('aria-label'), title: el.getAttribute('title'), text: el.textContent?.trim() })), buttons: [...document.querySelectorAll('button')].map(el => ({ label: el.getAttribute('aria-label'), title: el.title, text: el.textContent?.trim() })).filter(el => /tidy|reset|pile|pile/i.test(`${el.label} ${el.title} ${el.text}`)) })))
  const objects = page.locator('[data-pile-item]')
  if (await objects.count()) {
    const first = objects.first(), second = objects.nth(1), firstBox = await first.boundingBox(), secondBox = await second.boundingBox()
    if (firstBox && secondBox) {
      await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height / 2); await page.mouse.down()
      await page.mouse.move(secondBox.x + secondBox.width / 2, secondBox.y + secondBox.height / 2, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(1700)
      result.observations.push({ action: 'slow push first into second', before: { first: firstBox, second: secondBox }, after: await page.evaluate(() => [...document.querySelectorAll('[data-pile-item]')].slice(0, 2).map(el => ({ id: el.dataset.pileItem, rect: el.getBoundingClientRect().toJSON(), style: el.getAttribute('style') }))) })
    }
    const phone = page.locator('[data-pile-item="nokia"]'), phoneBox = await phone.boundingBox()
    if (phoneBox) {
      await page.mouse.move(phoneBox.x + phoneBox.width / 2, phoneBox.y + phoneBox.height / 2); await page.mouse.down()
      await page.mouse.move(phoneBox.x + 260, phoneBox.y - 210, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(1800)
      result.observations.push({ action: 'fast throw toward character', after: await phone.boundingBox(), dialogue: await page.locator('.me-say').allTextContents() })
    }
    const tidy = page.getByRole('button', { name: /tidy/i }).first()
    if (await tidy.count()) { await tidy.click(); await page.waitForTimeout(1800); result.observations.push({ action: 'tidy', state: await page.evaluate(() => [...document.querySelectorAll('[data-pile-item]')].map(el => ({ id: el.dataset.pileItem, style: el.getAttribute('style') }))) }) }
  }
  await page.waitForTimeout(300)
  await context.close()
  const video = await page.video().path()
  result.video = video
  await writeFile(`${out}/physics-observations.json`, JSON.stringify(result, null, 2))
  console.log(JSON.stringify({ result: 'captured', video, itemCount: result.scenes[0]?.item?.length, actions: result.observations.map(item => item.action) }, null, 2))
} finally { await browser.close() }

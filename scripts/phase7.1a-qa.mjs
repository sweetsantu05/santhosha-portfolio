import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const output = fileURLToPath(new URL('../docs/final-fidelity-qa/local/', import.meta.url))
const viewports = [[1920,1080],[1440,900],[1366,768],[1280,800],[1024,768],[768,1024],[430,932],[390,844],[375,812],[360,800],[320,720]]
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
const results = []
const errors = []
try {
  await mkdir(output, { recursive: true })
  for (const theme of ['light','dark']) {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    await context.addInitScript(value => localStorage.setItem('santhosha-theme', value), theme)
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    for (const [width,height] of viewports) {
      await page.setViewportSize({ width,height })
      const response = await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
      assert.equal(response?.status(),200,`homepage response ${width}x${height} ${theme}`)
      await page.locator('.goldfish-meta').waitFor()
      const frame = await page.locator('.site-shell').boundingBox()
      const dims = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, theme: document.documentElement.dataset.theme, title: document.title }))
      assert.ok(dims.scrollWidth <= width, `horizontal overflow ${width}x${height} ${theme}: ${dims.scrollWidth}`)
      assert.equal(dims.theme,theme)
      assert.equal(Math.round(frame.width),Math.min(width,720))
      results.push({ theme, viewport: `${width}x${height}`, frameWidth: Math.round(frame.width), documentWidth: dims.scrollWidth })
      if ([1920,390].includes(width)) await page.screenshot({ path: join(output,`homepage-${width}-${theme}.png`), fullPage: true })
    }
    await page.setViewportSize({ width: 1440,height: 1000 })
    await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' })
    await page.locator('.goldfish-meta').waitFor()
    assert.match(await page.locator('.goldfish-meta').innerText(),/^03 \/ 04.*krishna, with his flute$/)
    const canvas = page.locator('.goldfish-canvas')
    for (let i=0;i<4;i++) await canvas.click({ position: { x: 20+i*10,y: 20 } })
    assert.match(await page.locator('.goldfish-meta').innerText(),/^03 \/ 04/)
    const avatar = page.locator('.profile-avatar')
    for (let i=0;i<8;i++) { await avatar.click({ force: true }); if (i<7) await page.waitForTimeout(900) }
    await page.getByText("you've poked me 8 times. we're friends now.").waitFor({ timeout: 1000 })
    await page.screenshot({ path: join(output,`avatar-eight-pokes-${theme}.png`) })
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await page.locator('.pile-stage .pile-object').first().waitFor()
    assert.equal(await page.locator('.pile-object').count(),13)
    assert.ok((await page.locator('.profile-facts').innerText()).includes('santoshseadam2323@gmail.com'))
    await page.locator('.pile-stage').scrollIntoViewIfNeeded()
    await page.locator('[data-pile-item="flute"]').waitFor()
    const flute = page.locator('[data-pile-item="flute"]')
    const box = await flute.boundingBox()
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
    await page.mouse.down(); await page.mouse.move(box.x+box.width/2+10,box.y+box.height/2-10,{steps:3}); await page.mouse.up()
    await page.getByRole('button',{name:'tidy up'}).click()
    await page.getByText('Pile tidied up.').waitFor()
    await page.goto(`${baseUrl}/postcard?stamp=krishna`,{waitUntil:'domcontentloaded'})
    await page.locator('.postcard-paper').waitFor()
    assert.ok(await page.locator('.postcard-paper img').count())
    await page.screenshot({path:join(output,`postcard-krishna-${theme}.png`),fullPage:true})
    await context.close()
  }
  assert.deepEqual(errors,[],`browser errors: ${errors.join('; ')}`)
  await writeFile(join(output,'phase7.1a-responsive-results.json'),JSON.stringify({ viewports,themes:['light','dark'],results,errors },null,2))
  console.log(JSON.stringify({ result:'passed', viewportCount:viewports.length, themes:2, features:['theme/frame/overflow matrix','03/04 Krishna default','painting cycle','real 8-poke reaction','13 original toys','scene tidy','selected postcard stamp','console errors'],captures:output },null,2))
} finally { await browser.close() }

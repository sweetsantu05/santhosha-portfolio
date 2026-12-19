import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const base = 'http://localhost:5173'
const output = 'docs/fix10/after'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/postcards`, { waitUntil: 'domcontentloaded' })
await page.getByRole('heading', { name: 'the mailbox' }).waitFor()
await page.waitForFunction(() => !document.querySelector('.mailbox-heading')?.textContent?.includes('…'), null, { timeout: 20000 })

const initialStamps = await page.locator('.stamp-choice').evaluateAll(nodes => nodes.map(node => ({ id: node.getAttribute('aria-label'), loaded: node.querySelector('img')?.naturalWidth > 0 })))
if (initialStamps.length !== 4 || initialStamps.some(stamp => !stamp.loaded)) throw new Error('The four initial stamps did not load.')
await page.screenshot({ path: `${output}/postcards-initial-1440.png`, fullPage: true, animations: 'disabled' })
await page.getByRole('button', { name: 'Shuffle four new stamps' }).click()
const shuffled = await page.locator('.stamp-choice').evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')))
if (shuffled.length !== 4 || new Set(shuffled).size !== 4) throw new Error('Stamp shuffle did not show four unique stamps.')
await page.locator('.stamp-choice').nth(0).click()
if (!(await page.locator('.postage-stamp.is-on-card').count())) throw new Error('Selected stamp did not appear on the postcard.')
const selectedStampId = await page.locator('.stamp-choice.is-selected').getAttribute('aria-label')

const countText = await page.locator('.mailbox-heading > span').innerText()
if (!/^\d+ so far$/.test(countText)) throw new Error(`Mailbox count is not a live numeric count: ${countText}`)
const approvedCount = Number.parseInt(countText, 10)
if (approvedCount > 0 && !(await page.locator('.mailbox-card').count())) throw new Error('The mailbox count is positive but no approved postcard card is rendered.')
if (approvedCount > 0 && !(await page.locator('.mailbox-card-postage .postage-stamp').count())) throw new Error('Approved postcard stamp is missing.')
if (approvedCount > 0 && !(await page.locator('.mailbox-card-postage time').count())) throw new Error('Approved postcard date is missing.')

const responsive = []
for (const width of [360, 390, 768, 1280, 1440]) {
  for (const theme of ['light', 'dark']) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
    await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
    await page.waitForTimeout(180)
    const metrics = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, cards: document.querySelectorAll('.mailbox-card').length, columns: getComputedStyle(document.querySelector('.mailbox-cards')).gridTemplateColumns, stamps: document.querySelectorAll('.stamp-choice').length }))
    if (metrics.document > metrics.width || metrics.body > metrics.width) throw new Error(`Horizontal overflow at ${width}px (${theme}): ${JSON.stringify(metrics)}`)
    responsive.push({ width, theme, ...metrics })
    if (width === 390 || width === 1440) await page.screenshot({ path: `${output}/postcards-${width}-${theme}.png`, fullPage: true, animations: 'disabled' })
  }
}

await page.goto(base, { waitUntil: 'domcontentloaded' })
await page.getByRole('heading', { name: 'say hi' }).waitFor()
await page.locator('.contact-stamps').scrollIntoViewIfNeeded()
await page.waitForTimeout(900)
await page.screenshot({ path: `${output}/homepage-contact-stamps-1440.png`, animations: 'disabled' })
const contactStampInfo = await page.locator('.contact-stamps a').evaluateAll(nodes => nodes.map(node => ({ stamp: new URL(node.href).searchParams.get('stamp'), imageLoaded: node.querySelector('img')?.naturalWidth > 0, numbered: Boolean(node.querySelector(':scope > span:not(.postage-stamp)')) })))
if (contactStampInfo.map(item => item.stamp).join(',') !== '06,24,22,27' || contactStampInfo.some(item => !item.imageLoaded || item.numbered)) throw new Error('Homepage contact stamp collection does not match the four reference paintings.')
await page.locator('.contact-copy').click()
const copiedEmail = await page.evaluate(() => navigator.clipboard.readText())
if (copiedEmail !== await page.locator('.home-contact-email').innerText()) throw new Error('Copy-email button did not copy the displayed email.')
if (!(await page.getByRole('button', { name: 'Email copied' }).count())) throw new Error('Copy-email confirmation did not appear.')

const report = { reference: 'stored public reference capture from phase6-qa', local: base, approvedCount, initialStamps, shuffledStamps: shuffled, selectedStamp: selectedStampId, contactStampInfo, copiedEmailVerified: true, responsive, pageErrors: errors }
await writeFile(`${output}/results.json`, `${JSON.stringify(report, null, 2)}\n`)
if (errors.length) throw new Error(`Page errors: ${errors.join(' | ')}`)
console.log(JSON.stringify({ approvedCount, fourContactStamps: true, shuffle: true, copiedEmailVerified: true, responsiveWidths: responsive.length, pageErrors: errors.length, screenshots: output }, null, 2))
await browser.close()

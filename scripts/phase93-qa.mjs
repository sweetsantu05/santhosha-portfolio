import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createHash } from 'node:crypto'

const base = process.env.PHASE93_URL ?? 'http://127.0.0.1:5173'
const output = resolve('docs/phase9.3')
const screenshots = resolve(output, 'screenshots')
await mkdir(screenshots, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', acceptDownloads: true })
await context.grantPermissions(['clipboard-read', 'clipboard-write'])
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })

try {
  await page.goto(`${base}/resume`, { waitUntil: 'networkidle' })
  await page.locator('.resume-preview.is-ready canvas').waitFor({ timeout: 30000 })
  assert.equal(await page.title(), 'santhosha / resume')
  assert.match(await page.locator('.resume-breadcrumb').innerText(), /home\s*\/\s*one page/)
  assert.equal(await page.locator('.resume-preview-error').count(), 0)
  const sourcePdf = await readFile('public/resume/Santhosha_Mohananda_Resume.pdf')
  const sourceDocument = await getDocument({ data: new Uint8Array(sourcePdf), useSystemFonts: true }).promise
  const sourcePage = await sourceDocument.getPage(1)
  const sourceText = await sourcePage.getTextContent()
  const docInfo = { pageCount: sourceDocument.numPages, textItems: sourceText.items.filter(item => 'str' in item).length, canvas: await page.locator('.resume-preview canvas').evaluate(canvas => ({ width: canvas.width, height: canvas.height })) }
  assert.ok(docInfo.pageCount >= 1)
  assert.ok(docInfo.textItems > 10, 'resume PDF should contain selectable text')
  assert.ok(docInfo.canvas.width > 250 && docInfo.canvas.height > 300)

  const copied = page.getByRole('button', { name: /copy resume page link/i })
  await copied.click()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'https://santhosha-portfolio-postcards.web.app/resume')
  await page.getByRole('button', { name: /copied/i }).waitFor()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: /download pdf/i }).click()
  const download = await downloadPromise
  assert.equal(download.suggestedFilename(), 'Santhosha_Mohananda_Resume.pdf')
  const downloadedPdf = await readFile(await download.path())
  assert.deepEqual(downloadedPdf, sourcePdf, 'download should preserve the original PDF bytes')
  const servedPdf = await context.request.get(`${base}/resume/Santhosha_Mohananda_Resume.pdf`)
  assert.equal(servedPdf.status(), 200)
  assert.match(servedPdf.headers()['content-type'] ?? '', /application\/pdf/)
  assert.deepEqual(await servedPdf.body(), sourcePdf, 'served PDF should match the original file')

  const widths = [320, 375, 390, 402, 430, 768, 1024, 1440, 1920]
  const layout = []
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(100)
    const measure = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, canvasWidth: document.querySelector('.resume-preview canvas')?.getBoundingClientRect().width ?? 0, paperWidth: document.querySelector('.resume-paper')?.getBoundingClientRect().width ?? 0 }))
    assert.equal(measure.scrollWidth, measure.width, `horizontal overflow at ${width}px`)
    assert.ok(measure.canvasWidth <= measure.paperWidth + 1, `canvas exceeds paper at ${width}px`)
    layout.push(measure)
  }

  await page.setViewportSize({ width: 1440, height: 1000 })
  for (const theme of ['light', 'dark']) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme }, theme)
    await page.screenshot({ path: resolve(screenshots, `resume-desktop-${theme}.png`), fullPage: true })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.style.colorScheme = 'dark' })
  await page.screenshot({ path: resolve(screenshots, 'resume-mobile-dark.png'), fullPage: true })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'light' })
  await page.screenshot({ path: resolve(screenshots, 'resume-mobile-light.png'), fullPage: true })

  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('.resume-preview.is-ready canvas').waitFor({ timeout: 30000 })
  assert.equal(await page.title(), 'santhosha / resume')
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.locator('.home-page').waitFor()
  assert.equal(await page.getByRole('link', { name: 'resume' }).count(), 1)
  await page.getByRole('link', { name: 'resume' }).click()
  await page.waitForURL('**/resume')
  await page.goBack()
  await page.waitForURL(base)
  await page.goForward()
  await page.waitForURL('**/resume')
  assert.deepEqual(errors, [], 'browser console or page errors')

  const report = { result: 'pass', route: 'direct, refresh, home navigation, back and forward', title: 'santhosha / resume', pdf: { served: true, originalBytesPreserved: true, sha256: createHash('sha256').update(sourcePdf).digest('hex'), pageCount: docInfo.pageCount, selectableTextItemsOnFirstPage: docInfo.textItems, canvas: docInfo.canvas, downloadedFilename: download.suggestedFilename(), bytes: sourcePdf.length }, copiedUrl: 'https://santhosha-portfolio-postcards.web.app/resume', responsiveWidths: layout, themes: ['light', 'dark'], screenshots: ['resume-desktop-light.png', 'resume-desktop-dark.png', 'resume-mobile-light.png', 'resume-mobile-dark.png'], browserErrors: errors }
  await (await import('node:fs/promises')).writeFile(resolve(output, 'TEST_RESULTS.json'), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify(report, null, 2))
} finally {
  await context.close()
  await browser.close()
}

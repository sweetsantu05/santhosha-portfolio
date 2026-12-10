import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const result = {}
try {
  for (const [label, url] of [['reference', 'https://krishnagupta.web.app/about'], ['local', 'http://127.0.0.1:4173/about']]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 })
    await page.waitForTimeout(1300)
    result[label] = await page.evaluate(() => {
      const heading = document.querySelector('h1')
      const selectors = ['header', 'h1', '.page-head', '.about-head', '.editorial-heading', '.editorial-breadcrumb', '.editorial-title-row', '.editorial-kicker', '.editorial-portrait', '.about-story', '.about-story p', '.section-divider', '.dotted-section', 'article > p']
      const geometry = Object.fromEntries(selectors.map(selector => {
        const element = document.querySelector(selector)
        if (!element) return [selector, null]
        const rect = element.getBoundingClientRect(), css = getComputedStyle(element)
        return [selector, { x: rect.x, y: rect.y, width: rect.width, height: rect.height, fontSize: css.fontSize, lineHeight: css.lineHeight, marginTop: css.marginTop, paddingTop: css.paddingTop }]
      }))
      const pageHead = document.querySelector('.page-head')
      return { geometry, headingAncestors: [heading?.parentElement?.className, heading?.parentElement?.parentElement?.className], headerSiblings: [...(pageHead?.parentElement?.children ?? [])].slice(0, 6).map(element => { const rect = element.getBoundingClientRect(); return { tag: element.tagName, className: element.className, y: rect.y, height: rect.height } }), paragraphTops: [...document.querySelectorAll('p')].slice(0, 6).map(element => ({ text: element.textContent?.trim().slice(0, 52), y: element.getBoundingClientRect().y, fontSize: getComputedStyle(element).fontSize, lineHeight: getComputedStyle(element).lineHeight })) }
    })
    await page.close()
  }
  const report = JSON.stringify(result, null, 2)
  await writeFile('docs/phase8/phase8-layout-results.json', report)
  console.log(report)
} finally { await browser.close() }

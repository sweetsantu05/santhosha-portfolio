import { chromium } from 'playwright'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try {
 for(const theme of ['dark','light'])for(const width of [1440,390]) {
  const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1})
  await page.addInitScript(theme=>localStorage.setItem('santhosha-theme',theme),theme)
  await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'})
  await page.waitForSelector('.goldfish-media[data-painting-phase="live"]')
  await page.screenshot({path:`docs/fix05/after-${width}-${theme}.png`})
  await page.close()
 }
}finally{await browser.close()}

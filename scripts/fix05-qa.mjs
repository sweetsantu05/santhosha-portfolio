import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const errors=[],results=[]
try {
  for(const theme of ['dark','light']) {
    const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1})
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(theme=>localStorage.setItem('santhosha-theme',theme),theme)
    await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'})
    await page.waitForSelector('.goldfish-media[data-painting-phase="live"]',{timeout:20000})
    for(const width of [1440,390,320,360,375,414,768,1280,1920]) {
      await page.setViewportSize({width,height:1000})
      await page.waitForTimeout(450)
      await page.waitForFunction(()=>document.querySelector('.goldfish-media')?.dataset.paintingPhase==='live' && document.querySelector('.goldfish-canvas').width === Math.round(document.querySelector('.goldfish-stage').getBoundingClientRect().width))
      const data=await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON()
        const style=s=>getComputedStyle(document.querySelector(s))
        const pills=[...document.querySelectorAll('.profile-socials .profile-pill')].map(n=>({text:n.textContent,rect:n.getBoundingClientRect().toJSON()}))
        return {width:innerWidth,theme:document.documentElement.dataset.theme,overflow:document.documentElement.scrollWidth>innerWidth,
          name:document.querySelector('h1').getAttribute('aria-label'),tagline:document.querySelector('.hero-lede').textContent,
          facts:[...document.querySelectorAll('.profile-fact')].map(n=>n.textContent),pills,
          socialRows:[...new Set(pills.map(p=>Math.round(p.rect.y)))].length,
          aboutLink:style('.nav-link[href="/about"]').display,counter:style('.goldfish-meta').display,
          avatar:rect('.profile-avatar-home'),painting:rect('.goldfish-stage'),band:rect('.profile-separator'),
          heading:rect('.about-preview .home-section-heading'),canvas:document.querySelector('.goldfish-canvas').width,
          dpr:devicePixelRatio,strokes:document.querySelector('.goldfish-media').dataset.strokeCount,
          buildMs:document.querySelector('.goldfish-media').dataset.buildMs,
          tooltip:style('.postcard-tooltip').opacity,
        }
      })
      results.push(data)
      assert.equal(data.overflow,false,`${width} ${theme}: horizontal overflow`)
      assert.equal(data.facts.length,4)
      assert.equal(data.name,'santhosha mohananda')
      assert.equal(data.tagline,'software engineer with a curious mind')
      assert.match(data.facts[1],/\d+:\d{2} [ap]m · [a-z]+/)
      assert.equal(data.pills.length,5)
      assert.equal(data.band.height,32)
      assert.equal(data.counter==='none',width<=560)
      assert.equal(data.aboutLink==='none',width<=520)
      assert.equal(data.canvas,Math.round(data.painting.width))
      if(width>=360&&width<=414)assert.equal(data.socialRows,2)
      if(width===1440||width===390)await page.screenshot({path:`docs/fix05/after-${width}-${theme}.png`})
      console.log('layout',width,theme,data.socialRows,'rows',data.strokes,'strokes')
    }
    await page.close()
  }
  fs.writeFileSync('docs/fix05/local-layout.json',JSON.stringify({results,errors},null,2))
  assert.deepEqual(errors,[])
  console.log('PASS: 18 responsive/theme cases, no browser errors')
}finally{await browser.close()}

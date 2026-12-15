import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),p=await c.newPage(),result={}
await c.addInitScript(()=>localStorage.setItem('santhosha-sound-muted','true'))
try{
 await p.goto('http://127.0.0.1:5173/work');await p.locator('.project-screens').scrollIntoViewIfNeeded();await p.waitForTimeout(300)
 const rect=await p.locator('.project-screens').boundingBox(),session=await c.newCDPSession(p)
 async function swipe(from,to){await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+(to.x-from.x)*i/12,y:from.y+(to.y-from.y)*i/12}]});await p.waitForTimeout(18)}await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(450)}
 await swipe({x:330,y:rect.y+110},{x:65,y:rect.y+110});result.horizontalScroll=await p.locator('.project-screens').evaluate(n=>n.scrollLeft);assert(result.horizontalScroll>50)
 const y=await p.evaluate(()=>scrollY),r=await p.locator('.project-screens').boundingBox();await swipe({x:200,y:r.y+180},{x:200,y:r.y+65});result.verticalScroll=await p.evaluate(()=>scrollY)-y;assert(result.verticalScroll>25)
 assert.equal(await p.locator('.project-lightbox').count(),0,'swipe does not open viewer')
 await p.locator('.project-screens').evaluate(n=>n.scrollLeft=0);await p.locator('.project-shot').first().tap();await p.waitForSelector('.project-lightbox[open]');await p.locator('.project-lightbox-close').tap();await p.waitForSelector('.project-lightbox',{state:'detached'});result.tapViewer=true
 for(const size of ['mobile','desktop']){
  await p.getByRole('button',{name:size==='mobile'?'mobile web':'desktop',exact:true}).click()
  const imgs=p.locator('.project-shot img')
  for(let i=0;i<6;i++){await imgs.nth(i).scrollIntoViewIfNeeded();await imgs.nth(i).evaluate(i=>i.decode());assert(await imgs.nth(i).evaluate(i=>Math.abs(i.getBoundingClientRect().width/i.getBoundingClientRect().height-i.naturalWidth/i.naturalHeight)<.001))}
 }
 result.allTwelveRatios=true;assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 await p.locator('.project-gallery').scrollIntoViewIfNeeded();await p.screenshot({path:'docs/fix07/after-touch-desktop-collection.png'})
 fs.writeFileSync('docs/fix07/touch-results.json',JSON.stringify(result,null,2));console.log(result)
}finally{await b.close()}

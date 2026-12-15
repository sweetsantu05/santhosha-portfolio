import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const results={}
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 await page.goto('http://127.0.0.1:5173/work',{waitUntil:'networkidle'});await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.waitForTimeout(4200)
 const stage=page.locator('.pile-stage');await stage.scrollIntoViewIfNeeded();const s=await stage.boundingBox()
 const head=await stage.evaluate(n=>({x:Number(n.dataset.colliderHeadX),y:Number(n.dataset.colliderHeadY),r:Number(n.dataset.colliderHeadRadius)}))
 const watch=page.locator('[data-pile-item=watch]');await watch.evaluate(n=>n.style.zIndex='40');await watch.scrollIntoViewIfNeeded();const b=await watch.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();const grabbed=await watch.evaluate(n=>n.classList.contains('is-dragging'));if(!grabbed) console.log(await page.evaluate(({b})=>({box:b,hit:document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.outerHTML.slice(0,700),dragged:document.querySelector('.is-dragging')?.outerHTML.slice(0,300)}),{b}));assert(grabbed);await page.mouse.move(s.x+head.x,s.y+head.y,{steps:30});await page.waitForTimeout(600)
 const held=await watch.evaluate(n=>({x:Number(n.dataset.physicsX),y:Number(n.dataset.physicsY)}));await page.mouse.up();await page.waitForTimeout(400)
 const released=await watch.evaluate(n=>({x:Number(n.dataset.physicsX),y:Number(n.dataset.physicsY)}));const distance=p=>Math.hypot(p.x-head.x,p.y-head.y)
 results.headCollision={head,held,released,heldDistance:distance(held),releasedDistance:distance(released)}
 assert(distance(held)>head.r+18,`watch embedded during drag: ${JSON.stringify(results.headCollision)}`);assert(distance(released)>head.r+18)
 const cassette=page.locator('[data-pile-item=cassette]');await cassette.focus();await page.keyboard.press('Enter');await page.waitForTimeout(400);assert(await cassette.evaluate(n=>n.classList.contains('cassette-playing')))
 const cb=await cassette.boundingBox();await page.mouse.move(cb.x+cb.width/2,cb.y+cb.height/2);await page.mouse.down();await page.mouse.move(cb.x+150,cb.y-80,{steps:3});await page.mouse.move(cb.x-70,cb.y-20,{steps:3});await page.mouse.up();await page.waitForTimeout(350);results.ribbon=await page.locator('.cassette-tape-canvas').getAttribute('data-active');assert.equal(results.ribbon,'true')
 await page.getByRole('button',{name:'tidy up',exact:true}).click();await page.waitForTimeout(1000);assert.equal(await page.locator('.cassette-tape-canvas').getAttribute('data-active'),null);assert.equal(await cassette.evaluate(n=>n.classList.contains('cassette-playing')),false);results.cassette=true
 await page.goto('http://127.0.0.1:5173/about',{waitUntil:'networkidle'});await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.waitForTimeout(2500);assert.equal(await page.locator('.pile-stage').getAttribute('data-drop-started'),'true');results.freshRoute=true
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await mobile.goto('http://127.0.0.1:5173/work',{waitUntil:'networkidle'});await mobile.evaluate(()=>scrollTo(0,document.body.scrollHeight));await mobile.waitForTimeout(3500);await mobile.locator('.pile-character').tap();await mobile.waitForTimeout(850);assert(await mobile.locator('.pile-speech').count()>0);results.touch=true
 const touchToy=mobile.locator('[data-pile-item=watch]');await touchToy.evaluate(n=>n.style.zIndex='40');await touchToy.scrollIntoViewIfNeeded();const tb=await touchToy.boundingBox(),start={x:tb.x+tb.width/2,y:tb.y+tb.height/2};const cdp=await mobile.context().newCDPSession(mobile)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});assert(await touchToy.evaluate(n=>n.classList.contains('is-dragging')))
 for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+50*i/6,y:start.y-65*i/6}]});await mobile.waitForTimeout(35)}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mobile.waitForTimeout(300);assert.equal(await touchToy.evaluate(n=>n.classList.contains('is-dragging')),false);results.touchDrag=true
 await writeFile('docs/fix04/physics-results.json',JSON.stringify(results,null,2));console.log(results)
}finally{await browser.close()}

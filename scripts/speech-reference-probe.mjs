import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
const browser = await chromium.launch({headless:false, executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const page = await browser.newPage()
const bundles=[]
page.on('response', async r => { if (/\.js(?:\?|$)/.test(r.url())) { const text=await r.text().catch(()=> ''); if (/poked|createOscillator|voice\(|\.me-say|ask-chip/.test(text)) bundles.push({url:r.url(),text}) } })
try {
 await page.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle',timeout:45000})
 await page.waitForTimeout(5000)
 console.log(await page.locator('button').evaluateAll(nodes=>nodes.map(n=>({label:n.getAttribute('aria-label'),cls:n.className,text:n.textContent?.slice(0,100)}))))
 await mkdir('docs/speech-qa',{recursive:true})
 for(let i=0;i<bundles.length;i++) await writeFile(`docs/speech-qa/reference-bundle-${i}.txt`,bundles[i].text)
 console.log('bundles',bundles.map(b=>({url:b.url,size:b.text.length})))
 const sound=page.getByRole('button',{name:/sound off|unmute|enable sound/i}).first(); if(await sound.count()) await sound.click()
 console.log(await page.locator('[class*=avatar], [class*=speech], [class*=bubble]').evaluateAll(nodes=>nodes.slice(0,20).map(n=>({cls:n.className,tag:n.tagName,text:n.textContent?.slice(0,100)}))))
 const me=page.locator('[data-me]').first(); await me.scrollIntoViewIfNeeded();
 await page.evaluate(()=>{window.__speechFrames=[]; new MutationObserver(()=>{for(const n of document.querySelectorAll('.me-say.on')) window.__speechFrames.push({at:performance.now(),text:n.textContent})}).observe(document.body,{subtree:true,characterData:true,childList:true})})
 await me.click(); await page.waitForTimeout(4000);
 await writeFile('docs/speech-qa/reference-frames.json',JSON.stringify(await page.evaluate(()=>({frames:window.__speechFrames,bubbles:[...document.querySelectorAll('.me-say')].map(n=>({style:getComputedStyle(n).cssText,text:n.textContent}))})),null,2))
 await page.screenshot({path:'docs/speech-qa/reference.png'})
 const observations=[]
 for (const route of ['/about','/']) {
  await page.goto('https://krishnagupta.web.app'+route,{waitUntil:'networkidle'})
  if(route==='/') await page.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await page.waitForTimeout(1000)
  const character=route==='/'?page.locator('[data-me]').last():page.locator('[data-me]').first()
  await character.scrollIntoViewIfNeeded();await character.click();await page.waitForTimeout(170)
  observations.push(await page.evaluate(()=>[...document.querySelectorAll('.me-say.on')].map(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return {text:n.textContent,width:r.width,font:s.font,padding:s.padding,radius:s.borderRadius,border:s.border,transform:s.transform,shadow:s.boxShadow,transition:s.transition}})))
 }
 await writeFile('docs/speech-qa/reference-bubbles.json',JSON.stringify(observations,null,2))
} finally { await browser.close() }

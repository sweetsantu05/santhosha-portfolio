import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'

const out='docs/phase8/entrance/matched-reference'
const targets=[{side:'reference',url:'https://krishnagupta.web.app/'},{side:'local',url:'http://localhost:5173/'}]
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'})
const report={capturedAt:new Date().toISOString(),viewport:{width:1440,height:900},protocol:'Light theme, fresh context per site. Timing pass samples only the entrance portrait, destination avatar, and app root at >=32ms from the earliest document-init frame for 4.2s, without screenshots or whole-DOM scans. Stills use a separate page.',sites:{}}
await mkdir(out,{recursive:true})
try {
 for(const {side,url} of targets){
  const context=await browser.newContext({viewport:report.viewport,deviceScaleFactor:1,colorScheme:'light'})
  const page=await context.newPage();let dclMs=null
  page.on('domcontentloaded',()=>{dclMs=page.__navStart?Date.now()-page.__navStart:null})
  await page.addInitScript(side=>{
   const audit={frames:[]};window.__entranceSequence=audit
   const started=performance.now()
   const selectors=side==='reference'?['.intro-face','.avatar.reveal','.profile']:['.entrance-portrait','.app-content','[data-profile-avatar]']
   const take=t=>{
    if(t-started>=4200)return
    if(audit.frames.length===0||t-audit.frames.at(-1).t>=32){
     const candidates=selectors.map(selector=>document.querySelector(selector)).filter(Boolean)
     const box=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),opacity:s.opacity,visibility:s.visibility,transform:s.transform,display:s.display}}
     audit.frames.push({t:+(t-started).toFixed(1),state:document.documentElement.dataset.entrance||null,candidates:candidates.map(box)})
    }
    requestAnimationFrame(take)
   }
   requestAnimationFrame(take)
  },side)
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  page.__navStart=Date.now()
  const response=await page.goto(url,{waitUntil:'commit',timeout:30000})
  await page.waitForTimeout(4350)
  const frames=await page.evaluate(()=>window.__entranceSequence?.frames||[])
  const dom=await page.evaluate(()=>({title:document.title,href:location.href,theme:document.documentElement.dataset.theme||null,entrance:document.documentElement.dataset.entrance||null,fontStatus:document.fonts?.status||null,domContentLoaded:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd??null,images:[...document.images].map(i=>({src:i.currentSrc,complete:i.complete,naturalWidth:i.naturalWidth})).slice(0,12)}))
  await context.close()

  const stillContext=await browser.newContext({viewport:report.viewport,deviceScaleFactor:1,colorScheme:'light'})
  const stillPage=await stillContext.newPage();const stillStart=Date.now()
  await stillPage.goto(url,{waitUntil:'commit',timeout:30000})
  const samples=[]
  for(const delay of [500,1000,1500,2000,2500,3000,3500,4000]){
   const remaining=delay-(Date.now()-stillStart);if(remaining>0)await stillPage.waitForTimeout(remaining)
   const path=`${out}/${side}-${String(delay).padStart(4,'0')}ms.png`;await stillPage.screenshot({path})
   samples.push({requestedMsSinceNavigation:delay,capturedMsSinceNavigation:Date.now()-stillStart,path})
  }
  await stillContext.close()
  report.sites[side]={url,status:response?.status()??null,domContentLoadedMs:dclMs,dom,errors,samples,frames}
  console.log(`${side}: status=${response?.status()} dcl=${dclMs}ms frames=${frames.length} errors=${errors.length}`)
 }
} finally {await browser.close()}
await writeFile(`${out}/sequence-results.json`,JSON.stringify(report,null,2))
console.log(`Saved ${out}/sequence-results.json`)

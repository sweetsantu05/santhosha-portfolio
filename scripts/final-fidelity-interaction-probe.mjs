import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
const out='docs/final-fidelity-qa/reference'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'})
try{
 const context=await browser.newContext({viewport:{width:1440,height:900}})
 const page=await context.newPage(); const resources=[]
 page.on('response',r=>{if(r.url().startsWith('https://krishnagupta.web.app/'))resources.push({url:r.url(),type:r.headers()['content-type']||'',status:r.status(),bytes:+(r.headers()['content-length']||0)})})
 await page.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'}); await page.waitForTimeout(500)
 const info=await page.evaluate(()=>({piles:window.PILE_ITEMS||null,body:{title:document.title,scrollHeight:document.documentElement.scrollHeight,frame:(()=>{const e=document.querySelector('main')||document.querySelector('.site')||document.body;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,selector:e.className}})()},painting:{text:document.querySelector('[data-painting]')?.innerText,attrs:[...document.querySelector('[data-painting]')?.attributes||[]].map(a=>[a.name,a.value]),html:document.querySelector('[data-painting]')?.outerHTML.slice(0,1800)},pileMarkup:document.querySelector('[data-pile]')?.outerHTML.slice(0,3000)}))
 const painting=[]
 const canvas=page.locator('[data-painting] canvas')
 for(let i=0;i<8;i++){
  painting.push(await page.locator('[data-painting]').evaluate(e=>({caption:e.querySelector('[data-painting-caption]')?.textContent,count:e.querySelector('[data-painting-count]')?.textContent,hash:e.querySelector('canvas')?.toDataURL().slice(0,90)})))
  await canvas.click({position:{x:60,y:45},force:true}); await page.waitForTimeout(1600)
 }
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight)); await page.waitForTimeout(1300)
 const footer=await page.evaluate(()=>({text:document.body.innerText.slice(-1800),pile:document.querySelector('[data-pile]')?.outerHTML.slice(0,12000),items:[...document.querySelectorAll('[data-pile-item]')].map(e=>({id:e.dataset.pileItem,html:e.outerHTML.slice(0,500),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})),me:[...document.querySelectorAll('[data-me]')].map(e=>({html:e.outerHTML.slice(0,3000),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()})),sections:[...document.querySelectorAll('section')].map(e=>({cls:e.className,text:e.innerText.trim().slice(0,90),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()}))}))
 await page.screenshot({path:`${out}/footer-scene-dark.png`,fullPage:true})
 const files=await page.evaluate(async()=>{
   const result={toys:[],paintings:[],portrait:[]}
   for(const item of window.PILE_ITEMS||[]) { const svg=typeof item.svg==='string'?item.svg:''; result.toys.push({id:item.id,material:item.mat,width:item.w,height:item.h,shape:item.shape,chamfer:item.chamfer,bodyW:item.bodyW,bodyH:item.bodyH,feetY:item.feetY,svg}) }
   for(const id of ['02','03','06','24']) { const url=`/art/t/${id}.jpg`; const response=await fetch(url); result.paintings.push({id,url,ok:response.ok,contentType:response.headers.get('content-type'),data:[...new Uint8Array(await response.arrayBuffer())]}) }
   for(const path of ['me/me.webp','me/brow-l.webp','me/brow-r.webp','me/me-dark.svg','me/brow-l-dark.svg','me/brow-r-dark.svg']) { const response=await fetch('/'+path);result.portrait.push({path,ok:response.ok,type:response.headers.get('content-type'),text:path.endsWith('.svg')?await response.text():null,data:path.endsWith('.svg')?null:[...new Uint8Array(await response.arrayBuffer())]}) }
   return result
 })
 await mkdir('public/artwork/toys',{recursive:true})
 for(const item of files.toys){if(item.svg){await writeFile(`public/artwork/toys/${item.id}.svg`,item.svg);delete item.svg}}
 for(const image of files.paintings){if(image.ok){await writeFile(`public/artwork/painting-${image.id}.jpg`,Buffer.from(image.data));delete image.data}}
 for(const image of files.portrait){if(image.ok){const file=`public/avatar/${image.path.split('/').at(-1)}`;if(image.text!==null)await writeFile(file,image.text);else await writeFile(file,Buffer.from(image.data));delete image.data}}
 const assetInfo={resources,toys:files.toys,paintings:files.paintings,portrait:files.portrait.map(({path,ok,type,text})=>({path,ok,type,bytes:text?.length||null})),savedAt:new Date().toISOString()}
 await writeFile(`${out}/interaction-observations.json`,JSON.stringify({info,painting,footer,assetInfo},null,2))
 await writeFile('docs/final-fidelity-qa/reference/resource-inventory.json',JSON.stringify({resources,painting,footer:{text:footer.text,sections:footer.sections,items:footer.items,me:footer.me},toys:files.toys.map(({id,material,width,height,shape,chamfer,bodyW,bodyH,feetY})=>({id,material,width,height,shape,chamfer,bodyW,bodyH,feetY})),paintings:files.paintings.map(({id,url,ok,contentType})=>({id,url,ok,contentType})),portrait:assetInfo.portrait},null,2))
 console.log(JSON.stringify({painting,frame:info.body,toys:files.toys.map(({id,material,width,height,shape})=>({id,material,width,height,shape})),paintings:assetInfo.paintings,portrait:assetInfo.portrait,footerSections:footer.sections,footerItems:footer.items,footerMe:footer.me},null,2))
 await context.close()
}finally{await browser.close()}

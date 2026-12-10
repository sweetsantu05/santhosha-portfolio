import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const out='docs/phase7-1e-qa/reference'; mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH ?? "C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe"});
const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:out,size:{width:1440,height:900}},deviceScaleFactor:1});
const page=await context.newPage(); const results=[]; const errors=[];
page.on('pageerror',e=>errors.push(String(e)));
for(const path of ['/','/about','/work','/case-studies','/human','/postcards','/postcard']){
 try {
  const response=await page.goto('https://krishnagupta.web.app'+path,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForTimeout(1600);
  const routeInfo=await page.evaluate(()=>({
   headings:[...document.querySelectorAll('h1,h2')].map(x=>x.textContent?.trim()).filter(Boolean),
   controls:[...document.querySelectorAll('button')].map(x=>x.className.baseVal??x.className).filter(Boolean).slice(0,24),
   instagramLinks:[...document.querySelectorAll('a[href*="instagram.com"]')].map(x=>({label:x.textContent?.trim(),href:new URL(x.href).origin})),
   testimonialButtons:[...document.querySelectorAll('button')].filter(x=>/testimonial|review|recommend/i.test(`${x.getAttribute('aria-label')} ${x.className} ${x.title}`)).length,
   audioSources:[...document.querySelectorAll('audio')].map(x=>({src:x.currentSrc||x.getAttribute('src'),readyState:x.readyState,duration:Number.isFinite(x.duration)?x.duration:null})),
  }));
  results.push({path,status:response?.status(),title:await page.title(),h1:await page.locator('h1').first().textContent().catch(()=>''),routeInfo});
  await page.screenshot({path:`${out}/${path==='/'?'home':path.slice(1)}.png`,fullPage:false});
  const theme=page.locator('button.theme-control').first();
  if(await theme.count()){await theme.click().catch(()=>{}); await page.waitForTimeout(210); await page.screenshot({path:`${out}/${path==='/'?'home':path.slice(1)}-theme-mid.png`}); await page.waitForTimeout(800); await theme.click().catch(()=>{}); await page.waitForTimeout(500);}
  if(path==='/about' || path==='/'){
    const t=page.locator('text=what people say').first(); if(await t.count()) await t.scrollIntoViewIfNeeded().catch(()=>{});
    await page.waitForTimeout(900);
    const section=page.locator('section').filter({has:page.getByText('what people say',{exact:true})}).first();
    if(await section.count()) results.at(-1).testimonialState=await section.evaluate(el=>({counter:[...el.querySelectorAll('*')].map(x=>x.textContent?.trim()).find(x=>/^\d+\s*\/\s*\d+$/.test(x||''))||null,paginationButtons:el.querySelectorAll('button').length}));
  }
 }
 catch(e){results.push({path,error:String(e).slice(0,400)});}
}
await context.close(); await browser.close(); writeFileSync(`${out}/route-audit.json`,JSON.stringify({results,errors},null,2)); console.log(JSON.stringify({results,errors},null,2));


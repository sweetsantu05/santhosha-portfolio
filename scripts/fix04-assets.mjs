import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const page=await browser.newPage()
try{
 for(const path of ['/','/human']){
  await page.goto('https://krishnagupta.web.app'+path,{waitUntil:'networkidle'})
  await writeFile('docs/fix04/reference-'+(path==='/'?'home':'human')+'.html.txt',await page.content())
 }
 const info=await page.evaluate(()=>({styles:[...document.querySelectorAll('link[rel=stylesheet]')].map(n=>n.href),wave:[...document.querySelectorAll('.player-wave i')].map(n=>Number(n.style.getPropertyValue('--h')))}))
 for(const url of info.styles.filter(url=>url.startsWith('https://krishnagupta.web.app/'))){const r=await page.request.get(url);await writeFile('docs/fix04/reference-style-'+url.split('/').pop()+'.txt',await r.text())}
 const response=await page.request.get('https://krishnagupta.web.app/music.mp3');const buf=await response.body();await writeFile((process.env.TEMP??'C:/Windows/Temp')+'/reference-reading-music.mp3',buf)
 const motion=await page.request.get('https://krishnagupta.web.app/motion.js');await writeFile('docs/fix04/reference-motion.js.txt',await motion.text())
 console.log(JSON.stringify({info,bytes:buf.length,headers:response.headers(),tags:buf.toString('latin1').match(/(?:TIT2|TPE1|TALB|COMM|TCOP|TXXX).{0,180}/g)},null,2))
}finally{await browser.close()}

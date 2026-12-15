import {chromium} from 'playwright'
import fs from 'node:fs'
fs.mkdirSync('docs/fix07',{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const p=await browser.newPage({viewport:{width:1440,height:1000}}),scripts=[]
p.on('response',async r=>{if(/\.js(?:\?|$)/.test(r.url())&&r.url().startsWith('https://krishnagupta.web.app/')){const s=await r.text().catch(()=> '');if(/tldr|data-peek|screens/.test(s)){fs.writeFileSync('docs/fix07/'+r.url().split('/').pop()+'.txt',s);scripts.push(r.url())}}})
try{
 await p.goto('https://krishnagupta.web.app/',{waitUntil:'networkidle'});await p.waitForTimeout(3000)
 fs.writeFileSync('docs/fix07/reference-home.html.txt',await p.content())
 await p.evaluate(()=>{window.__sounds=[];if(window.sound){const play=window.sound.play;window.sound.play=function(...args){window.__sounds.push(args);return play.apply(this,args)}}})
 await p.locator('.tldr-btn').first().click();await p.waitForTimeout(6500)
 const chat=await p.locator('.tldr').first().evaluate(n=>({html:n.outerHTML,rect:n.getBoundingClientRect().toJSON(),messages:n.querySelectorAll('.row').length,scrollHeight:n.querySelector('.tldr-msgs').scrollHeight,clientHeight:n.querySelector('.tldr-msgs').clientHeight}))
 await p.screenshot({path:'docs/fix07/reference-chat.png'})
 await p.locator('.tldr-btn').first().click();await p.waitForTimeout(600);await p.locator('.tldr-btn').first().click();await p.waitForTimeout(200)
 const reopened=await p.locator('.tldr').first().evaluate(n=>n.querySelectorAll('.row').length)
 const card=p.locator('.case').first();await card.hover();await p.waitForTimeout(700)
 const floats=await p.evaluate(()=>[...document.querySelectorAll('[class]')].filter(n=>/peek|preview|float/i.test(n.className)&&getComputedStyle(n).display!=='none').map(n=>({cls:n.className,html:n.outerHTML.slice(0,4500),rect:n.getBoundingClientRect().toJSON(),position:getComputedStyle(n).position,transform:getComputedStyle(n).transform})))
 await p.screenshot({path:'docs/fix07/reference-preview.png'})
 const styles=await p.evaluate(()=>[...document.querySelectorAll('.tldr-chat,.tldr-head,.tldr-msgs,.tldr .bubble,.screens,.screens img,.case')].slice(0,20).map(n=>{const s=getComputedStyle(n);return {cls:n.className,rect:n.getBoundingClientRect().toJSON(),font:s.font,padding:s.padding,border:s.border,radius:s.borderRadius,gap:s.gap,scrollSnap:s.scrollSnapType,src:n.getAttribute('src')}}))
 fs.writeFileSync('docs/fix07/reference.json',JSON.stringify({scripts,chat,reopened,floats,styles,sounds:await p.evaluate(()=>window.__sounds)},null,2))
 console.log({scripts,messages:chat.messages,reopened,floats:floats.map(n=>({cls:n.cls,rect:n.rect}))})
}finally{await browser.close()}

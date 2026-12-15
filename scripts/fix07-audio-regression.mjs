import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const c=await b.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage(),result={}
await c.addInitScript(()=>{
 localStorage.setItem('santhosha-sound-muted','false');window.__starts=[];window.__contexts=0
 const AC=window.AudioContext
 window.AudioContext=new Proxy(AC,{construct(Target,args){window.__contexts++;return Reflect.construct(Target,args)}})
 const create=AC.prototype.createOscillator
 AC.prototype.createOscillator=function(){const o=create.call(this),start=o.start.bind(o);o.start=(...a)=>{window.__starts.push({at:performance.now(),type:o.type});return start(...a)};return o}
})
try{
 await p.goto('http://127.0.0.1:5173/work');const chat=p.locator('.experience-tldr-button');await chat.click();await p.waitForTimeout(1700)
 result.chatOscillators=await p.evaluate(()=>window.__starts.length);assert(result.chatOscillators>5)
 await chat.click();await p.waitForTimeout(350);const closed=await p.evaluate(()=>window.__starts.length);await p.waitForTimeout(550);assert.equal(await p.evaluate(()=>window.__starts.length),closed,'closed chat has no late typing audio')
 await p.locator('.sound-toggle').click();await chat.click();await p.waitForTimeout(1600)
 assert.equal(await p.evaluate(()=>window.__starts.length),closed,'global mute blocks chat oscillators')
 await chat.click();await p.locator('.project-shot').first().click();await p.waitForTimeout(750);await p.keyboard.press('Escape');await p.waitForSelector('.project-lightbox',{state:'detached'})
 await p.locator('.project-case-card').first().hover();await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>window.__starts.length),closed,'global mute blocks viewer and preview audio')
 await p.mouse.move(5,100);await p.waitForTimeout(150);await p.locator('.sound-toggle').click();await p.locator('.project-case-card').first().hover();await p.waitForTimeout(1100)
 assert(await p.evaluate(()=>window.__starts.length)>closed);await p.mouse.move(5,100);await p.waitForTimeout(400);const exited=await p.evaluate(()=>window.__starts.length);await p.waitForTimeout(700);assert.equal(await p.evaluate(()=>window.__starts.length),exited,'preview exit cancels sounds')
 result.contexts=await p.evaluate(()=>window.__contexts);assert.equal(result.contexts,1);result.mute=true;result.cancellation=true
 await p.goto('http://127.0.0.1:5173/');await p.waitForTimeout(3500);await p.locator('[data-profile-avatar]').click();await p.waitForTimeout(600)
 const avatar=await p.locator('[data-profile-avatar]').evaluate(n=>({filter:getComputedStyle(n).filter,opacity:getComputedStyle(n).opacity}));assert.equal(avatar.filter,'none');assert.equal(avatar.opacity,'1');result.avatar=avatar
 await p.getByRole('link',{name:'about',exact:true}).first().click();await p.waitForTimeout(900);await p.goBack();await p.waitForTimeout(1200)
 assert.equal(await p.locator('[data-profile-avatar]').evaluate(n=>getComputedStyle(n).filter),'none');result.avatarRouteReturn=true
 await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(1200);await p.locator('.pile-character').scrollIntoViewIfNeeded();await p.waitForTimeout(700)
 const reactions=[];for(let i=0;i<3;i++){await p.locator('.pile-character').click();await p.waitForTimeout(2100);reactions.push(await p.locator('.pile-character').getAttribute('data-reaction-id'))}
 assert(new Set(reactions).size>1,'footer keeps varied reactions');result.footerReactions=reactions
 fs.writeFileSync('docs/fix07/audio-regression.json',JSON.stringify(result,null,2));console.log(result)
}finally{await b.close()}

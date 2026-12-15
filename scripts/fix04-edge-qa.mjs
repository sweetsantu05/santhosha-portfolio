import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const page=await browser.newPage({viewport:{width:1440,height:900}}),results={}
try{
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(300)
 await page.setViewportSize({width:1000,height:700});await page.waitForTimeout(2200)
 assert.equal(await page.locator('.entrance-overlay').count(),0);assert.equal(await page.locator('[data-profile-avatar]').evaluate(n=>getComputedStyle(n).opacity),'1');results.resizeDuringEntrance=true
 await page.evaluate(()=>scrollTo(0,700));await page.waitForTimeout(200);await page.locator('.nav-link').filter({hasText:'about'}).click();await page.waitForTimeout(400);await page.goBack();await page.waitForTimeout(400);assert(Math.abs(await page.evaluate(()=>scrollY)-700)<4);results.back=true
 await page.goForward();await page.waitForTimeout(400);assert(page.url().endsWith('/about'));results.forward=true
 await page.goto('http://127.0.0.1:4173/human',{waitUntil:'networkidle'});await page.locator('.human-player-button').scrollIntoViewIfNeeded();await page.locator('.human-player-button').click();await page.waitForTimeout(1300)
 results.production=await page.locator('audio').first().evaluate(a=>({src:a.currentSrc,duration:a.duration,time:a.currentTime,paused:a.paused}));assert(results.production.duration>100);assert(results.production.time>.5);assert.equal(results.production.paused,false)
 await writeFile('docs/fix04/edge-results.json',JSON.stringify(results,null,2));console.log(results)
}finally{await browser.close()}

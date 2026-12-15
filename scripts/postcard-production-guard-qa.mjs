import {chromium} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {loadEnv} from 'vite'
const privateToken=loadEnv('development',process.cwd(),'VITE_').VITE_FIREBASE_APPCHECK_DEBUG_TOKEN
assert(privateToken,'Local development token exists')
function files(directory){return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(path.join(directory,entry.name)):[path.join(directory,entry.name)])}
assert(files('dist').filter(f=>/\.(js|html|css|map)$/.test(f)).every(f=>!fs.readFileSync(f,'utf8').includes(privateToken)),'Production assets must never contain the local debug token')
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
 const page=await browser.newPage();await page.goto('http://localhost:5173/postcard');await page.waitForSelector('.postcard-form')
 const instances=await page.evaluate(async()=>{const a=await import('/src/lib/firebase.ts'),b=await import('/src/lib/firebase.ts?duplicate-instance-check');return{sameFirestore:a.firestore===b.firestore,sameAppCheck:a.firebaseAppCheck===b.firebaseAppCheck,debugEnabled:typeof self.FIREBASE_APPCHECK_DEBUG_TOKEN==='string'}})
 assert(instances.sameFirestore&&instances.sameAppCheck&&instances.debugEnabled)
 const production=await browser.newPage();await production.goto('http://127.0.0.1:5176/postcard');await production.waitForSelector('.postcard-form')
 assert.equal(await production.evaluate(()=>typeof self.FIREBASE_APPCHECK_DEBUG_TOKEN),'undefined')
 const result={productionDebugDisabled:true,productionAssetsContainNoDebugToken:true,developmentInstancesReused:instances.sameFirestore&&instances.sameAppCheck}
 fs.writeFileSync('docs/fix08/live/production-guard.json',JSON.stringify(result,null,2));console.log(result)
}finally{await browser.close()}

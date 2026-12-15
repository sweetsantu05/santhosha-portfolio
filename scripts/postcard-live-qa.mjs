import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {findTestPostcards,readTestPostcard,moderateTestPostcard,removeTestPostcard,ownerRequest} from './postcard-live-admin.mjs'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const report={project:'santhosha-portfolio-postcards',verification:'Actual live Firestore; localhost development App Check debug provider',checks:{},errors:[]},ids=[]
const message='Portfolio live integration test '+new Date().toISOString()
try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),page=await context.newPage()
 await context.addInitScript(()=>localStorage.setItem('santhosha-sound-muted','true'))
 page.on('pageerror',e=>report.errors.push(e.message.replace(/[\da-f]{8}-[\da-f-]{27,}/gi,'[redacted]')))
 await page.goto('http://localhost:5173/postcard',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.postcard-form')
 report.checks.debugEnabled=await page.evaluate(()=>typeof self.FIREBASE_APPCHECK_DEBUG_TOKEN==='string')
 const attestation=await page.evaluate(async()=>{
  const source=await(await fetch('/src/lib/firebase.ts')).text(),path=source.match(/from\s*["']([^"']*firebase_app-check[^"']*)["']/)?.[1]
  if(!path)throw Error('App Check module path not found')
  const {firebaseAppCheck}=await import('/src/lib/firebase.ts'),{getToken}=await import(path)
  try{const result=await getToken(firebaseAppCheck,true);return{valid:Boolean(result.token),tokenNeverReturned:true}}catch(e){return{valid:false,code:e.code}}
 })
 report.checks.appCheck=attestation
 assert(attestation.valid,'A registered debug App Check token must exchange successfully before live testing')
 await page.locator('#postcard-message').fill(message);await page.locator('#postcard-signature').fill('Integration test')
 await page.locator('.stamp-choice').first().click();await page.locator('.post-it-button').click()
 await page.locator('.postcard-success.is-visible').waitFor({timeout:18000})
 const docs=await findTestPostcards(message);assert.equal(docs.length,1);const id=docs[0].name.split('/').pop();ids.push(id)
 const pending=await readTestPostcard(id);assert.equal(pending.fields.moderationStatus.stringValue,'pending');assert(pending.fields.createdAt.timestampValue)
 assert.equal(await page.locator('.mailbox-card').filter({hasText:message}).count(),0)
 report.checks.acknowledgedWrite=true;report.checks.serverTimestamp=true;report.checks.pendingPrivate=true
 await moderateTestPostcard(id,'approved');await page.locator('.mailbox-card').filter({hasText:message}).waitFor({timeout:18000});report.checks.ownerApproval=true;report.checks.liveMailbox=true
 await page.reload();await page.locator('.mailbox-card').filter({hasText:message}).waitFor({timeout:18000});report.checks.refreshPersistence=true
 const other=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),mobile=await other.newPage();await mobile.goto('http://localhost:5173/postcard');await mobile.locator('.mailbox-card').filter({hasText:message}).waitFor({timeout:18000});report.checks.newBrowserRetrieval=true;await mobile.screenshot({path:'docs/fix08/live/mobile-mailbox.png'});await other.close()
 await page.screenshot({path:'docs/fix08/live/desktop-mailbox.png'})
 await moderateTestPostcard(id,'rejected');await page.locator('.mailbox-card').filter({hasText:message}).waitFor({state:'detached'});report.checks.rejectedPrivate=true
 const database=await ownerRequest('GET','projects/santhosha-portfolio-postcards/databases/(default)');report.database={location:database.locationId,type:database.type}
 const indexes=await ownerRequest('GET','projects/santhosha-portfolio-postcards/databases/(default)/collectionGroups/postcards/indexes');report.indexes=(indexes.indexes??[]).map(i=>({state:i.state,fields:i.fields.map(f=>f.fieldPath)}))
 console.log(JSON.stringify(report,null,2))
}finally{
 await browser.close()
 for(const id of ids)await removeTestPostcard(id)
 report.testRecordsCleaned=ids.length;fs.writeFileSync('docs/fix08/live/results.json',JSON.stringify(report,null,2))
}

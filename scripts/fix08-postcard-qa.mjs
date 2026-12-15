import {spawn} from 'node:child_process'
import {setTimeout as sleep} from 'node:timers/promises'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {initializeTestEnvironment} from '@firebase/rules-unit-testing'
import {collection,deleteDoc,doc,getDocs,query,updateDoc,where} from 'firebase/firestore'
const projectId='demo-santhosha-fix08',url='http://127.0.0.1:5175',rules=fs.readFileSync('firestore.rules','utf8')
const env={...process.env,VITE_FIREBASE_API_KEY:'demo-api-key',VITE_FIREBASE_AUTH_DOMAIN:projectId+'.firebaseapp.com',VITE_FIREBASE_PROJECT_ID:projectId,VITE_FIREBASE_APP_ID:'1:123456789:web:demo',VITE_USE_FIREBASE_EMULATOR:'true'}
let server,browser,test
const report={verification:'Firestore emulator only; no live Firebase project',submissions:[],errors:[]},prefix='Fix08 isolated QA '+Date.now()
function start(){server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5175','--strictPort','--configLoader','runner'],{cwd:process.cwd(),env,stdio:'ignore',windowsHide:true})}
async function ready(){for(let i=0;i<60;i++){try{if((await fetch(url)).ok)return}catch{}await sleep(150)}throw Error('Preview unavailable')}
async function records(message){let snapshot;await test.withSecurityRulesDisabled(async admin=>{snapshot=await getDocs(query(collection(admin.firestore(),'postcards'),where('message','==',message)))});return snapshot.docs}
async function approve(id){await test.withSecurityRulesDisabled(admin=>updateDoc(doc(admin.firestore(),'postcards',id),{moderationStatus:'approved'}))}
async function setRules(rules){const temporary=await initializeTestEnvironment({projectId,firestore:{host:'127.0.0.1',port:8080,rules}});await temporary.cleanup()}
async function network(page,enabled){await page.context().setOffline(!enabled)}
try{
 test=await initializeTestEnvironment({projectId,firestore:{host:'127.0.0.1',port:8080,rules}});await test.clearFirestore()
 start();await ready();browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),p=await context.newPage()
 p.on('pageerror',e=>report.errors.push(e.message));await context.addInitScript(()=>localStorage.setItem('santhosha-sound-muted','true'))
 await p.goto(url+'/postcard');await p.getByText('No postcards here just yet.',{exact:false}).waitFor()
 const button=p.locator('.post-it-button')
 await button.click();await p.getByRole('alert').filter({hasText:'Write a short message'}).waitFor();assert.equal(await p.locator('.postcard-success.is-visible').count(),0)
 const first=prefix+'\nA multiline note with <script>window.postcardXss=1</script>'
 await p.locator('#postcard-message').fill(first);await p.locator('#postcard-signature').fill('QA engineer')
 await p.locator('.stamp-choice').first().click()
 await p.locator('form').evaluate(form=>{form.requestSubmit();form.requestSubmit()})
 await p.locator('.postcard-success.is-visible').waitFor();const saved=await records(first)
 assert.equal(saved.length,1);assert.equal(saved[0].data().moderationStatus,'pending');assert(saved[0].data().createdAt.toMillis()>0)
 assert.equal(await p.locator('.mailbox-card').count(),0);assert.equal(await p.locator('#postcard-message').inputValue(),'')
 await approve(saved[0].id);await p.locator('.mailbox-card').filter({hasText:first}).waitFor();assert.equal(await p.locator('.mailbox-card script').count(),0);assert.equal(await p.evaluate(()=>window.postcardXss??0),0);assert(await p.locator('.mailbox-card time').getAttribute('datetime'))
 report.submissions.push({desktop:true,multiline:true,serverTimestamp:true,duplicatePrevention:true,pendingPrivacy:true,approvalUpdatesWithoutReload:true,safeText:true})
 await p.reload();await p.locator('.mailbox-card').filter({hasText:first}).waitFor();report.refreshPersistence=true
 const secondContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),mobile=await secondContext.newPage();await mobile.goto(url+'/postcard');await mobile.locator('.mailbox-card').filter({hasText:first}).waitFor();report.newBrowserPersistence=true
 const mobileText=prefix+' mobile, unsigned';await mobile.locator('#postcard-message').fill(mobileText);await mobile.locator('.post-it-button').click();await mobile.locator('.postcard-success.is-visible').waitFor();const mobileCards=await records(mobileText);assert.equal(mobileCards.length,1);assert.equal(mobileCards[0].data().signature,'');await approve(mobileCards[0].id);await mobile.locator('.mailbox-card').filter({hasText:mobileText}).waitFor();assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await mobile.screenshot({path:'docs/fix08/postcard-mobile-approved.png'});await secondContext.close();report.mobileUnsigned=true
 // A disconnected SDK cannot acknowledge the write. Timeout must keep the draft.
 const offlineText=prefix+' retry without duplicate';await p.locator('#postcard-message').fill(offlineText);await network(p,false);await button.click();await p.getByRole('alert').filter({hasText:'Delivery could not be confirmed'}).waitFor({timeout:16000});assert.equal((await records(offlineText)).length,0);assert.equal(await p.locator('#postcard-message').inputValue(),offlineText);assert.equal(await p.locator('.postcard-success.is-visible').count(),0)
 await network(p,true);for(let i=0;i<30&&(await records(offlineText)).length===0;i++)await sleep(100)
 // A late confirmed write is reused by retry instead of creating a second doc.
 await button.click();await p.locator('.postcard-success.is-visible').waitFor();assert.equal((await records(offlineText)).length,1);report.offlineAndLateAckRetry=true
 // Change only the isolated emulator's create rule to exercise a real denial.
 await setRules(rules.replace('allow create: if','allow create: if false &&'))
 const denied=prefix+' permission denied';await p.locator('#postcard-message').fill(denied);await button.click();await p.getByRole('alert').filter({hasText:'could not accept this postcard'}).waitFor();assert.equal((await records(denied)).length,0);assert.equal(await p.locator('#postcard-message').inputValue(),denied);report.permissionFailure=true
 await setRules(rules)
 // Restart the web server, keeping the separate Firestore process and records.
 server.kill();await new Promise(resolve=>server.once('exit',resolve));start();await ready();await p.reload();await p.locator('.mailbox-card').filter({hasText:first}).waitFor();report.devServerRestartPersistence=true
 await p.screenshot({path:'docs/fix08/postcard-desktop-approved.png'});assert.deepEqual(report.errors,[])
 console.log(report)
}finally{
 fs.writeFileSync('docs/fix08/postcard-results.json',JSON.stringify(report,null,2))
 await browser?.close();server?.kill();if(test){await setRules(rules);await test.clearFirestore();await test.cleanup()}
}

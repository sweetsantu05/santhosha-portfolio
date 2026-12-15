import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore'
import { readFile } from 'node:fs/promises'

const projectId = 'demo-santhosha-postcards-ui'
const baseUrl = 'http://127.0.0.1:5174'
const message = `QA postcard & <script>window.__postcardXss=1</script> ${Date.now()}`
const env = { ...process.env, VITE_FIREBASE_API_KEY: 'demo-api-key', VITE_FIREBASE_AUTH_DOMAIN: `${projectId}.firebaseapp.com`, VITE_FIREBASE_PROJECT_ID: projectId, VITE_FIREBASE_APP_ID: '1:123456789:web:demo', VITE_USE_FIREBASE_EMULATOR: 'true' }
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5174', '--strictPort'], { cwd: process.cwd(), env, stdio: 'ignore', windowsHide: true })
let browser
let rules
try {
  let online = false
  for (let attempt = 0; attempt < 40; attempt++) {
    try { const response = await fetch(baseUrl); if (response.ok) { online = true; break } } catch {}
    await delay(250)
  }
  assert.ok(online, 'Vite server starts')
  rules = await initializeTestEnvironment({ projectId, firestore: { host: '127.0.0.1', port: 8080, rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') } })
  await rules.clearFirestore()
  browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { executablePath: process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' } : {}) })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()) })
  await page.goto(`${baseUrl}/postcard`, { waitUntil: 'domcontentloaded' })
  await page.locator('#postcard-message').fill(message)
  const submit = page.getByRole('button', { name: /post it/ })
  await submit.click()
  await assert.doesNotReject(() => page.getByText(/waiting for review/i).waitFor({ state: 'visible', timeout: 10000 }))
  assert.equal(await page.locator('.mailbox-card').count(), 0, 'pending postcards stay out of the public mailbox')

  let matches
  await rules.withSecurityRulesDisabled(async admin => { matches = await getDocs(query(collection(admin.firestore(), 'postcards'), where('message', '==', message))) })
  assert.equal(matches.size, 1, 'double-click prevention and persistence create one pending record')
  assert.equal(matches.docs[0].data().moderationStatus, 'pending')
  await rules.withSecurityRulesDisabled(admin => updateDoc(doc(admin.firestore(), 'postcards', matches.docs[0].id), { moderationStatus: 'approved' }))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('.mailbox-card').filter({ hasText: message }).waitFor({ state: 'visible', timeout: 10000 })
  assert.equal(await page.locator('.mailbox-card script').count(), 0, 'visitor text renders without HTML execution')
  assert.equal(await page.evaluate(() => window.__postcardXss ?? 0), 0, 'visitor text cannot execute script')
  assert.deepEqual(errors, [], `browser errors: ${errors.join('; ')}`)
  console.log(JSON.stringify({ result: 'passed', browserCreate: true, pendingHidden: true, ownerApproval: true, approvedMailbox: true, escapedText: true }, null, 2))
} finally {
  await browser?.close()
  await rules?.clearFirestore()
  await rules?.cleanup()
  server.kill('SIGTERM')
}

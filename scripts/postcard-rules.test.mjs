import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'

const projectId = 'demo-santhosha-postcards'
let environment
let anonymous
const valid = () => ({ message: 'A little hello from Bengaluru.', signature: 'A friend', stampId: 'goldfish', createdAt: serverTimestamp(), moderationStatus: 'pending' })

before(async () => {
  environment = await initializeTestEnvironment({ projectId, firestore: { host: '127.0.0.1', port: 8080, rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') } })
  anonymous = environment.unauthenticatedContext().firestore()
})
after(async () => environment?.cleanup())

test('accepts a bounded anonymous pending postcard and keeps it private', async () => {
  const ref = doc(anonymous, 'postcards', 'pending-1')
  await assertSucceeds(setDoc(ref, valid()))
  await assertFails(getDoc(ref))
})

test('rejects invalid fields, lengths, status and stamps', async () => {
  const cases = [
    { ...valid(), message: '   ' },
    { ...valid(), message: 'x'.repeat(241) },
    { ...valid(), signature: 'x'.repeat(31) },
    { ...valid(), stampId: 'remote-url' },
    { ...valid(), moderationStatus: 'approved' },
    { ...valid(), extra: 'field' },
  ]
  for (const [index, data] of cases.entries()) await assertFails(setDoc(doc(anonymous, `postcards/invalid-${index}`), data))
})

test('only approved postcards can be listed; updates and deletes are denied', async () => {
  await environment.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    await setDoc(doc(db, 'postcards', 'approved-1'), { ...valid(), moderationStatus: 'approved' })
    await setDoc(doc(db, 'postcards', 'pending-2'), valid())
  })
  const mailbox = query(collection(anonymous, 'postcards'), where('moderationStatus', '==', 'approved'), limit(24))
  const snapshot = await assertSucceeds(getDocs(mailbox))
  assert.deepEqual(snapshot.docs.map(item => item.id), ['approved-1'])
  await assertFails(getDocs(query(collection(anonymous, 'postcards'), limit(24))))
  await assertFails(updateDoc(doc(anonymous, 'postcards/approved-1'), { message: 'changed' }))
  await assertFails(deleteDoc(doc(anonymous, 'postcards/approved-1')))
})

import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'

const projectId = 'demo-santhosha-postcards'
let environment
let anonymous
const emulatorPort = Number(process.env.FIRESTORE_PORT ?? 8080)
const valid = () => ({ message: 'A little hello from Bengaluru.', signature: 'A friend', stampId: 'goldfish', createdAt: serverTimestamp(), moderationStatus: 'pending' })

before(async () => {
  environment = await initializeTestEnvironment({ projectId, firestore: { host: '127.0.0.1', port: emulatorPort, rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') } })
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
    { ...valid(), message: '' },
    { ...valid(), message: '   ' },
    { ...valid(), message: '\n\t  \n' },
    { ...valid(), message: 'x'.repeat(241) },
    { ...valid(), signature: 'x'.repeat(31) },
    { ...valid(), stampId: 'remote-url' },
    { ...valid(), moderationStatus: 'approved' },
    { ...valid(), extra: 'field' },
    { ...valid(), message: 42 },
    { ...valid(), signature: null },
    { ...valid(), createdAt: new Date(2000, 0, 1) },
    { ...valid(), moderationStatus: 'rejected' },
  ]
  for (const [index, data] of cases.entries()) await assertFails(setDoc(doc(anonymous, `postcards/invalid-${index}`), data))
})

test('accepts multiline messages, optional signature and exact length boundaries', async () => {
  await assertSucceeds(setDoc(doc(anonymous, 'postcards/multiline'), { ...valid(), message: 'first line\nsecond line', signature: '' }))
  await assertSucceeds(setDoc(doc(anonymous, 'postcards/boundaries'), { ...valid(), message: 'x'.repeat(240), signature: 's'.repeat(30) }))
  await assertSucceeds(setDoc(doc(anonymous, 'postcards/gallery-stamp'), { ...valid(), stampId: '22' }))
  await assertFails(setDoc(doc(anonymous, 'postcards/invalid-gallery-stamp'), { ...valid(), stampId: '55' }))
})

test('only approved postcards can be listed; updates and deletes are denied', async () => {
  await environment.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    await setDoc(doc(db, 'postcards', 'approved-1'), { ...valid(), moderationStatus: 'approved' })
    await setDoc(doc(db, 'postcards', 'pending-2'), valid())
    await setDoc(doc(db, 'postcards', 'rejected-1'), { ...valid(), moderationStatus: 'rejected' })
  })
  const mailbox = query(collection(anonymous, 'postcards'), where('moderationStatus', '==', 'approved'), limit(24))
  const snapshot = await assertSucceeds(getDocs(mailbox))
  assert.deepEqual(snapshot.docs.map(item => item.id), ['approved-1'])
  await assertFails(getDocs(query(collection(anonymous, 'postcards'), limit(24))))
  await assertFails(getDoc(doc(anonymous, 'postcards/rejected-1')))
  await assertFails(getDocs(query(collection(anonymous, 'postcards'), where('moderationStatus', '==', 'approved'))))
  await assertFails(getDocs(query(collection(anonymous, 'postcards'), where('moderationStatus', '==', 'approved'), limit(31))))
  await assertFails(updateDoc(doc(anonymous, 'postcards/pending-1'), { moderationStatus: 'approved' }))
  await assertFails(updateDoc(doc(anonymous, 'postcards/approved-1'), { message: 'changed' }))
  await assertFails(deleteDoc(doc(anonymous, 'postcards/approved-1')))
})

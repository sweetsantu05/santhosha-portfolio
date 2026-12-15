import { collection, doc, getDocsFromServer, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, startAfter, where, type DocumentData, type QueryDocumentSnapshot } from 'firebase/firestore'
import { firestore } from '../../lib/firebase'
import { FIRESTORE_SETUP_MESSAGE } from '../../lib/firebaseConfig'
import { postcardStampIds, type PostcardStampId } from '../../data/postcardStamps'

export type PostcardInput = { message: string; signature: string; stampId: string }
export type PublicPostcard = { id: string; message: string; signature: string; stampId: PostcardStampId; createdAt: Date | null }
// Delivery receipts, not backend storage. Reusing the same promise makes retries
// safe when a write was acknowledged after the UI's connection timeout.
const deliveries = new Map<string, Promise<string>>()

export function validatePostcard(input: PostcardInput) {
  const message = input.message.trim()
  const signature = input.signature.trim()
  if (!message) throw new Error('Write a short message before posting.')
  if (message.length > 240) throw new Error('Keep your message to 240 characters or fewer.')
  if (signature.length > 30) throw new Error('Keep your signature to 30 characters or fewer.')
  if (!postcardStampIds.includes(input.stampId)) throw new Error('Choose one of the available stamps.')
  return { message, signature, stampId: input.stampId as PostcardStampId }
}

export async function submitPostcard(input: PostcardInput) {
  const clean = validatePostcard(input)
  if (!firestore) throw new Error(FIRESTORE_SETUP_MESSAGE)
  const key = JSON.stringify(clean), previous = deliveries.get(key)
  if (previous) return previous
  const ref = doc(collection(firestore, 'postcards'))
  const confirmation = setDoc(ref, { ...clean, createdAt: serverTimestamp(), moderationStatus: 'pending' }).then(() => ref.id).catch(error => { deliveries.delete(key); throw error })
  deliveries.set(key, confirmation)
  return confirmation
}

function publicCard(document: QueryDocumentSnapshot<DocumentData>): PublicPostcard {
  const data = document.data()
  return { id: document.id, message: String(data.message), signature: String(data.signature ?? ''), stampId: data.stampId as PostcardStampId, createdAt: data.createdAt?.toDate?.() ?? null }
}
function mailboxQuery(pageSize = 30) {
  if (!firestore) throw new Error(FIRESTORE_SETUP_MESSAGE)
  return query(collection(firestore, 'postcards'), where('moderationStatus', '==', 'approved'), orderBy('createdAt', 'desc'), limit(pageSize))
}

export async function getApprovedPostcards(): Promise<PublicPostcard[]> {
  const cards: PublicPostcard[] = []
  let cursor: QueryDocumentSnapshot<DocumentData> | undefined
  while (true) {
    const base = mailboxQuery(30)
    const snapshot = await getDocsFromServer(cursor ? query(base, startAfter(cursor)) : base)
    cards.push(...snapshot.docs.map(publicCard))
    if (snapshot.size < 30) return cards
    cursor = snapshot.docs[snapshot.docs.length - 1]
  }
}

export function watchApprovedPostcards(onCards: (cards: PublicPostcard[]) => void, onError: () => void) {
  const timer = setTimeout(onError, 12000)
  let refresh = 0
  const unsubscribe = onSnapshot(mailboxQuery(30), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache) return
    const generation = ++refresh
    void getApprovedPostcards().then(cards => {
      if (generation !== refresh) return
      clearTimeout(timer); onCards(cards)
    }).catch(() => { if (generation === refresh) { clearTimeout(timer); onError() } })
  }, () => { clearTimeout(timer); onError() })
  return () => { clearTimeout(timer); refresh++; unsubscribe() }
}

export function postcardErrorMessage(cause: unknown) {
  const code = (cause as { code?: string })?.code
  if (code === 'permission-denied' || code === 'unauthenticated') return 'The mailbox could not accept this postcard. Your draft is kept; please try again later.'
  if (code === 'unavailable' || code === 'deadline-exceeded') return 'Delivery could not be confirmed. Your draft is kept. Reconnect and retry; the same delivery will not be sent twice.'
  return cause instanceof Error ? cause.message : 'The postcard could not be posted. Your draft is kept; please try again.'
}

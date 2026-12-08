import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp, where } from 'firebase/firestore'
import { firestore } from '../../lib/firebase'
import { FIRESTORE_SETUP_MESSAGE } from '../../lib/firebaseConfig'
import { postcardStampIds, type PostcardStampId } from '../../data/postcardStamps'

export type PostcardInput = { message: string; signature: string; stampId: string }
export type PublicPostcard = { id: string; message: string; signature: string; stampId: PostcardStampId; createdAt: Date | null }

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
  const ref = await addDoc(collection(firestore, 'postcards'), { ...clean, createdAt: serverTimestamp(), moderationStatus: 'pending' })
  return ref.id
}

export async function getApprovedPostcards(): Promise<PublicPostcard[]> {
  if (!firestore) throw new Error(FIRESTORE_SETUP_MESSAGE)
  const cards = query(collection(firestore, 'postcards'), where('moderationStatus', '==', 'approved'), orderBy('createdAt', 'desc'), limit(24))
  const snapshot = await getDocs(cards)
  return snapshot.docs.map(document => {
    const data = document.data()
    return { id: document.id, message: String(data.message), signature: String(data.signature ?? ''), stampId: data.stampId as PostcardStampId, createdAt: data.createdAt?.toDate?.() ?? null }
  })
}

import { allHumanPaintings } from './humanGallery'

const titles: Record<string, string> = {
  '03': 'Moon and vines', '04': 'Krishna painting', '06': 'Goldfish', '08': 'Eye',
  '09': 'Krishna with his flute', '21': 'Kid portrait', '22': 'Underwater painting', '24': 'Peacock feather', '27': 'Butterfly',
}

/** The full set is the 54 original paintings available through the Human gallery shuffle. */
export const postcardStamps = [
  ...allHumanPaintings.map(painting => ({
    id: painting.id,
    label: titles[painting.id] ?? `Painting ${Number(painting.id)}`,
    image: painting.thumbnail,
    rotation: painting.rotation ?? `${((Number(painting.id) % 7) - 3) * 1.1}deg`,
  })),
  // Keep historic Firestore stamp IDs renderable; newer postcards use the original gallery IDs.
  { id: 'goldfish', label: 'Goldfish painting', image: '/artwork/human-gallery/thumbs/06.jpg', rotation: '-5deg' },
  { id: 'peacock', label: 'Peacock feather painting', image: '/artwork/human-gallery/thumbs/24.jpg', rotation: '3deg' },
  { id: 'krishna', label: 'Krishna with his flute painting', image: '/artwork/human-gallery/thumbs/09.jpg', rotation: '-2deg' },
  { id: 'moon-vines', label: 'Moon and vines painting', image: '/artwork/human-gallery/thumbs/03.jpg', rotation: '5deg' },
  { id: 'eye', label: 'Eye painting', image: '/artwork/human-gallery/thumbs/08.jpg', rotation: '-7deg' },
] as const

export type PostcardStampId = (typeof postcardStamps)[number]['id']
export const postcardStampIds: readonly string[] = postcardStamps.map(stamp => stamp.id)

export const homepageStampIds = ['06', '24', '22', '27'] as const
export const initialPostcardStampIds = ['24', '06', '34', '04'] as const

export function getPostcardStamp(id: string) {
  return postcardStamps.find(stamp => stamp.id === id) ?? postcardStamps.find(stamp => stamp.id === 'eye')!
}

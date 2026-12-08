export const postcardStamps = [
  { id: 'goldfish', label: 'Goldfish painting', image: '/artwork/painting-06.jpg' },
  { id: 'peacock', label: 'Peacock feather painting', image: '/artwork/painting-24.jpg' },
  { id: 'krishna', label: 'Krishna with his flute painting', image: '/artwork/painting-02.jpg' },
  { id: 'moon-vines', label: 'Moon and vines painting', image: '/artwork/painting-03.jpg' },
  { id: 'eye', label: 'Eye painting', image: '/artwork/art-08.jpg' },
] as const
export type PostcardStampId = (typeof postcardStamps)[number]['id']
export const postcardStampIds: readonly string[] = postcardStamps.map(stamp => stamp.id)

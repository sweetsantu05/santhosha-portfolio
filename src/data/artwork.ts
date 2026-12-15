export const paintings = [
  { id: 'goldfish', image: '/artwork/painting-06.jpg', title: 'goldfish' },
  { id: 'peacock', image: '/artwork/painting-24.jpg', title: 'peacock feather' },
  { id: 'krishna', image: '/artwork/painting-02.jpg', title: 'krishna, with his flute' },
  { id: 'moon-vines', image: '/artwork/painting-03.jpg', title: 'moon and vines' },
] as const

export type Painting = (typeof paintings)[number]

export const contactStamps = [
  { id: '06', label: 'Goldfish painting', image: '/artwork/human-gallery/thumbs/06.jpg', rotation: '-5deg' },
  { id: '24', label: 'Peacock feather painting', image: '/artwork/human-gallery/thumbs/24.jpg', rotation: '3deg' },
  { id: '22', label: 'Underwater painting', image: '/artwork/human-gallery/thumbs/22.jpg', rotation: '-2deg' },
  { id: '27', label: 'Butterfly painting', image: '/artwork/human-gallery/thumbs/27.jpg', rotation: '5deg' },
] as const

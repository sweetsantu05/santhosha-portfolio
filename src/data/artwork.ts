export const paintings = [
  { id: 'goldfish', image: '/artwork/painting-06.jpg', title: 'goldfish' },
  { id: 'peacock', image: '/artwork/painting-24.jpg', title: 'peacock feather' },
  { id: 'krishna', image: '/artwork/painting-02.jpg', title: 'krishna, with his flute' },
  { id: 'moon-vines', image: '/artwork/painting-03.jpg', title: 'moon and vines' },
] as const

export type Painting = (typeof paintings)[number]

export const contactStamps = [
  { id: 'goldfish', label: 'Goldfish painting', image: paintings[0].image, rotation: '-5deg' },
  { id: 'peacock', label: 'Peacock feather painting', image: paintings[1].image, rotation: '3deg' },
  { id: 'krishna', label: 'Krishna with his flute painting', image: paintings[2].image, rotation: '-2deg' },
  { id: 'moon-vines', label: 'Moon and vines painting', image: paintings[3].image, rotation: '5deg' },
] as const

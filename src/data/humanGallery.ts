const featuredIds = ['08', '21', '09', '06', '24', '03'] as const
const additionalIds = ['07', '12', '05', '42', '17', '53', '36', '46', '23', '38', '14', '52', '48', '41', '01', '11', '15', '28', '47', '13', '16', '22', '32', '31', '19', '43', '40', '49', '51', '35', '10', '18', '54', '44', '50', '02', '34', '27', '30', '20', '04', '45', '37', '25', '29', '26', '39', '33'] as const

// Pixel dimensions are copied from the original Human page's viewer metadata.
const dimensions: Record<string, readonly [number, number]> = {
  '01':[560,560], '02':[554,560], '03':[556,560], '04':[560,560], '05':[555,560], '06':[560,557], '07':[537,560], '08':[560,498], '09':[560,477], '10':[560,546], '11':[441,560], '12':[446,560], '13':[560,420], '14':[560,536], '15':[497,560], '16':[560,550], '17':[560,469], '18':[560,375], '19':[560,558], '20':[560,484], '21':[368,560], '22':[451,560], '23':[560,405], '24':[478,560], '25':[442,560], '26':[437,560], '27':[560,462], '28':[554,428], '29':[356,458], '30':[400,168], '31':[274,220], '32':[400,300], '33':[400,530], '34':[400,473], '35':[400,468], '36':[400,310], '37':[400,391], '38':[400,395], '39':[400,504], '40':[400,352], '41':[400,408], '42':[400,533], '43':[400,300], '44':[400,513], '45':[400,533], '46':[400,484], '47':[400,300], '48':[400,533], '49':[400,533], '50':[400,533], '51':[400,459], '52':[400,533], '53':[400,533], '54':[400,497],
}

const titles: Record<string, string> = {
  '08': 'eye', '21': 'kid', '09': 'krishna', '06': 'goldfish', '24': 'peacock feather', '03': 'moon and vines',
}
const rotations: Record<string, string> = { '08':'-7deg', '21':'5deg', '09':'-3deg', '06':'8deg', '24':'-10deg', '03':'4deg' }
const offsets: Record<string, readonly [string, string]> = {
  '08':['-150px','-40px'], '21':['140px','-60px'], '09':['-90px','40px'], '06':['110px','50px'], '24':['-20px','-20px'], '03':['30px','30px'],
}

export type HumanPainting = {
  id: string
  title?: string
  alt: string
  width: number
  height: number
  thumbnail: string
  full: string
  rotation?: string
  offsetX?: string
  offsetY?: string
}

export const featuredPaintings: HumanPainting[] = featuredIds.map(id => ({
  id,
  title: titles[id],
  alt: `${titles[id]} painting`,
  width: dimensions[id][0],
  height: dimensions[id][1],
  thumbnail: `/artwork/human-gallery/thumbs/${id}.jpg`,
  full: `/artwork/human-gallery/full/${id}.jpg`,
  rotation: rotations[id],
  offsetX: offsets[id][0],
  offsetY: offsets[id][1],
}))

export const additionalPaintings: HumanPainting[] = additionalIds.map(id => ({
  id,
  alt: `Original painting ${Number(id)}`,
  width: dimensions[id][0],
  height: dimensions[id][1],
  thumbnail: `/artwork/human-gallery/thumbs/${id}.jpg`,
  full: `/artwork/human-gallery/full/${id}.jpg`,
}))

export const allHumanPaintings = [...featuredPaintings, ...additionalPaintings]

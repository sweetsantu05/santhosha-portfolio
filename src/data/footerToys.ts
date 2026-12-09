export type ToyMaterial = 'paper' | 'plastic' | 'wood' | 'metal' | 'rubber' | 'glass' | 'soft'
export type FooterToy = { id: string; label: string; material: ToyMaterial; width: number; height: number; bodyWidth?: number; bodyHeight?: number; chamfer?: number; shape: 'rect' | 'circle' | 'trapezoid' | 'duck' | 'hourglass' | 'feather' | 'magnifier'; density: number; friction: number; air: number; restitution: number; x: number; floorLift: number }

// Dimensions and material names come from the reference's rendered toy catalog.
// Starting positions and tuned forces below are local simulation values, not measured source constants.
export const footerToys: FooterToy[] = [
  { id: 'book', label: 'book', material: 'paper', width: 100, height: 72, chamfer: 3, shape: 'rect', density: .00065, friction: .72, air: .025, restitution: .06, x: 410, floorLift: 38 },
  { id: 'cassette', label: 'cassette tape', material: 'plastic', width: 112, height: 70, chamfer: 5, shape: 'rect', density: .00085, friction: .5, air: .024, restitution: .18, x: 155, floorLift: 40 },
  { id: 'camera', label: 'camera', material: 'wood', width: 108, height: 80, chamfer: 6, shape: 'rect', density: .0013, friction: .55, air: .025, restitution: .12, x: 280, floorLift: 42 },
  { id: 'nokia', label: 'phone', material: 'plastic', width: 46, height: 100, chamfer: 12, shape: 'rect', density: .0012, friction: .4, air: .02, restitution: .14, x: 365, floorLift: 52 },
  { id: 'watch', label: 'pocket watch', material: 'metal', width: 68, height: 78, shape: 'circle', density: .0017, friction: .35, air: .015, restitution: .22, x: 105, floorLift: 45 },
  { id: 'duck', label: 'rubber duck', material: 'rubber', width: 72, height: 62, chamfer: 22, shape: 'duck', density: .0008, friction: .8, air: .035, restitution: .32, x: 35, floorLift: 36 },
  { id: 'chai', label: 'glass tumbler', material: 'glass', width: 46, height: 60, chamfer: 6, shape: 'rect', density: .0015, friction: .26, air: .018, restitution: .09, x: 450, floorLift: 34 },
  { id: 'hourglass', label: 'hourglass', material: 'wood', width: 56, height: 88, chamfer: 4, shape: 'hourglass', density: .0011, friction: .56, air: .024, restitution: .1, x: 325, floorLift: 48 },
  { id: 'feather', label: 'peacock feather', material: 'soft', width: 62, height: 150, bodyWidth: 40, chamfer: 20, shape: 'feather', density: .00024, friction: .45, air: .05, restitution: .13, x: 195, floorLift: 83 },
  { id: 'flute', label: 'flute', material: 'wood', width: 212, height: 16, bodyHeight: 12, chamfer: 6, shape: 'rect', density: .00075, friction: .48, air: .021, restitution: .13, x: 250, floorLift: 21 },
  { id: 'nautilus', label: 'shell', material: 'glass', width: 63, height: 49, chamfer: 16, shape: 'circle', density: .001, friction: .6, air: .025, restitution: .1, x: 25, floorLift: 30 },
  { id: 'magnifier', label: 'magnifying glass', material: 'glass', width: 116, height: 54, bodyHeight: 44, chamfer: 20, shape: 'magnifier', density: .00115, friction: .32, air: .02, restitution: .11, x: 385, floorLift: 32 },
  { id: 'tripod', label: 'tripod', material: 'metal', width: 70, height: 150, bodyWidth: 62, bodyHeight: 144, shape: 'trapezoid', density: .0014, friction: .46, air: .023, restitution: .16, x: 75, floorLift: 84 },
]

import type { Body, Vector } from 'matter-js'

/** Sweep the moving convex footprint through static convex character shapes.
 * Clip the spring target, never the simulated body's position. SAT intervals
 * are expanded by the held body's actual oriented support on each axis.
 */
export function safeDragFraction(body: Body, destination: Vector, obstacles: Body[]) {
  const delta = { x: destination.x - body.position.x, y: destination.y - body.position.y }
  let fraction = 1
  for (const obstacle of obstacles) {
    let enter = 0, exit = 1, intersects = true
    for (const axis of [...obstacle.axes, ...body.axes]) {
      const fixed = obstacle.vertices.map(point => point.x * axis.x + point.y * axis.y)
      const moving = body.vertices.map(point => (point.x - body.position.x) * axis.x + (point.y - body.position.y) * axis.y)
      const low = Math.min(...fixed) - Math.max(...moving) - .5
      const high = Math.max(...fixed) - Math.min(...moving) + .5
      const start = body.position.x * axis.x + body.position.y * axis.y
      const speed = delta.x * axis.x + delta.y * axis.y
      if (Math.abs(speed) < .00001) {
        if (start < low || start > high) { intersects = false; break }
      } else {
        const a = (low - start) / speed, b = (high - start) / speed
        enter = Math.max(enter, Math.min(a, b)); exit = Math.min(exit, Math.max(a, b))
        if (enter > exit) { intersects = false; break }
      }
    }
    if (!intersects || exit < 0 || enter > 1) continue
    if (enter > .00001) fraction = Math.min(fraction, Math.max(0, enter - .015))
    else {
      // A contact may already be slightly compressed. Permit movement away,
      // but don't let the spring pull further into that contact.
      const toward = delta.x * (obstacle.position.x - body.position.x) + delta.y * (obstacle.position.y - body.position.y)
      if (toward > 0) fraction = 0
    }
  }
  return fraction
}

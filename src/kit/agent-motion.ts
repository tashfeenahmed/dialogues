// Time in ms, height as a fraction of the arc, turn in degrees, vertical scale.
// Wind up, spin through the apex, compress on contact and rebound once.
const jumpFrames = [
  [0, 0, 0, 1],
  [65, 0, -9, 0.86],
  [100, 0, -5, 1],
  [135, 0.31, 5, 1.08],
  [175, 0.59, 29, 1.04],
  [220, 0.82, 71, 1],
  [265, 0.96, 123, 1],
  [310, 1, 180, 1],
  [355, 0.96, 237, 1],
  [400, 0.82, 289, 1],
  [445, 0.59, 331, 1.02],
  [485, 0.31, 355, 1.06],
  [520, 0, 362, 1],
  [560, 0, 366, 0.86],
  [605, 0.065, 361, 1.025],
  [635, 0.085, 358, 1.02],
  [680, 0, 359, 0.98],
  [740, 0, 360, 1],
] as const
export const jumpTimes = jumpFrames.map(([time]) => time)
export const jumpDuration = jumpTimes.at(-1)!

const jumpHeight = (size: number) => Math.min(size * 0.46, 48)

export function jumpTracks(size: number, direction: 1 | -1) {
  const lift = jumpHeight(size)
  return {
    // Anchor the bottom edge while the body squashes.
    translateY: jumpFrames.map(([, h, , sy]) => (1 - sy) * size * 0.46 - h * lift),
    rotate: jumpFrames.map(([, , turn]) => direction * turn + 'deg'),
    scaleX: jumpFrames.map(([, , , sy]) => 1 + (1 - sy) * 0.65),
    scaleY: jumpFrames.map(([, , , sy]) => sy),
  }
}

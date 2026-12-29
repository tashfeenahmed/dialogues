export const likeEffects = ['Petals', 'Ripple', 'Confetti', 'Heartbeat'] as const
export const likeSurfaces = ['Auto', 'Soft', 'Outline', 'Solid', 'Plain'] as const
export type LikeSurface = (typeof likeSurfaces)[number]
export const MAX_LIKES = 9999999

// Angles avoid the counter to the right of the heart. Fixed geometry keeps
// each flight deterministic across re-renders and across native and web.
const petals = [-164, -124, -86, -42, 50, 94, 141]
const confetti = [-174, -152, -137, -117, -101, -85, -68, -53, -31, -13]
export function trajectories(confettiMode: boolean, size: number, strength: number) {
  const reach = size * (1.18 + strength * 0.017)
  return (confettiMode ? confetti : petals).map((degrees, i) => {
    const angle = (degrees * Math.PI) / 180
    const radius = reach * [0.92, 1.12, 0.84, 1][i % 4]
    return {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle) - (confettiMode ? size * 0.9 : 0),
      delay: [0.02, 0.085, 0.055, 0.12][i % 4],
      spin: (i % 2 === 0 ? -1 : 1) * (confettiMode ? 140 + i * 18 : 18 + i * 5),
      diameter: size * (confettiMode ? 0.18 : [0.35, 0.24, 0.42][i % 3]),
    }
  })
}
export function baseCount(count = 1299) {
  return Number.isFinite(count) ? Math.max(0, Math.min(MAX_LIKES, Math.floor(count))) : 0
}

import { mix, palette, type Settings } from './catalog'
import { family } from './typography'

export type ShimmerProps = { s: Settings; dark: boolean; paused: boolean }

// Each band has a normalized center and half-width, in units of the whole line.
export function shimmerProfile(s: Settings, dark: boolean) {
  const v = s.variant
  const colors = palette(dark, s.accent)
  const base = dark ? '#A1A1A1' : '#646464'
  const high = mix(colors.accentText, colors.text, 0.28)
  const span = Math.min(1.35, Math.max(0.6, 16 / Math.max(1, s.label.length)))
  const band = (at: number, width: number, level = 1) => ({ at, width: width * span, level })
  const bands =
    v === 1
      ? [band(0.24, 0.15), band(0.76, 0.15, 0.86)]
      : v === 3
        ? [band(0.27, 0.065, 0.48), band(0.56, 0.14)]
        : [band(0.5, 0.36)]
  const stops = [{ at: 0, color: base }]
  for (const { at, width, level } of bands) {
    for (const n of [-1, -0.65, -0.25, 0, 0.25, 0.65, 1]) {
      stops.push({ at: at + width * n, color: mix(base, high, (level * (1 + Math.cos(Math.PI * n))) / 2) })
    }
  }
  stops.push({ at: 1, color: base })
  const fontSize = Math.max(12, (0.56 * s.size * s.scale) / 100)
  // A paragraph reads like body copy. A short label keeps its heavier, centered look.
  const long = s.label.length > 48
  const style = {
    fontFamily: family(s.font, s.label.length <= 48),
    fontSize,
    letterSpacing: -fontSize * (long ? 0.008 : 0.024),
    fontWeight: long ? ('400' as const) : ('600' as const),
    lineHeight: Math.ceil(fontSize * (long ? 1.6 : 1.35)),
    textAlign: long ? ('left' as const) : ('center' as const),
    ...(long && { width: Math.round(fontSize * 24), maxWidth: '100%' as const }),
  }
  const duration = [2350, 2900, 2200, 2080][v] / s.speed
  return { base, high, style, stops, duration }
}

// WCAG relative luminance for opaque sRGB colors. Keep comparisons at full precision.
const channels = [1, 3, 5]
const byteAt = (color: string, i: number) => parseInt(color.slice(i, i + 2), 16)
const linear = Array.from({ length: 256 }, (_, byte) => {
  const x = byte / 255
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
})
export function luminance(hex: string) {
  return 0.2126 * linear[byteAt(hex, 1)] + 0.7152 * linear[byteAt(hex, 3)] + 0.0722 * linear[byteAt(hex, 5)]
}
export function contrastRatio(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
export function contrast(fill: string) {
  if (contrastRatio(fill, '#10131A') >= 4.5) return '#10131A'
  return contrastRatio(fill, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#000000'
}
export function mix(from: string, to: string, amount: number) {
  return (
    '#' +
    channels
      .map((i) =>
        Math.round(byteAt(from, i) * (1 - amount) + byteAt(to, i) * amount)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  )
}
// Move a solid action toward its foreground only while the text stays legible.
export function hoverOverlay(fill: string, ink: string) {
  if (contrastRatio(mix(fill, ink, 19 / 255), ink) >= 4.5) return ink + '13'
  return luminance(ink) > luminance(fill) ? '#00000024' : '#FFFFFF24'
}
export function hoverFill(fill: string, ink: string) {
  const overlay = hoverOverlay(fill, ink)
  return mix(fill, overlay, byteAt(overlay, 7) / 255)
}

// Adjust the displayed tone, keeping the original swatch in the user's recipe.
export function readable(hex: string, dark: boolean, minimum = 4.5, surface = dark ? '#383838' : '#E3E3E3') {
  if (contrastRatio(hex, surface) >= minimum) return hex
  const target = dark ? '#FFFFFF' : '#000000'
  let lo = 0,
    hi = 1
  for (let i = 0; i < 10; i++) {
    const t = (hi + lo) / 2
    if (contrastRatio(mix(hex, target, t), surface) >= minimum) hi = t
    else lo = t
  }
  return mix(hex, target, hi)
}

// Shades run from pale to full in both themes. A very light accent runs to a dark tone instead.
export function shades(accent: string, steps: number[]) {
  const from = luminance(accent) > 0.7 ? '#18181B' : '#FFFFFF'
  return steps.map((step) => mix(from, accent, step))
}

// The marker is more saturated than a normal tinted surface.
export function markerColors(c: ReturnType<typeof palette>, dark: boolean) {
  const backgroundColor = mix(c.surface, c.accent, 0.19)
  return { backgroundColor, color: readable(c.accentText, dark, 4.55, backgroundColor) }
}

function makePalette(dark: boolean, source: string) {
  const wanted = dark && source.toUpperCase() === '#18181B' ? '#F4F4F5' : source
  const accent = readable(wanted, dark, 3.05)
  const surface = dark ? '#1E1E1E' : '#FFFFFF'
  return {
    bg: dark ? '#181818' : '#F6F6F6',
    surface,
    soft: dark ? '#292929' : '#EDEDED',
    raised: dark ? '#303030' : '#FFFFFF',
    track: dark ? '#979797' : '#757575',
    edge: dark ? '#303030' : '#E7E7E7',
    outline: dark ? '#858585' : '#808080',
    fieldEdge: dark ? '#494949' : '#CDCDCD',
    fieldHover: dark ? '#666666' : '#ACACAC',
    fieldFocus: readable(mix(surface, accent, 0.5), dark, 3.05),
    text: dark ? '#F5F5F5' : '#171717',
    muted: dark ? '#B0B0B0' : '#606060',
    accent,
    onAccent: contrast(accent),
    accentText: readable(wanted, dark, 4.55),
    danger: dark ? '#FF999F' : '#AD2336',
    tint: mix(surface, wanted, dark ? 0.105 : 0.11),
    actionShadow: dark
      ? 'inset 0 1px 0 #ffffff0f, inset 0 0 0 1px #ffffff08, 0 1px 1px #0000003d'
      : 'inset 0 1px 0 #ffffff18, 0 1px 2px #00000010',
    surfaceShadow: dark
      ? 'inset 0 1px 0 #ffffff04, 0 2px 6px #00000012'
      : '0 1px 2px #00000006, 0 4px 12px #00000004',
  }
}
// Motion and gallery frames reuse the same palette. Bound the cache during color drags.
const cache = new Map<string, ReturnType<typeof makePalette>>()
export function palette(dark: boolean, source: string) {
  const key = (dark ? 'D' : 'L') + source
  let value = cache.get(key)
  if (!value) {
    value = makePalette(dark, source)
    if (cache.size >= 64) cache.clear()
    cache.set(key, value)
  }
  return value
}

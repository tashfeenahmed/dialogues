import { useEffect, useMemo, useRef, useState } from 'react'
import { Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { mix, readable } from './colors'
import { useTokens } from './elements'
import { useFieldContrast } from './field-contrast'
import type { Example } from './shared'
import { SliderInput } from './slider-input'
import { playWakeSound } from './sounds'
import { useReducedMotion } from './transitions'
import {
  barCount,
  defaultBars,
  defaultLevel,
  lift,
  posterLift,
  sweep,
  wakeLevel,
  wakeNotch,
  wakeTrack,
  type Sweep,
  type Track,
} from './wake-motion'

// All bars share three paths (filled, unfilled and the fractional edge).
// Only their geometry changes, including in the dotted treatment.
function drawTrack(
  track: Track,
  time: number,
  width: number,
  scale: number,
  level: number,
  variant: number,
  round: boolean,
  strength: number,
  speed: number,
  poster: boolean,
) {
  const count = track.impulses.length
  const gap = width / count
  const weight = Math.min(
    (variant === 1 ? 5 : variant === 2 ? 2.5 : 3.5) * scale,
    gap * (variant === 1 ? 0.7 : 0.53),
  )
  const end = (level * count) / 100
  const paths = ['', '', '']
  const px = (n: number) => Math.round(n * 100) / 100
  const cap = round ? weight / 2 : 0
  for (let i = 0; i < count; i++) {
    const amt = poster ? posterLift(i, count, level) : lift(track, i, time, speed)
    const rise = amt * strength
    const x = px(gap * (i + 0.5))
    const part = i + 1 <= end ? 0 : i >= end ? 1 : 2
    const base = part === 1 ? 0.79 : 1
    const line = (y1: number, y2: number) => 'M' + x + ' ' + px(y1 + cap) + 'V' + px(y2 - cap)
    if (variant === 1) {
      // A bead stretches into a short pill at the top of its arc.
      const y = -14 * scale * rise
      const half = weight / 2 + Math.max(0, rise * 5 * scale) + 0.01
      paths[part] += line(y - half, y + half)
    } else if (variant === 2) {
      const size = i % 5 === 0 ? 23 : 12
      const bottom = 10 * scale
      paths[part] += line(bottom - (size * base + 17 * rise) * scale, bottom)
    } else {
      const half = (11 * base + rise * 16) * scale
      paths[part] += line(-half, half)
    }
  }
  return { paths, weight, partial: end - Math.floor(end) }
}

export function WakeSlider(p: Example) {
  const { s, dark = false, poster = false } = p
  const { m, c, text } = useTokens({ tokens: s, dark, nativeSize: p.nativeSize })
  const reduced = useReducedMotion()
  const contrast = useFieldContrast()
  const bars = barCount(s.bars ?? defaultBars)
  const speed = Math.max(0.1, s.speed)
  const start = wakeLevel(s.level ?? defaultLevel)
  const [local, setLocal] = useState(start)
  useEffect(() => setLocal(start), [start])
  const level = wakeLevel(p.level ?? local)
  const still = reduced || p.paused || poster || !s.energy
  const track = useMemo(() => wakeTrack(bars), [bars, still, speed])
  const [time, draw] = useState(0)
  const frame = useRef<number | undefined>(undefined)
  const lastTick = useRef(-Infinity)
  const [width, measure] = useState(280)
  useEffect(
    () => () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current)
      frame.current = undefined
    },
    [track],
  )
  function animate(next: number, kind: Sweep, now: number) {
    if (still) return
    sweep(track, level, next, now, kind, speed)
    if (frame.current !== undefined) return
    const update = () => {
      const t = performance.now()
      draw(t)
      frame.current = t < track.until ? requestAnimationFrame(update) : undefined
    }
    frame.current = requestAnimationFrame(update)
  }
  function change(next: number, kind: Exclude<Sweep, 'hover'>) {
    const now = performance.now()
    animate(next, kind, now)
    if (p.level === undefined) setLocal(next)
    p.onLevelChange?.(next)
    p.onAction?.(next)
    const notch = wakeNotch(next, bars)
    const volume = Math.min(1, Math.max(0, (s.volume ?? 48) / 100))
    // One tick per detent. A flick can cross many bars in one event:
    // skip missed sounds instead of playing a backlog after release.
    if (
      !poster &&
      s.sound !== false &&
      volume &&
      now - lastTick.current >= 58 &&
      (kind !== 'drag' || notch !== wakeNotch(level, bars))
    ) {
      lastTick.current = now
      const emphatic = next === 0 || next === 100 || next === 50
      const play = p.onWakeSound ?? playWakeSound
      play(next, volume * (emphatic ? 1 : 0.79))
    }
  }
  const height = Math.max(44, Math.round(64 * m.scale))
  const rounded = m.radius !== 0
  const { paths, weight, partial } = drawTrack(
    track,
    time,
    width,
    m.scale,
    level,
    s.variant,
    rounded,
    s.energy / 100,
    speed,
    poster,
  )
  const muted = useMemo(
    () => (contrast ? c.track : readable(mix(c.bg, c.text, 0.38), dark, 3.02, c.bg)),
    [contrast, c, dark],
  )
  const colors = [c.accent, muted, mix(muted, c.accent, partial)]
  return (
    <View
      style={{
        width: p.fullWidth ? '100%' : m.panelWidth(316),
        maxWidth: '100%',
        flexDirection: 'row',
        gap: m.space(3),
        alignItems: 'center',
      }}
    >
      <View
        style={{ height, flex: 1, minWidth: 0 }}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width
          if (w > 0) measure(w)
        }}
      >
        <View style={{ pointerEvents: 'none' }} aria-hidden>
          <Svg
            height={height}
            width="100%"
            viewBox={'0 ' + -height / 2 + ' ' + width + ' ' + height}
            preserveAspectRatio="none"
          >
            {paths.map((d, i) =>
              d ? (
                <Path
                  key={i}
                  d={d}
                  strokeWidth={weight}
                  strokeLinecap={rounded ? 'round' : 'butt'}
                  fill="none"
                  stroke={colors[i]}
                />
              ) : null,
            )}
          </Svg>
        </View>
        <SliderInput
          label={s.label.trim() || 'Level'}
          value={level}
          inset={0}
          disabled={poster}
          focusRadius={m.corner(24)}
          onChange={change}
          onHoverValue={still ? undefined : (next) => animate(next, 'hover', performance.now())}
        />
      </View>
      {s.showLabel && (
        <Text
          aria-hidden
          style={{
            ...text(true, c.text),
            fontVariant: ['tabular-nums'],
            width: Math.ceil(m.type * 2.15),
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          {level}
        </Text>
      )}
    </View>
  )
}

import { Animated, Text, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { tau } from './geometry'
import { family } from './typography'
import { palette, spinnerDiameter, mix, type Settings } from './catalog'
import { useCycle } from './cycle'

type Props = { s: Settings; dark: boolean; paused: boolean }
type Clock = ReturnType<typeof useCycle>
const each = (count: number) => Array.from({ length: count }, (_, i) => i)
const point = (angle: number, radius: number) => ({
  x: 50 + radius * Math.sin(angle),
  y: 50 - radius * Math.cos(angle),
})
function arc(start: number, length: number, radius: number) {
  const from = point(start, radius),
    to = point(start + length, radius)
  return `M${from.x} ${from.y} A${radius} ${radius} 0 ${length > Math.PI ? 1 : 0} 1 ${to.x} ${to.y}`
}
function tick(angle: number, inner: number, outer: number) {
  const a = point(angle, inner),
    b = point(angle, outer)
  return `M${a.x} ${a.y} L${b.x} ${b.y}`
}

// Sample a curve over one turn of the clock. The native driver can run the result.
function curve(clock: Clock, delay: number, value: (t: number) => number, samples = 24) {
  const phase: Pick<Animated.AnimatedInterpolation<number>, 'interpolate'> = delay
    ? Animated.modulo(Animated.add(clock, 1 - delay), 1)
    : clock
  const steps = each(samples + 1).map((i) => i / samples)
  return phase.interpolate({ inputRange: steps, outputRange: steps.map(value) })
}
// Rise and settle in the first part of the turn, then rest.
const swell = (t: number, length: number) => (t < length ? Math.sin((Math.PI * t) / length) ** 2 : 0)
const glide = (t: number) => {
  const x = Math.max(0, Math.min(1, t))
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2
}

// An arc that fades toward its tail. SVG has no angular gradient on either platform.
function Comet({
  start = 0,
  sweep,
  radius,
  weight,
  color,
  faint = 0,
}: {
  start?: number
  sweep: number
  radius: number
  weight: number
  color: string
  faint?: number
}) {
  const count = Math.max(2, Math.ceil(sweep / 0.15))
  const step = sweep / count
  const head = point(start + sweep, radius)
  return (
    <>
      {each(count).map((i) => (
        <Path
          key={i}
          d={arc(start + i * step, step * 1.04, radius)}
          stroke={color}
          strokeOpacity={faint + (1 - faint) * ((i + 1) / count) ** 1.5}
          strokeWidth={weight}
          fill="none"
        />
      ))}
      <Circle cx={head.x} cy={head.y} r={weight / 2} fill={color} />
    </>
  )
}

// All progress marks start at twelve o'clock, except the gauge, which opens at the bottom.
export function ProgressRing({ s, dark }: Props) {
  const { variant: v, energy, detail } = s
  const diameter = (s.size * s.scale) / 100
  const c = palette(dark, s.accent)
  const value = Math.max(0, Math.min(1, energy / 100))
  const track = mix(c.bg, c.text, dark ? 0.17 : 0.12)
  const gauge = v === 1,
    steps = v === 2,
    orbit = v === 3
  const width = orbit ? 3 : 8
  const radius = orbit ? 43 : 45.5
  const count = 12 + 4 * Math.round(detail / 12.5)
  const end = point(value * tau, radius)
  // Round caps reach past the ends of an arc. Leave a clear break beyond them.
  const gap = (width + 5) / radius
  const rest = tau * (1 - value) - 2 * gap
  const line = { fill: 'none', strokeWidth: width, strokeLinecap: 'round' as const }
  const fontSize = Math.max(9, diameter * (orbit ? 0.19 : 0.215))
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={s.label || 'Progress'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={energy}
      accessibilityValue={{ min: 0, max: 100, now: energy }}
      style={{ width: diameter, height: diameter, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={diameter} height={diameter} viewBox="0 0 100 100">
        {steps ? (
          each(count).map((i) => {
            const fraction = Math.max(0, Math.min(1, value * count - i))
            return (
              <Path
                key={i}
                d={tick((tau * i) / count, 37, 47)}
                stroke={fraction === 1 ? c.accent : fraction === 0 ? track : mix(track, c.accent, fraction)}
                strokeWidth={Math.min(4, 112 / count)}
                strokeLinecap="round"
                fill="none"
              />
            )
          })
        ) : gauge ? (
          <>
            <Path d={arc(-0.375 * tau, 0.75 * tau, radius)} stroke={track} {...line} />
            {value > 0 && (
              <Path d={arc(-0.375 * tau, 0.75 * tau * value, radius)} stroke={c.accent} {...line} />
            )}
          </>
        ) : orbit ? (
          <>
            <Circle cx={50} cy={50} r={radius} stroke={track} fill="none" strokeWidth={width} />
            {value === 1 ? (
              <Circle cx={50} cy={50} r={radius} stroke={c.accent} fill="none" strokeWidth={width} />
            ) : (
              value > 0 && (
                <Comet sweep={value * tau} radius={radius} weight={width} color={c.accent} faint={0.12} />
              )
            )}
            {value > 0 && (
              <>
                <Circle cx={end.x} cy={end.y} r={7} fill={c.bg} />
                <Circle cx={end.x} cy={end.y} r={4.9} fill={c.accent} />
              </>
            )}
          </>
        ) : value === 0 || value === 1 ? (
          <Circle
            cx={50}
            cy={50}
            r={radius}
            stroke={value ? c.accent : track}
            fill="none"
            strokeWidth={width}
          />
        ) : (
          <>
            {rest > 0 && <Path d={arc(value * tau + gap, rest, radius)} stroke={track} {...line} />}
            <Path d={arc(0, tau * value, radius)} stroke={c.accent} {...line} />
          </>
        )}
      </Svg>
      <Text
        accessible={false}
        numberOfLines={1}
        style={{
          position: 'absolute',
          color: c.text,
          fontFamily: family(s.font, true),
          fontSize,
          lineHeight: Math.ceil(fontSize * 1.3),
          fontWeight: '500',
          fontVariant: ['tabular-nums'],
          letterSpacing: -fontSize * 0.045,
          includeFontPadding: false,
        }}
      >
        {energy}%
      </Text>
    </View>
  )
}

export function Spinner({ s, dark, paused }: Props) {
  const { accent } = palette(dark, s.accent),
    v = s.variant
  const diameter = spinnerDiameter(s.size, s.sizePreset, s.scale)
  const clock = useCycle([900, 1300, 1000, 960][v] / s.speed, paused, 0.12)
  const coverage = 0.24 + 0.0075 * s.energy
  // Hold the stroke near two pixels at inline sizes, then let it thin out.
  const weight = Math.max(6, Math.min(12, 230 / diameter))
  const radius = 49 - weight / 2
  const dots = 6 + Math.round(s.detail * 0.06)
  const spokes = Math.max(6, 4 + Math.round(s.detail / 15))
  const layer = (rotate: Animated.AnimatedInterpolation<string>, art: React.ReactNode) => (
    <Animated.View
      style={{ position: 'absolute', width: diameter, height: diameter, transform: [{ rotate }] }}
    >
      <Svg width={diameter} height={diameter} viewBox="0 0 100 100">
        {art}
      </Svg>
    </Animated.View>
  )
  const turn = clock.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })
  // Spokes stay upright and pass the highlight along, one position at a time.
  const jumps = each(spokes).flatMap((i) => [i / spokes, (i + 0.999) / spokes])
  const stepped = clock.interpolate({
    inputRange: [...jumps, 1],
    outputRange: [...jumps.map((_, i) => (Math.floor(i / 2) * 360) / spokes + 'deg'), '360deg'],
  })
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={s.label || 'Loading'}
      style={{ width: diameter, height: diameter }}
    >
      {v < 2 &&
        layer(
          turn,
          <Comet sweep={tau * coverage * (v ? 0.8 : 1)} radius={radius} weight={weight} color={accent} />,
        )}
      {v === 1 &&
        layer(
          clock.interpolate({ inputRange: [0, 1], outputRange: ['360deg', '0deg'] }),
          <Path
            d={arc(0, tau * coverage * 0.5, radius - weight * 1.9)}
            stroke={accent}
            strokeOpacity={0.5}
            strokeWidth={weight}
            strokeLinecap="round"
            fill="none"
          />,
        )}
      {v === 2 &&
        layer(
          turn,
          each(dots).map((i) => {
            const power = Math.max(0, 1 - i / (dots * Math.min(1, coverage * 1.25)))
            const p = point((-i * tau) / dots, 40)
            return (
              <Circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={Math.min(9.5, 92 / dots) * (0.4 + 0.6 * power)}
                opacity={0.12 + 0.88 * power}
                fill={accent}
              />
            )
          }),
        )}
      {v === 3 &&
        layer(
          stepped,
          each(spokes).map((i) => (
            <Path
              key={i}
              d={tick((-i * tau) / spokes, 24, 43)}
              stroke={accent}
              strokeOpacity={0.16 + 0.84 * Math.max(0, 1 - i / (spokes * coverage)) ** 1.2}
              strokeLinecap="round"
              strokeWidth={Math.min(12, 92 / spokes)}
              fill="none"
            />
          )),
        )}
    </View>
  )
}

export function ThinkingDots({ s, dark, paused }: Props) {
  const v = s.variant,
    color = palette(dark, s.accent).accent,
    strength = s.energy / 100
  const d = (s.size * s.scale) / 100
  const clock = useCycle([1150, 1250, 940, 1500][v] / s.speed, paused, v === 2 ? 0.44 : 0.3)
  const count = 3 + Math.floor(s.detail / 80)
  if (v === 3) {
    // A small matrix lights up from corner to corner.
    const cell = d * 0.44
    return (
      <View style={{ gap: cell * 0.62 }}>
        {each(count).map((row) => (
          <View key={row} style={{ flexDirection: 'row', gap: cell * 0.62 }}>
            {each(count).map((column) => {
              const delay = ((row + column) / (2 * count - 2)) * 0.5
              return (
                <Animated.View
                  key={column}
                  style={{
                    width: cell,
                    height: cell,
                    borderRadius: cell,
                    backgroundColor: color,
                    opacity: curve(clock, delay, (t) => 0.16 + 0.84 * swell(t, 0.72)),
                    transform: [
                      { scale: curve(clock, delay, (t) => 0.8 + 0.35 * strength * swell(t, 0.72)) },
                    ],
                  }}
                />
              )
            })}
          </View>
        ))}
      </View>
    )
  }
  const dot = d * 0.7
  const pitch = dot * 1.72
  const last = count - 1
  const hop = (t: number) => glide((t - 0.06) / 0.78)
  const shade = (place: number) => 0.32 + (0.68 * place) / last
  return (
    <View
      style={{
        flexDirection: 'row',
        width: pitch * last + dot,
        height: d * 2.1,
        alignItems: 'center',
      }}
    >
      {each(count).map((i) => {
        const delay = i * 0.16
        // The first dot hops over the others, which move up to take its place.
        // Every turn ends where the next begins, so the loop has no seam.
        const place = (t: number) => (i ? i - glide((t - 0.04 - i * 0.03) / 0.46) : last * hop(t))
        const motion =
          v === 2
            ? {
                opacity: curve(clock, 0, (t) => shade(place(t))),
                transform: [
                  { translateX: curve(clock, 0, (t) => (place(t) - i) * pitch) },
                  {
                    translateY: curve(
                      clock,
                      0,
                      (t) => dot * (0.3 - (i ? 0 : (1 + 0.6 * strength) * Math.sin(Math.PI * hop(t)))),
                    ),
                  },
                ],
              }
            : v === 1
              ? {
                  opacity: curve(clock, delay, (t) => 0.26 + 0.74 * swell(t, 0.86)),
                  transform: [
                    { scale: curve(clock, delay, (t) => 0.66 + (0.2 + 0.4 * strength) * swell(t, 0.86)) },
                  ],
                }
              : {
                  opacity: curve(clock, delay, (t) => 0.34 + 0.66 * swell(t, 0.64)),
                  transform: [
                    {
                      translateY: curve(
                        clock,
                        delay,
                        (t) => dot * (0.18 - (0.3 + 0.7 * strength) * swell(t, 0.64)),
                      ),
                    },
                  ],
                }
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: i * pitch,
              width: dot,
              height: dot,
              borderRadius: dot,
              backgroundColor: color,
              ...motion,
            }}
          />
        )
      })}
    </View>
  )
}

export function PulseRings({ s, dark, paused }: Props) {
  const v = s.variant,
    strength = s.energy / 100,
    d = (s.size * s.scale) / 100
  const clock = useCycle([3300, 3000, 2400, 2800][v] / s.speed, paused, 0.19)
  const color = palette(dark, s.accent).accent
  const count = v === 2 ? 4 : 3
  const core = d * [0.2, 0.24, 0.13, 0.32][v]
  const shape = { width: d, height: d, borderRadius: d }
  const force = 0.4 + 0.6 * strength
  return (
    <View style={{ ...shape, alignItems: 'center', justifyContent: 'center' }}>
      {each(count).map((i) => {
        const place = count - 1 - i
        // Traveling waves start at the core, slow down and dissolve before the edge.
        const wave = v < 2
        const reach = (t: number) => core / d + (1 - core / d) * (1 - (1 - t) ** 2.1)
        const fade = (t: number) => Math.min(1, t / 0.07) * (1 - t) ** (v ? 1.6 : 1.15)
        const delay = wave ? i / count : place * 0.13
        const rest = [0, 0, (place + 1.35) / (count + 0.35), 0.56 + place * 0.21][v]
        return (
          <Animated.View
            key={i}
            style={{
              ...shape,
              position: 'absolute',
              borderColor: color,
              borderWidth: v === 0 || v === 2 ? Math.max(1.5, d * 0.015) : 0,
              backgroundColor: v === 1 || v === 3 ? color : 'transparent',
              opacity: curve(clock, delay, (t) =>
                wave
                  ? fade(t) * force * (v ? 0.34 : 0.95)
                  : v === 2
                    ? 0.13 + 0.8 * force * swell(t, 0.6)
                    : 0.05 + 0.12 * force * swell(t, 0.8),
              ),
              transform: [
                {
                  scale: curve(clock, delay, (t) =>
                    wave ? reach(t) : rest * (1 + (v === 3 ? 0.05 : 0.025) * strength * swell(t, 0.8)),
                  ),
                },
              ],
            }}
          />
        )
      })}
      <Animated.View
        style={{
          width: core,
          height: core,
          borderRadius: d,
          backgroundColor: color,
          transform: [
            { scale: curve(clock, 0, (t) => 1 + 0.07 * strength * Math.sin(tau * t * (v < 2 ? count : 1))) },
          ],
        }}
      />
    </View>
  )
}

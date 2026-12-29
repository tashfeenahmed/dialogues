export const wakeStyles = ['Tide', 'Beads', 'Ruler'] as const
export const defaultBars = 40
export const defaultLevel = 58

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const wakeLevel = (n: number) => (Number.isFinite(n) ? clamp(Math.round(n), 0, 100) : defaultLevel)
export const barCount = (n: number) => (Number.isFinite(n) ? clamp(Math.round(n), 12, 64) : defaultBars)
export const wakePitch = (n: number) => 0.82 + wakeLevel(n) * 0.0044
export const wakeNotch = (value: number, bars: number) => Math.round((value * bars) / 100)

export type Sweep = 'press' | 'drag' | 'key' | 'hover'

// A fixed set of impulses keeps rapid reversals bounded. The clock stops as
// soon as the last spring comes to rest. No per-bar timers or frame listeners.
export function wakeTrack(count: number) {
  return {
    impulses: Array.from({ length: barCount(count) }, () => ({ start: -Infinity, force: 0 })),
    time: -Infinity,
    until: -Infinity,
  }
}
export type Track = ReturnType<typeof wakeTrack>
export function sweep(track: Track, from: number, to: number, now: number, kind: Sweep, speed: number) {
  const { impulses } = track
  const head = (to / 100) * impulses.length - 0.5
  const travel = kind === 'drag' ? ((to - from) * impulses.length) / 100 : 0
  const elapsed = clamp(now - track.time, 8, 60)
  const velocity = Math.min(1, (Math.abs(travel) * 18) / elapsed)
  const punch = kind === 'hover' ? 0.3 : kind === 'drag' ? 0.48 + 0.52 * velocity : 1
  // During a fast flick, advance springs by distance as well as time.
  // This keeps the crest close to the pointer even on sparse touch events.
  const advance = (16 * Math.abs(travel)) / speed
  const fan = kind === 'press' || kind === 'key'
  for (let i = 0; i < impulses.length; i++) {
    // Reconstruct when the pointer crossed each bar, including bars between
    // adjacent input samples. A direct tap sends a short wave both ways.
    const bar = impulses[i]
    if (advance && bar.start < now) bar.start -= advance
    const fraction = travel === 0 ? 0 : clamp((head - i) / travel, 0, 1)
    const d = Math.abs(i - head + fraction * travel)
    if (d > (fan ? 10 : 4)) continue
    const force = punch * (fan ? Math.exp(-0.31 * d) : Math.exp(-0.32 * d * d))
    const age = (now - bar.start) * speed
    // Neighbouring samples must not restart a stronger spring in mid-flight.
    if (!fan && age < 130 && age >= 0 && bar.force > force * 0.86) continue
    bar.start = now + (fan ? (d * 19) / speed : -(elapsed + advance) * fraction)
    bar.force = force
    track.until = Math.max(track.until, bar.start + 470 / speed)
  }
  track.time = now
}

export function lift(track: Track, index: number, now: number, speed: number) {
  const { start, force } = track.impulses[index]
  const ms = (now - start) * speed
  if (ms <= 0 || ms >= 470) return 0
  // Smooth attack, then a soft undershoot and one much smaller return.
  if (ms < 70) return force * Math.sin((ms * Math.PI) / 140)
  const t = (ms - 70) / 400
  return force * Math.cos(t * 2.7 * Math.PI) * Math.exp(-5 * t * t - 2.8 * t) * (1 - t)
}

// A frozen sweep lets the four gallery examples show motion without autoplay.
export function posterLift(index: number, count: number, level: number) {
  const distance = (level * count) / 100 - index - 0.5
  return distance < 0
    ? 0.67 * Math.exp(-distance * distance * 0.49)
    : Math.cos((distance - 1.6) * 0.46) * Math.exp(-((distance - 1.6) ** 2) / 14)
}

export const actionNames = [
  'Copy',
  'Add',
  'Download',
  'Upload',
  'Send',
  'Bookmark',
  'Save',
  'Continue',
] as const
export type ActionName = (typeof actionNames)[number]

// A single pen path, in the same 24-unit space as the surrounding Lucide icons.
// Detached strokes have their own moves until they meet the main line.
type Point = [x: number, y: number, radius?: number]
const xy = ([x, y]: Point) => Math.round(x * 100) / 100 + ' ' + Math.round(y * 100) / 100
function between(a: Point, b: Point, t: number): [number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
function stroke(...points: Point[]) {
  let d = 'M' + xy(points[0])
  for (let i = 1; i < points.length; i++) {
    const p = points[i],
      r = p[2]
    if (!r || i === points.length - 1) {
      d += 'L' + xy(p)
      continue
    }
    const tangent = (other: Point) => {
      const length = Math.hypot(other[0] - p[0], other[1] - p[1])
      return between(p, other, Math.min(other[2] ? 0.5 : 1, r / (length || 1)))
    }
    d += 'L' + xy(tangent(points[i - 1])) + 'Q' + xy(p) + ' ' + xy(tangent(points[i + 1]))
  }
  return d
}

function phase(t: number, start: number, end: number) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

export const confirmMs = 1020
export const restoreMs = 410

// Pull a loose end back along its original edges instead of collapsing the
// vertices toward the middle. The first point stays attached to the bar.
function trim(fraction: number, anchor: Point, ...points: Point[]) {
  if (fraction <= 0) return ''
  let prev = anchor
  const lengths = points.map((p) => {
    const length = Math.hypot(p[0] - prev[0], p[1] - prev[1])
    prev = p
    return length
  })
  let remaining = fraction * lengths.reduce((a, b) => a + b, 0)
  const chain = [anchor]
  for (let i = 0; i < points.length && remaining > 0; i++) {
    if (remaining < lengths[i]) {
      chain.push(between(chain[i], points[i], remaining / lengths[i]))
      break
    }
    chain.push(points[i])
    remaining -= lengths[i]
  }
  return stroke(...chain)
}

const center: Point = [12, 12]
const radians = Math.PI / 180
function polar(origin: Point, radius: number, degrees: number): Point {
  return [origin[0] + radius * Math.cos(degrees * radians), origin[1] + radius * Math.sin(degrees * radians)]
}

// Each icon keeps a real edge. The other strokes reel in along their tracks.
// That last edge winds up in the middle, ready to roll.
function windUp(name: ActionName, t: number, h: number) {
  const move = phase(t, 0.12, 1),
    keep = 1 - move
  const pull = 1 - phase(t, 0, 0.83)
  switch (name) {
    case 'Add': {
      const turn = 1.65 * h
      const angle = -90 - 90 * phase(t, 0.06, 0.91)
      const end = polar(center, 8, angle)
      const offset: Point = [end[0] + turn, end[1]]
      return stroke([4, 12 - turn], [20, 12 + turn]) + stroke(offset, [24 - offset[0], 24 - offset[1]])
    }
    case 'Continue': {
      const head: Point = [20 + h * 1.6, 12]
      const shaft = stroke([4 - h * 0.5, 12], head)
      const angle = 45 * pull
      return shaft + stroke(polar(head, 9.9, 180 + angle), head, polar(head, 9.9, 180 - angle))
    }
    case 'Download':
    case 'Upload': {
      const down = name === 'Download'
      const dy = (down ? 1 : -1) * 1.6 * h
      const y = 12 + (down ? 3 : -8) * keep + dy
      const arrow: Point = [12, y]
      const tip: Point = [12, y + (down ? -12 : 12) * keep]
      const wing = (down ? -5 : 5) * keep
      const base = 12 + 9 * keep
      const tray = stroke(
        [3 + move, base - 5 * pull],
        [3 + move, base, 3 * pull],
        [21 - move, base, 3 * pull],
        [21 - move, base - 5 * pull],
      )
      return tray + stroke(arrow, tip) + stroke([12 - 5 * keep, y + wing], arrow, [12 + 5 * keep, y + wing])
    }
    case 'Send': {
      const close = phase(t, 0, 0.54)
      const spin = phase(t, 0.25, 1)
      const pivot = between([15.5 + h, 8.5 - h], center, spin)
      const reach = 5.5 * Math.SQRT2 * (1 - spin) + 8 * spin
      const a = polar(pivot, reach, 135 + 45 * spin)
      const b = polar(pivot, reach, -45 + 45 * spin)
      const path = stroke(a, b)
      if (close === 1) return path
      const wing = (p: Point) => between(p, between(a, b, 0.25), close)
      return (
        path +
        stroke(a, between([3 + h, 10 - h], a, close), wing([10 + h, 7 - h]), b, wing([14 + h, 21 - h]), a)
      )
    }
    case 'Bookmark': {
      const x = 5 - move
      const top = 12 - (9 + h) * keep
      const notch: Point = [12, 17 - 2 * h]
      const edge = (sign: number) =>
        trim(
          1 - phase(t, 0, 0.86),
          [12 + sign * (5 + 3 * move), top],
          [12 + sign * (12 - x) - 0.7 * h, top, 2],
          [12 + sign * (12 - x) + 0.7 * h, 21 - h, 1.5],
          notch,
        )
      return stroke([7 - 3 * move, top], [17 + 3 * move, top]) + edge(-1) + edge(1)
    }
    case 'Save':
    case 'Copy': {
      const copy = name === 'Copy'
      const stack = phase(t, 0, 0.38)
      const lift = phase(t, 0.35, 1)
      const x = copy ? 9 + h - 3 * stack - 2 * lift : 3 + lift
      const y = copy ? 9 + h - 3 * stack : 3 + h
      const right = copy ? x + 12 + 4 * lift : 21 - lift
      const bottom = copy ? y + 12 - 6 * lift : 21 - 9 * lift
      const seam: Point = [(x + right) / 2, y]
      const left = 1 - phase(t, 0.38, 0.95),
        end = 1 - phase(t, 0.42, 1)
      const r = 2 * left,
        s = 2 * end
      const a: Point = [x + r, bottom],
        b: Point = [right - s, bottom]
      let path = stroke(a, b)
      path += trim(left, a, [x, bottom, r], [x, y, 2], seam)
      path += trim(
        end,
        b,
        [right, bottom, s],
        [right, y + (copy ? 0 : 5), 2],
        ...(copy ? [] : [[16, y, 1] as Point]),
        seam,
      )
      if (stack === 1) return path
      if (copy) {
        const backX = 2.5 + (x - 2.5) * stack,
          backY = 2.5 + (y - 2.5) * stack
        const reach = 12.5 - 7 * stack,
          lip = 2.5 * (1 - stack)
        return (
          path +
          stroke(
            [backX + lip, backY + reach],
            [backX, backY + reach, lip * 0.8],
            [backX, backY, 2],
            [backX + reach, backY, lip * 0.8],
            [backX + reach, backY + lip],
          )
        )
      }
      const slot = y + 5 * (1 - stack)
      const panel = bottom - 8 * (1 - stack)
      return (
        path +
        stroke([8, y], [8, slot], [15, slot], [15, y]) +
        stroke([7, bottom], [7, panel, 2 * (1 - stack)], [17, panel, 2 * (1 - stack)], [17, bottom])
      )
    }
  }
}

// Interpolate travelled angle or distance, matching velocities at each
// handoff. The tip leads the turn. The tail catches up just behind it.
function travel(t: number, from: number, to: number, a: number, b: number, v0: number, v1: number) {
  const x = Math.max(0, Math.min(1, (t - from) / (to - from)))
  const y = 1 - x
  return a + (b - a) * x * x * (3 - 2 * x) + (to - from) * x * y * (y * v0 - x * v1)
}

// Short, tangent-matched quadratics keep the curl round at any icon size.
// Angles decrease as the pen travels counterclockwise in screen space.
function arc(origin: Point, radius: number, tail: number, head: number, connected = false) {
  const count = Math.max(1, Math.ceil((tail - head) / 30 - 1e-10))
  const step = (head - tail) / count
  const control = radius / Math.cos((step * radians) / 2)
  let d = connected ? '' : 'M' + xy(polar(origin, radius, tail))
  for (let i = 1; i <= count; i++) {
    const angle = tail + step * i
    d += 'Q' + xy(polar(origin, control, angle - step / 2)) + ' ' + xy(polar(origin, radius, angle))
  }
  return d
}

const gathered = 0.21
const lineEnd = 0.26
const slowTail = 0.425
const loop = 0.565
const release = 0.63
const exit = 0.72
const tailEnd = 0.86
const origin: Point = [4, 12]
const knee: Point = [9.5, 17.5]
const finish: Point = [20, 6.5]
const check = stroke(origin, knee, finish)

// Measure along one track, with zero at the end of the horizontal line.
// A small bend takes the tip from that line onto the rim. Its center is
// exactly 5 units from the ring center, so the two arcs share a tangent.
const elbow: Point = [16, 9]
const bendRadius = 3
const ringRadius = 8
const joinAngle = -Math.atan2(3, 4) / radians
const bendLength = (90 - joinAngle) * bendRadius * radians
const onRing = (angle: number) => bendLength + (joinAngle - angle) * ringRadius * radians
const rimAngle = (distance: number) => joinAngle - (distance - bendLength) / (ringRadius * radians)
const bendAngle = (distance: number) => 90 - distance / (bendRadius * radians)

function trace(tail: number, head: number) {
  let d = tail < 0 ? stroke([elbow[0] + tail, 12], [elbow[0], 12]) : ''
  if (tail < bendLength) {
    d += arc(elbow, bendRadius, bendAngle(Math.max(0, tail)), bendAngle(Math.min(head, bendLength)), !!d)
  }
  if (head > bendLength) {
    d += arc(center, ringRadius, rimAngle(Math.max(tail, bendLength)), rimAngle(head), !!d)
  }
  return d
}

const lap = 2 * Math.PI * ringRadius
const seam = onRing(-98)
const rimSpeed = 55
const checkSpeed = 120
const peel = seam + rimSpeed * (release - loop)
const nineOClock = onRing(-180) + lap

function roll(t: number) {
  if (t <= lineEnd) {
    const wind = phase(t, gathered, lineEnd)
    return stroke([4 - wind, 12], [20 - 4 * wind, 12])
  }
  if (t < loop) {
    // The tip draws ahead. The trailing end keeps the same baseline
    // until it reaches the bend, then slows to let the circle close.
    const head = travel(t, lineEnd, loop, 0, seam + lap, 0, rimSpeed)
    const tail =
      t < slowTail
        ? travel(t, lineEnd, slowTail, 3 - elbow[0], seam - 3, 0, rimSpeed)
        : travel(t, slowTail, loop, seam - 3, seam, rimSpeed, rimSpeed)
    return trace(tail, head)
  }
  if (t < release) {
    const tail = seam + rimSpeed * (t - loop)
    return trace(tail, tail + lap)
  }
  const tail = travel(t, release, tailEnd, peel, nineOClock, rimSpeed, 0)
  if (t < exit) {
    const head = travel(t, release, exit, peel + lap, nineOClock, rimSpeed, checkSpeed)
    return trace(tail, head)
  }

  // At nine o'clock the pen leaves the orbit. Keep its tail travelling
  // on the rim while the tip draws the two legs of the check in order.
  const start = t < tailEnd ? trace(tail, nineOClock) : 'M' + xy(origin)
  const short = 5.5 * Math.SQRT2
  const long = Math.hypot(10.5, 11)
  const distance = travel(t, exit, 0.94, 0, short + long + 0.95, checkSpeed, 0) - 0.95 * phase(t, 0.94, 1)
  if (distance < short) return start + 'L' + xy(between(origin, knee, distance / short))
  return start + 'L' + xy(knee) + 'L' + xy(between(knee, finish, (distance - short) / long))
}

export function iconPaths(name: ActionName, t: number, hover: number) {
  if (t >= 1) return { path: check }
  if (t >= gathered) return { path: roll(t) }
  const gather = t / gathered
  return { path: windUp(name, gather, hover * (1 - phase(gather, 0, 0.65))) }
}

// After a completed confirmation, wind the long arm back to horizontal
// without replaying the orbit. A partial gesture can still retrace its steps.
export function restorePath(name: ActionName, t: number, hover: number) {
  if (t <= 0.5) return iconPaths(name, t * 2 * gathered, hover).path
  const lift = phase(t, 0.5, 1)
  const joint = between(origin, knee, lift)
  const angle = (Math.atan2(-11, 10.5) / radians) * lift
  const tip = polar(joint, 16 + (Math.hypot(10.5, 11) - 16) * lift, angle)
  const tail = between(joint, origin, phase(t, 0.58, 1))
  return stroke(tail, joint, tip)
}

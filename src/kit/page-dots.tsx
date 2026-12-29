import { webKeys } from './accessibility'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Animated, Easing, Platform, Text, View } from 'react-native'
import { useReducedMotion } from './transitions'
import { Tap, center, numeric, type UI, type Example } from './shared'

// Only the library preview advances on its own. A user choice always takes priority.
export function PageDotsExample({ u, p }: { u: UI; p: Example }) {
  const count = 5
  const [page, show] = useState(1)
  const direction = useRef(1)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!p.autoPlay || p.paused || reduced) return
    const handle = setTimeout(() => {
      if (page === 0 || page === count - 1) direction.current = page ? -1 : 1
      show(page + direction.current)
    }, 1350)
    return () => clearTimeout(handle)
  }, [page, p.paused, p.autoPlay, reduced])
  return (
    <Dots
      u={u}
      count={count}
      variant={u.v}
      index={page}
      select={(n) => {
        show(n)
        u.report(n)
      }}
    />
  )
}

export function Dots({
  u,
  index,
  count,
  select,
  variant = 0,
}: {
  u: UI
  index: number
  count: number
  select: (n: number) => void
  variant?: number
}) {
  const { m, c, text, label } = u
  const numbered = variant === 3
  const line = variant === 2
  const stretch = variant === 0
  const step = m.height
  const h = numbered ? step : Math.min(m.space(line ? 1 : 2), step * 0.32)
  const w = line || stretch ? Math.min(m.space(5), step - m.gap) : h
  const [position] = useState(() => new Animated.Value(index))
  const previous = useRef(index)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    const distance = Math.abs(previous.current - index)
    previous.current = index
    if (!distance || reduced) {
      position.setValue(index)
      return
    }
    const slide = Animated.timing(position, {
      toValue: index,
      duration: 355 + 45 * Math.min(distance - 1, 3),
      easing: Easing.bezier(0.25, 0.85, 0.22, 1),
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    })
    slide.start()
    return () => slide.stop()
  }, [index, position, reduced])
  const pages = Array.from({ length: count }, (_, i) => i)
  // Keep the native animation graph attached across taps and direction changes.
  const { travel, counter } = useMemo(() => {
    const translateX = Animated.multiply(position, step)
    const counter = numbered ? Animated.multiply(position, -step) : null
    if (!stretch) return { travel: [{ translateX }], counter }
    // Grow between centers and settle back into a pill at each stop.
    const scales = Array.from({ length: Math.max(2, 2 * count - 1) }, (_, i) => i / 2)
    const scaleX = position.interpolate({
      inputRange: scales,
      outputRange: scales.map((t) => (Number.isInteger(t) ? 1 : 1.65)),
      extrapolate: 'clamp',
    })
    return { travel: [{ translateX }, { scaleX }], counter }
  }, [step, position, count, stretch, numbered])
  function keys(event: KeyboardEvent, i: number) {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const next =
      event.key === 'ArrowRight'
        ? i + 1
        : event.key === 'ArrowLeft'
          ? i - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? count - 1
              : event.key === ' '
                ? i
                : null
    if (next === null) return
    event.preventDefault()
    event.stopPropagation()
    const to = Math.max(0, Math.min(next, count - 1))
    const row = event.currentTarget.parentElement
    ;(row?.children[to] as HTMLElement | undefined)?.focus()
    select(to)
  }
  return (
    <View
      accessibilityRole="toolbar"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center' }}
    >
      {pages.map((i) => (
        <Tap
          u={u}
          key={i}
          label={label + ' ' + (i + 1) + ' of ' + count}
          selected={i === index}
          act={() => select(i)}
          {...(Platform.OS === 'web'
            ? {
                tabIndex: i === index ? (0 as const) : (-1 as const),
                ...webKeys((e) => keys(e, i)),
              }
            : {})}
          style={{ width: step, height: step, backgroundColor: 'transparent' }}
        >
          {numbered ? (
            <Text style={[text(true, c.muted), numeric]}>{i + 1}</Text>
          ) : (
            <View
              style={{
                width: line ? w : h,
                height: h,
                borderRadius: m.corner(h),
                backgroundColor: c.track,
              }}
            />
          )}
        </Tap>
      ))}
      <Animated.View
        pointerEvents="none"
        aria-hidden={true}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          position: 'absolute',
          left: (step - w) / 2,
          top: (step - h) / 2,
          width: w,
          height: h,
          backgroundColor: c.accent,
          borderRadius: m.corner(h),
          overflow: 'hidden',
          transform: travel,
        }}
      >
        {counter && (
          // Slide a clipped copy in the opposite direction so the numerals never move.
          <Animated.View
            style={{
              flexDirection: 'row',
              width: step * count,
              transform: [{ translateX: counter }],
            }}
          >
            {pages.map((i) => (
              <View key={i} style={{ ...center, width: step, height: step }}>
                <Text style={[text(true, c.onAccent), numeric]}>{i + 1}</Text>
              </View>
            ))}
          </Animated.View>
        )}
      </Animated.View>
    </View>
  )
}

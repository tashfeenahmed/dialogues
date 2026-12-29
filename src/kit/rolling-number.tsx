import { useLayoutEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, Text, View, type TextStyle } from 'react-native'
import { useMotionValue, useReducedMotion } from './transitions'

export function formatCount(count: number) {
  return String(count).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const easing = Easing.bezier(0.3, 0.44, 0.24, 1)
function usePosition(from: number, to: number, duration = 270, reel = false) {
  const [position] = useState(() => new Animated.Value(from))
  const previous = useRef(from)
  const target = useRef(from)
  useLayoutEffect(() => {
    if (previous.current === to) return
    const delta = to - previous.current
    previous.current = to
    // Long price jumps should roll at most one revolution per digit.
    target.current += reel ? Math.sign(delta) * (Math.abs(delta) % 10 || 10) : delta
    // Start from the current presentation value so rapid taps and reversals stay continuous.
    const motion = Animated.timing(position, {
      toValue: target.current,
      duration,
      easing,
      isInteraction: false,
      useNativeDriver: Platform.OS !== 'web',
    })
    motion.start()
    return () => motion.stop()
  }, [position, to, duration, reel])
  return position
}
const strip = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0'
type WheelProps = {
  inline: boolean
  previous: number
  value: number
  place: number
  step: number
  style: TextStyle
}

function Wheel({ previous, value, place, step, style, inline }: WheelProps) {
  const divisor = 10 ** place
  const position = usePosition(
    Math.floor(previous / divisor),
    Math.floor(value / divisor),
    inline ? 460 + place * 36 : 270,
    inline,
  )
  const visible = useMotionValue(Number(!inline || !place || value >= divisor), false, 220)
  // The repeated zero at the end of each reel makes 9 ↔ 0 a one-step roll.
  const translateY = Animated.multiply(Animated.modulo(position, 10), -step)
  return (
    <Animated.Text
      accessible={false}
      selectable={false}
      style={[
        style,
        {
          height: 11 * step,
          flexShrink: 0,
          opacity: inline
            ? visible
            : place === 0
              ? 1
              : position.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ translateY }],
        },
      ]}
    >
      {place > 0 && Math.max(previous, value) < divisor * 10 ? '\u00a0' + strip.slice(1) : strip}
    </Animated.Text>
  )
}

function Reels({
  value,
  style,
  step,
  inline,
  separator,
  width,
}: {
  value: number
  style: TextStyle
  step: number
  inline: boolean
  separator: number
  width: number
}) {
  const last = useRef(value)
  const previous = last.current
  useLayoutEffect(() => {
    last.current = value
  }, [value])
  const digits = String(value).length
  const count = Math.max(inline ? 1 : 2, digits, String(previous).length)
  const position = usePosition(inline ? 0 : String(previous).length, inline ? 0 : digits)
  return (
    <Animated.View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        top: 0,
        left: 0,
        height: step,
        right: inline ? 0 : '50%',
        transform: inline ? undefined : [{ translateX: Animated.multiply(position, width / 2) }],
      }}
    >
      {Array.from({ length: count }, (_, place) => (
        <View
          key={place}
          style={{
            width,
            height: step,
            position: 'absolute',
            top: 0,
            right: place * width + Math.floor(place / 3) * separator,
          }}
        >
          {!!separator && place > 0 && place % 3 === 0 && value >= 10 ** place && (
            <Text style={[style, { position: 'absolute', left: width, width: separator }]}>,</Text>
          )}
          <Wheel inline={inline} value={value} previous={previous} place={place} step={step} style={style} />
        </View>
      ))}
    </Animated.View>
  )
}
export function RollingNumber({
  value,
  style,
  inline = false,
  grouped = false,
}: {
  value: number
  style: TextStyle
  inline?: boolean
  grouped?: boolean
}) {
  const reduced = useReducedMotion() || !Number.isSafeInteger(value) || value < 0
  const width = Math.ceil((style.fontSize ?? 14) * (inline ? 0.625 : 0.68))
  const separator = inline && grouped ? Math.ceil(width * 0.52) : 0
  const digits = String(value).length
  const span = useMotionValue(
    inline ? digits * width + Math.floor((digits - 1) / 3) * separator : 0,
    true,
    340,
  )
  const step = Math.ceil((style.lineHeight ?? 20) / 2) * 2
  const numeral: TextStyle = {
    ...style,
    lineHeight: step,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  }
  return (
    <Animated.View
      style={{
        minWidth: inline ? undefined : 45,
        width: inline && !reduced ? span : undefined,
        height: step,
        overflow: 'hidden',
        justifyContent: 'center',
      }}
    >
      <Text
        accessibilityLiveRegion={inline ? undefined : 'polite'}
        aria-live={inline ? undefined : 'polite'}
        style={[numeral, !reduced && { color: 'transparent' }]}
      >
        {grouped ? formatCount(value) : value}
      </Text>
      {!reduced && (
        <Reels
          inline={inline}
          separator={separator}
          width={width}
          value={value}
          step={step}
          style={numeral}
        />
      )}
    </Animated.View>
  )
}

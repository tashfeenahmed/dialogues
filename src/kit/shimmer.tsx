import { useMemo } from 'react'
import { Animated, Text } from 'react-native'
import { shimmerProfile, type ShimmerProps } from './shimmer-profile'
import { mix } from './catalog'
import { useCycle } from './cycle'

const segmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null

// Native text spans share one animated color timeline. Long text moves word by word to limit the
// number of spans. Never split a grapheme or hide the accessible name.
export function Shimmer({ s, dark, paused }: ShimmerProps) {
  const { base, high, stops, duration, style } = shimmerProfile(s, dark)
  const clock = useCycle(duration, paused, 0.42, false)
  const spans = useMemo(() => {
    const label = s.label || ' '
    const pieces =
      label.length > 48
        ? (label.match(/\S+\s*|\s+/g) ?? [label])
        : segmenter
          ? Array.from(segmenter.segment(label), (part) => part.segment)
          : Array.from(label)
    let start = 0
    return pieces.map((text) => {
      const x = (start + text.length / 2) / label.length
      start += text.length
      return { text, x }
    })
  }, [s.label])
  if (s.variant === 2)
    return (
      <Animated.Text
        style={{
          ...style,
          color: clock.interpolate({
            inputRange: [0, 0.25, 0.5, 0.75, 1],
            outputRange: [base, mix(base, high, 0.5), high, mix(base, high, 0.5), base],
          }),
        }}
      >
        {s.label}
      </Animated.Text>
    )
  const reversed = stops.slice().reverse()
  return (
    <Text accessibilityLabel={s.label} style={{ ...style, color: base }}>
      {spans.map(({ text, x }, i) => {
        return (
          <Animated.Text
            key={i}
            style={{
              color: clock.interpolate({
                inputRange: reversed.map((stop) => (1 + x - stop.at) / 2),
                outputRange: reversed.map((stop) => stop.color),
                extrapolate: 'clamp',
              }),
            }}
          >
            {text}
          </Animated.Text>
        )
      })}
    </Text>
  )
}

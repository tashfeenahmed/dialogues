import { Text, View } from 'react-native'
import { ProgressRing, PulseRings, Spinner, ThinkingDots } from './indicators'
import { Shimmer } from './shimmer'
import { useReducedMotion } from './transitions'
import { family } from './typography'
import { palette, type Settings } from './catalog'

const indicators = {
  dots: ThinkingDots,
  pulse: PulseRings,
  ring: ProgressRing,
  shimmer: Shimmer,
  spinner: Spinner,
}
export type MotionId = keyof typeof indicators
export const moves = (id: string): id is MotionId => Object.hasOwn(indicators, id)

export function Motion({
  id,
  s,
  paused,
  dark,
}: {
  id: MotionId
  s: Settings
  paused?: boolean
  dark: boolean
}) {
  const reduced = useReducedMotion()
  const Indicator = indicators[id]
  // The others describe their own progress.
  const loading = id === 'dots' || id === 'pulse'
  return (
    <View
      accessible={loading}
      accessibilityRole={loading ? 'progressbar' : undefined}
      accessibilityLabel={loading ? s.label || 'Loading' : undefined}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: '100%',
        gap: 8,
      }}
    >
      <Indicator s={s} dark={dark} paused={paused ?? reduced} />
      {s.showLabel && id !== 'shimmer' && (
        <Text
          aria-hidden
          style={{
            fontFamily: family(s.font, false),
            fontSize: (s.typeSize * s.scale) / 100,
            color: palette(dark, s.accent).muted,
            marginTop: 10,
          }}
        >
          {s.label}
        </Text>
      )}
    </View>
  )
}

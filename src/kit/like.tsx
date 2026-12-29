import { memo, useLayoutEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, Text, View } from 'react-native'
import { Heart } from 'lucide-react-native'
import { HoverPressable } from './interaction'
import { useTokens } from './elements'
import { useMotionValue, useReducedMotion } from './transitions'
import { mix, readable, hoverFill } from './colors'
import { RollingNumber, formatCount } from './rolling-number'
import { baseCount, trajectories, likeSurfaces } from './like-motion'
import { playLikeSound, prepareLikeSound } from './sounds'
import type { Example } from './shared'

const native = Platform.OS !== 'web'
const full = { position: 'absolute', top: 0, left: 0 } as const
const curve = (value: Animated.Value, inputRange: number[], outputRange: number[]) =>
  value.interpolate({ inputRange, outputRange, extrapolate: 'clamp' })

type FX = { clock: Animated.Value; variant: number; size: number; color: string; energy: number }

// The same timeline drives every particle. Only transforms and opacity
// change during a burst, so native runs it without a JS frame loop.
const Burst = memo(function Burst({ clock, variant, size, color, energy }: FX) {
  if (variant === 1 || variant === 3) {
    const echo = variant === 3
    return (
      <>
        {[0, echo ? 0.31 : 0.14].map((delay) => (
          <Animated.View
            key={delay}
            style={{
              ...full,
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: echo ? 0 : 1,
              borderColor: color,
              opacity: curve(clock, [delay, delay + 0.12, delay + 0.26, 1], [0, 0.65, 0.48, 0]),
              transform: [
                {
                  scale: curve(
                    clock,
                    [delay, delay + 0.2, delay + 0.43, 1],
                    [0.65, 1.37, 1.56 + energy * 0.005, 1.8 + energy * 0.011],
                  ),
                },
              ],
            }}
          >
            {echo && <Heart size={size} color={color} strokeWidth={0.9} />}
          </Animated.View>
        ))}
      </>
    )
  }
  const confetti = variant === 2
  const colors = [
    color,
    mix(color, '#FFC261', 0.68),
    mix(color, '#FFB9CD', 0.55),
    mix(color, '#9577FF', 0.72),
  ]
  return (
    <>
      {trajectories(confetti, size, energy).map(({ x, y, delay, spin, diameter: d }, i) => {
        const h = confetti && i % 3 !== 0 ? d * 2.15 : d
        const tint = confetti ? colors[i % 4] : i % 2 ? mix(color, '#FF98B2', 0.5) : color
        const dot = confetti || i % 2 === 1
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: (size - d) / 2,
              top: (size - h) / 2,
              width: d,
              height: h,
              borderRadius: d / 2,
              backgroundColor: dot ? tint : undefined,
              opacity: curve(clock, [delay, delay + 0.1, 0.5, 0.97], [0, 1, 1, 0]),
              transform: [
                { translateX: curve(clock, [delay, 0.32, 0.6, 1], [x * 0.1, x * 0.6, x * 0.91, x]) },
                {
                  translateY: curve(
                    clock,
                    [delay, 0.32, 0.6, 1],
                    [y * 0.1, y * 0.65, y * 0.92, y + size * (confetti ? 1.18 : 0.32)],
                  ),
                },
                { rotate: clock.interpolate({ inputRange: [0, 1], outputRange: ['0deg', spin + 'deg'] }) },
                { scale: curve(clock, [delay, 0.26, 0.48, 1], [0.1, 1.18, 1, 0.18]) },
              ],
            }}
          >
            {!dot && <Heart size={d} color={tint} fill={tint} strokeWidth={1.5} />}
          </Animated.View>
        )
      })}
    </>
  )
})

type HeartProps = Omit<FX, 'clock'> & {
  liked: boolean
  ink: string
  weight: number
  speed: number
  still: boolean
  poster: boolean
}
const Reaction = memo(function Reaction({ liked, ink, weight, speed, still, poster, ...effect }: HeartProps) {
  const { size, color, variant } = effect
  const rest = poster ? (variant === 2 ? 0.3 : 0.39) : 1
  const [clock] = useState(() => new Animated.Value(rest))
  const previous = useRef(liked)
  const [playing, play] = useState(false)
  const fill = useMotionValue(Number(liked), false, Math.round(120 / speed))
  useLayoutEffect(() => {
    const changed = previous.current !== liked
    previous.current = liked
    if (still || !changed || poster) {
      clock.setValue(rest)
      play(false)
      return
    }
    clock.setValue(0)
    play(liked)
    const anim = Animated.timing(clock, {
      toValue: 1,
      duration: Math.round((liked ? (variant === 3 ? 780 : 665) : 325) / speed),
      easing: Easing.linear,
      isInteraction: false,
      useNativeDriver: native,
    })
    anim.start(({ finished }) => {
      if (finished) play(false)
    })
    return () => anim.stop()
  }, [liked, still, poster, speed, variant, clock, rest])
  // A short anticipation, a snap outward and a damped landing. Undo
  // has its own softer recoil and never fires the celebration again.
  const scale = liked
    ? variant === 3
      ? curve(clock, [0, 0.07, 0.19, 0.32, 0.44, 0.56, 0.75, 1], [1, 0.86, 1.33, 0.97, 1.19, 0.98, 1.02, 1])
      : curve(clock, [0, 0.065, 0.17, 0.24, 0.37, 0.48, 0.64, 1], [1, 0.77, 1.37, 1.2, 0.94, 1.045, 1, 1])
    : curve(clock, [0, 0.21, 0.56, 0.78, 1], [1, 0.76, 1.055, 0.98, 1])
  const tilt = clock.interpolate({
    inputRange: [0, 0.08, 0.19, 0.38, 0.53, 1],
    outputRange: ['0deg', '-9deg', '8deg', '-3deg', '0deg', '0deg'],
  })
  return (
    <View style={{ width: size, height: size, overflow: 'visible' }}>
      {(playing || poster) && (
        <Burst {...effect} energy={poster ? Math.min(42, effect.energy) : effect.energy} clock={clock} />
      )}
      <Animated.View style={{ transform: [{ scale }, { rotate: liked ? tilt : '0deg' }] }}>
        <Animated.View style={{ opacity: Animated.subtract(1, fill) }}>
          <Heart size={size} strokeWidth={weight} color={ink} />
        </Animated.View>
        <Animated.View
          style={{
            ...full,
            opacity: fill,
            transform: [{ scale: fill.interpolate({ inputRange: [0, 1], outputRange: [0.58, 1] }) }],
          }}
        >
          <Heart size={size} strokeWidth={weight} fill={color} color={color} />
        </Animated.View>
      </Animated.View>
    </View>
  )
})

export function Like(p: Example) {
  const { s, dark = false, poster = false } = p
  const { c, m, text } = useTokens({ tokens: s, dark, nativeSize: p.nativeSize })
  const [local, set] = useState(false)
  const liked = poster || (p.liked ?? local)
  const reduced = useReducedMotion()
  const count = baseCount(s.count) + Number(liked)
  const show = s.showCount !== false
  const volume = Math.min(1, Math.max(0, (s.volume ?? 65) / 100))
  const audible = !poster && s.sound !== false && volume > 0
  const surface = s.surface === 'Auto' ? likeSurfaces[s.variant + 1] : s.surface
  const plain = surface === 'Plain',
    outline = surface === 'Outline',
    solid = surface === 'Solid'
  const rose = s.rose !== false
  const accent = rose ? (dark ? '#FF5778' : '#EB2558') : c.accent
  const base = solid ? c.text : plain || outline ? c.bg : c.raised
  const bg = liked && !solid && !plain ? mix(base, accent, dark ? 0.14 : 0.085) : base
  const ink = solid ? c.bg : c.text
  const color = readable(accent, solid ? !dark : dark, 3.2, bg)
  const size = Math.round(Math.max(m.icon, m.type * 1.35))
  const label = s.label.trim() || 'Like'
  const value = formatCount(count)
  const numeral = { ...text(true, ink), fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  function toggle() {
    const next = !liked
    if (p.liked === undefined) set(next)
    p.onLikedChange?.(next)
    p.onAction?.(next)
    if (audible) (p.onLikeSound ?? playLikeSound)(next, volume)
  }
  return (
    <HoverPressable
      accessibilityRole="button"
      accessibilityLabel={show ? label + ', ' + value + (count === 1 ? ' like' : ' likes') : label}
      aria-pressed={liked}
      accessibilityLiveRegion="polite"
      hitSlop={m.hitSlop(m.height, show ? undefined : m.height)}
      android_disableSound
      onPressIn={() => {
        if (audible && (!p.onLikeSound || p.onLikeSound === playLikeSound)) prepareLikeSound()
      }}
      onPress={toggle}
      hoverStyle={{ backgroundColor: hoverFill(bg, ink) }}
      style={({ pressed }) => ({
        height: m.height,
        width: show ? undefined : m.height,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: m.gap,
        paddingHorizontal: show ? m.endInset(m.inset) : 0,
        borderRadius: m.actionRadius,
        borderWidth: 1,
        borderColor: outline ? (liked ? color : c.fieldHover) : 'transparent',
        backgroundColor: plain ? 'transparent' : bg,
        boxShadow: pressed || plain || outline ? undefined : c.actionShadow,
        transform: [{ scale: pressed && !reduced ? 0.95 : 1 }],
        overflow: 'visible',
      })}
    >
      <View
        aria-hidden
        style={{ pointerEvents: 'none', flexDirection: 'row', alignItems: 'center', gap: m.gap }}
      >
        <Reaction
          variant={s.variant}
          energy={s.energy}
          size={size}
          weight={s.weight + 0.15}
          color={color}
          speed={Math.max(0.1, s.speed)}
          liked={liked}
          ink={ink}
          poster={poster}
          still={reduced || !!p.paused}
        />
        {show &&
          (poster || reduced || p.paused ? (
            <Text style={numeral}>{value}</Text>
          ) : (
            <RollingNumber inline grouped value={count} style={numeral} />
          ))}
      </View>
    </HoverPressable>
  )
}

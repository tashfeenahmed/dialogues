import { memo, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Animated, AppState, Easing, Platform, View } from 'react-native'
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg'
import { type AgentShape, agentShapes, agentPaint, agentPaints } from './agent-styles'
import { mix } from './colors'
import { useReducedMotion } from './transitions'
import { HoverPressable } from './interaction'
import { bodies } from './agent-geometry'
import { jumpDuration, jumpTimes, jumpTracks } from './agent-motion'
import { LightingSheet } from './lighting-sheet'

// The underlying pigment is live, while the much costlier surface lighting
// is shared by every size, color and instance of a shape.
const Body = memo(function Body({
  shape,
  color,
  size,
}: Pick<FaceProps, 'shape' | 'size'> & { color: string }) {
  const tile = agentShapes.indexOf(shape)
  const key = 'clay' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const shadow = agentPaints.find(([, hex]) => hex === color.toUpperCase())?.[2] ?? mix(color, '#100D38', 0.4)
  return (
    <View style={{ width: size, height: size, overflow: 'hidden' }} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={key} cx="39%" cy="28%" r="80%">
            <Stop offset="0" stopColor={color} />
            <Stop offset="0.46" stopColor={color} />
            <Stop offset="1" stopColor={shadow} />
          </RadialGradient>
        </Defs>
        <Path d={bodies[shape].path} fill={'url(#' + key + ')'} />
      </Svg>
      <LightingSheet
        style={{
          position: 'absolute',
          width: size * 4,
          height: size * 2,
          top: -Math.floor(tile / 4) * size,
          left: -(tile % 4) * size,
        }}
      />
    </View>
  )
})

const driver = { isInteraction: false, useNativeDriver: Platform.OS !== 'web' }

// Rest between gestures. Even in a long list there is no per-frame React work.
function useExpression(speed: number) {
  const [lid] = useState(() => new Animated.Value(1))
  const [look] = useState(() => new Animated.Value(0))
  useEffect(() => {
    const blink = Animated.sequence([
      Animated.timing(lid, { ...driver, toValue: 0.06, duration: 78 }),
      Animated.timing(lid, { ...driver, toValue: 1, duration: 118 }),
    ])
    const glance = (toValue: number) =>
      Animated.timing(look, {
        ...driver,
        toValue,
        duration: 340,
        easing: Easing.inOut(Easing.ease),
      })
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(1800 / speed),
        glance(-1),
        Animated.delay(570 / speed),
        blink,
        glance(0),
        Animated.delay(2680 / speed),
        glance(0.7),
        Animated.delay(780 / speed),
        glance(0),
        Animated.delay(950 / speed),
        blink,
      ]),
    )
    function stop() {
      loop.stop()
      lid.setValue(1)
      look.setValue(0)
    }
    function resume() {
      loop.reset()
      loop.start()
    }
    if (AppState.currentState !== 'background') resume()
    const subscription = AppState.addEventListener('change', (state) =>
      state === 'active' ? resume() : stop(),
    )
    return () => {
      subscription.remove()
      stop()
    }
  }, [speed, lid, look])
  return { lid, look }
}

type FaceProps = {
  shape: AgentShape
  size: number
  color?: string
  label?: string
  interactive?: boolean
  paused?: boolean
  speed?: number
}
export const AgentFace = memo(function AgentFace({
  shape,
  size,
  color,
  label,
  interactive = false,
  paused = !interactive,
  speed = 1,
}: FaceProps) {
  const reduced = useReducedMotion()
  const [x, y] = bodies[shape].face
  const pigment = agentPaint(agentShapes.indexOf(shape), color)
  const eyes = { size, x, y }
  const still = paused || reduced
  const face = (
    <>
      <Body shape={shape} color={pigment} size={size} />
      {still ? <Eyes {...eyes} /> : <AnimatedEyes {...eyes} speed={speed} />}
    </>
  )
  if (interactive && !still) {
    return (
      <JumpButton label={label || shape} shape={shape} size={size} speed={speed}>
        {face}
      </JumpButton>
    )
  }
  return (
    <View
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      aria-hidden={!label}
      style={{ width: size, height: size, flexShrink: 0 }}
    >
      {face}
    </View>
  )
})

function JumpButton({
  label,
  shape,
  size,
  speed,
  children,
}: Required<Pick<FaceProps, 'label' | 'shape' | 'size' | 'speed'>> & { children: ReactNode }) {
  const [clock] = useState(() => new Animated.Value(0))
  const pending = useRef(0)
  useEffect(() => () => clock.stopAnimation(), [clock])
  // Coalesce rapid taps into one follow-up turn without snapping back midair.
  function jump() {
    if (pending.current) {
      pending.current = 2
      return
    }
    pending.current = 1
    clock.setValue(0)
    Animated.timing(clock, {
      ...driver,
      toValue: jumpDuration,
      duration: jumpDuration / Math.max(0.8, Math.min(1.3, speed)),
      easing: Easing.linear,
    }).start(({ finished }) => {
      const again = finished && pending.current === 2
      pending.current = 0
      if (again) jump()
    })
  }
  const transform = useMemo(() => {
    const direction = agentShapes.indexOf(shape) % 2 ? -1 : 1
    const tracks = jumpTracks(size, direction)
    return [
      { translateY: clock.interpolate({ inputRange: jumpTimes, outputRange: tracks.translateY }) },
      { rotate: clock.interpolate({ inputRange: jumpTimes, outputRange: tracks.rotate }) },
      { scaleX: clock.interpolate({ inputRange: jumpTimes, outputRange: tracks.scaleX }) },
      { scaleY: clock.interpolate({ inputRange: jumpTimes, outputRange: tracks.scaleY }) },
    ]
  }, [clock, shape, size])
  // A circular keyboard outline would cross the outer lobes of the wider shapes.
  const radius = shape === 'Clover' ? 0.26 : shape === 'Pebble' || shape === 'Oval' ? 0.5 : 0.38
  return (
    <HoverPressable
      accessibilityRole="button"
      accessibilityLabel={'Make ' + label + ' jump and spin'}
      onPress={jump}
      hitSlop={Math.max(0, (44 - size) / 2)}
      style={{ width: size, height: size, borderRadius: size * radius, flexShrink: 0 }}
      hoverStyle={{ transform: [{ scale: 1.04 }] }}
    >
      <Animated.View pointerEvents="none" style={{ width: size, height: size, transform }}>
        {children}
      </Animated.View>
    </HoverPressable>
  )
}

type EyeProps = { size: number; x: number; y: number }

// Keep still faces on one layer. During a glance only the pupils travel.
function Eyes({ size, x, y, layer = 'both' }: EyeProps & { layer?: 'whites' | 'pupils' | 'both' }) {
  // Give the pupils a little extra weight at list and icon sizes.
  const radius = size < 40 ? 5.75 : 5
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ position: 'absolute' }}
      pointerEvents="none"
    >
      {layer !== 'pupils' && (
        <>
          <Ellipse cx={x - 13} cy={y} rx={10} ry={11.25} fill="#FFFFFF" />
          <Ellipse cx={x + 13} cy={y} rx={10} ry={11.25} fill="#FFFFFF" />
        </>
      )}
      {layer !== 'whites' && (
        <>
          <Circle cx={x - 12.5} cy={y} r={radius} fill="#0B0B0D" />
          <Circle cx={x + 12.5} cy={y} r={radius} fill="#0B0B0D" />
        </>
      )}
    </Svg>
  )
}

function AnimatedEyes({ size, speed, x, y }: EyeProps & { speed: number }) {
  const { lid, look } = useExpression(speed)
  const offset = look.interpolate({ inputRange: [-1, 1], outputRange: [-0.025 * size, 0.025 * size] })
  return (
    <Animated.View
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        top: ((y - 50) * size) / 100,
        width: size,
        height: size,
        transform: [{ scaleY: lid }],
      }}
    >
      <Eyes x={x} y={50} size={size} layer="whites" />
      <Animated.View style={{ width: size, height: size, transform: [{ translateX: offset }] }}>
        <Eyes x={x} y={50} size={size} layer="pupils" />
      </Animated.View>
    </Animated.View>
  )
}

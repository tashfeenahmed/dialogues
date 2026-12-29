import type { ViewRef } from './refs'
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  Animated,
  LayoutAnimation,
  AccessibilityInfo,
  Easing,
  Platform,
  View,
  type ViewStyle,
} from 'react-native'

import { focusRegion } from './accessibility'
import { usePointerHover } from './interaction'

// One preference subscription for the entire kit, including all gallery previews.
const media =
  Platform.OS === 'web' && typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null
let reduced = media?.matches ?? true
const listeners = new Set<() => void>()
let detach: (() => void) | undefined
function update(next: boolean) {
  if (next === reduced) return
  reduced = next
  listeners.forEach((fn) => fn())
}
function subscribe(fn: () => void) {
  listeners.add(fn)
  if (listeners.size === 1) {
    if (media) {
      const read = () => update(media.matches)
      media.addEventListener('change', read)
      read()
      detach = () => media.removeEventListener('change', read)
    } else {
      let pending = true
      const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (next) => {
        pending = false
        update(next)
      })
      AccessibilityInfo.isReduceMotionEnabled().then((next) => pending && update(next))
      detach = () => {
        pending = false
        sub?.remove()
      }
    }
  }
  return () => {
    listeners.delete(fn)
    if (!listeners.size) detach?.()
  }
}
const snapshot = () => reduced
const serverSnapshot = () => true
export const useReducedMotion = () => useSyncExternalStore(subscribe, snapshot, serverSnapshot)

const easing = Easing.bezier(0.23, 1, 0.32, 1)
// Slight overshoot for surfaces. Exit quickly and never spring opacity.
export function springIn(value: Animated.Value, toValue = 1, speed = 1) {
  return Animated.spring(value, {
    toValue,
    stiffness: 360 * speed * speed,
    damping: 21 * speed,
    mass: 0.9,
    isInteraction: false,
    useNativeDriver: Platform.OS !== 'web',
  })
}
export function useProgress(
  open: boolean,
  layout = false,
  onRest?: () => void,
  duration = 170,
  bounce = false,
) {
  return useMotionValue(Number(open), layout, duration, onRest, open && bounce)
}

// Transform-only motion can run on the native thread. Width and height use the layout driver.
export function useMotionValue(
  target: number,
  layout = false,
  duration = 210,
  onRest?: () => void,
  bounce = false,
) {
  const [progress] = useState(() => new Animated.Value(target))
  const reducedMotion = useReducedMotion()
  const finish = useRef(onRest)
  useLayoutEffect(() => {
    finish.current = onRest
  })
  const previous = useRef(target)
  useLayoutEffect(() => {
    const changed = previous.current !== target
    previous.current = target
    if (reducedMotion || !changed) {
      progress.setValue(target)
      finish.current?.()
      return
    }
    const animation =
      bounce && !layout
        ? springIn(progress)
        : Animated.timing(progress, {
            toValue: target,
            duration,
            easing,
            isInteraction: false,
            useNativeDriver: !layout && Platform.OS !== 'web',
          })
    animation.start(({ finished }) => {
      if (finished) finish.current?.()
    })
    return () => animation.stop()
  }, [target, progress, layout, reducedMotion, duration, bounce])
  return progress
}

export function Pop({ active, children }: { active: boolean; children: ReactNode }) {
  const progress = useProgress(active)
  return (
    <Animated.View
      style={{
        transform: [{ scale: progress.interpolate({ inputRange: [0, 0.65, 1], outputRange: [1, 1.14, 1] }) }],
      }}
    >
      {children}
    </Animated.View>
  )
}

// Measure intrinsic content, including wrapping text, instead of guessing an expanded height.
export function Disclosure({
  open,
  gap = 0,
  collapse = true,
  children,
}: {
  open: boolean
  gap?: number
  collapse?: boolean
  children: ReactNode
}) {
  const [mounted, mount] = useState(open)
  const [height, measure] = useState<number | undefined>(open ? undefined : 0)
  const previous = useRef(children)
  useLayoutEffect(() => {
    if (open) previous.current = children
  }, [open, children])
  const progress = useProgress(
    open,
    collapse,
    () => {
      if (!open) mount(false)
    },
    190,
  )
  useLayoutEffect(() => {
    if (open) mount(true)
  }, [open])
  if (!open && !mounted) return null
  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      aria-hidden={!open}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={{
        overflow: 'hidden',
        opacity: progress,
        height:
          !collapse || height === undefined
            ? undefined
            : progress.interpolate({ inputRange: [0, 1], outputRange: [0, height] }),
      }}
    >
      {collapse ? (
        <View
          style={{ flexShrink: 0, paddingTop: gap }}
          onLayout={(e) => measure(e.nativeEvent.layout.height)}
        >
          {open ? children : previous.current}
        </View>
      ) : open ? (
        children
      ) : (
        previous.current
      )}
    </Animated.View>
  )
}

// Keep the outgoing panel alive until it fades, then reveal its replacement.
// A quick reversal cancels the running timing animation at its current value.
export function Swap({
  identity,
  fade = false,
  slide,
  children,
  style,
  hoverStyle,
}: {
  hoverStyle?: ViewStyle
  /** Cross-fade content in place, easing any difference in measured height. */
  fade?: boolean
  /** Signed travel. Positive values exit right and enter from the left. */
  slide?: number
  identity: string | boolean
  children: ReactNode
  style?: ViewStyle
}) {
  const { hovered, events } = usePointerHover(!hoverStyle)
  const [shown, show] = useState(identity)
  const oldHeight = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const previous = useRef(children)
  const frame = useRef<ViewRef>(null)
  const restoreFocus = useRef(false)
  const current = shown === identity
  useLayoutEffect(() => {
    if (!current) return
    previous.current = children
    if (oldHeight.current !== null) {
      const start = oldHeight.current
      oldHeight.current = null
      const node = frame.current as unknown as HTMLElement | null
      if (!reduced && node?.animate && Math.abs(start - node.offsetHeight) > 1) {
        node.animate(
          [
            { height: start + 'px', overflow: 'hidden' },
            { height: node.offsetHeight + 'px', overflow: 'hidden' },
          ],
          { duration: 170, easing: 'cubic-bezier(0.23,1,0.32,1)' },
        )
      }
    }
    // Keep keyboard users in the example when the action they used is removed.
    // Leave focus alone if the user moved on during the exit animation.
    if (restoreFocus.current) {
      restoreFocus.current = false
      if (document.activeElement === document.body) {
        const node = frame.current as unknown as HTMLElement | null
        const next = node?.querySelector<HTMLElement>(
          'input:not(:disabled), textarea:not(:disabled), [tabindex="0"]:not(:disabled)',
        )
        if (next) next.focus()
        else if (node) focusRegion(node)
      }
    }
  }, [children, current, reduced])
  const opacity = useProgress(
    current,
    false,
    () => {
      if (!current) {
        const node = frame.current as unknown as HTMLElement | null
        restoreFocus.current = Platform.OS === 'web' && !!node?.contains(document.activeElement)
        if (fade && !reduced) {
          if (Platform.OS === 'web') oldHeight.current = node?.offsetHeight ?? null
          else LayoutAnimation.configureNext({ duration: 170, update: { type: 'easeOut' } })
        }
        show(identity)
      }
    },
    fade ? (current ? 145 : 80) : slide ? (current ? 260 : 125) : 90,
    !slide && !fade,
  )
  return (
    <Animated.View
      ref={frame}
      {...(hoverStyle ? events : {})}
      pointerEvents={current ? 'auto' : 'none'}
      style={[
        style,
        hovered && hoverStyle,
        {
          opacity: opacity.interpolate({ inputRange: [0, 0.9], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: fade
            ? undefined
            : slide
              ? [
                  {
                    translateX: opacity.interpolate({
                      inputRange: [0, 1],
                      outputRange: [current ? -slide : slide, 0],
                    }),
                  },
                ]
              : [
                  { translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
                  { scale: opacity.interpolate({ inputRange: [0, 1], outputRange: [0.972, 1] }) },
                ],
        },
      ]}
    >
      {current ? children : previous.current}
    </Animated.View>
  )
}

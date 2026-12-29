import { useEffect, useState } from 'react'
import { Animated, AppState, Easing, Platform } from 'react-native'

// One clock per indicator. Resume at the same phase on pause, foreground and speed changes.
// Text colors inside a sentence have no native view of their own, so they need the JS driver.
export function useCycle(
  duration: number,
  paused: boolean,
  still = 0.36,
  useNativeDriver = Platform.OS !== 'web',
) {
  const [clock] = useState(() => new Animated.Value(still))
  useEffect(() => {
    if (paused) return
    let disposed = false
    const play = (from: number) => {
      if (disposed || AppState.currentState === 'background') return
      if (from >= 1) {
        clock.setValue(0)
        from = 0
      }
      Animated.timing(clock, {
        toValue: 1,
        duration: (1 - from) * duration,
        easing: Easing.linear,
        useNativeDriver,
        isInteraction: false,
      }).start(({ finished }) => {
        if (finished && !disposed) play(1)
      })
    }
    const resume = () => clock.stopAnimation(play)
    const sub = AppState.addEventListener('change', (state) =>
      state === 'active' ? resume() : clock.stopAnimation(),
    )
    resume()
    return () => {
      disposed = true
      sub.remove()
      clock.stopAnimation()
    }
  }, [clock, duration, paused, useNativeDriver])
  return clock
}

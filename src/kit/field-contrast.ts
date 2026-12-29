import { useSyncExternalStore } from 'react'
import { AccessibilityInfo, Platform } from 'react-native'

// Gallery cards share one system subscription, even when many fields are visible.
const media =
  Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-contrast: more), (forced-colors: active)')
    : null
let more = media?.matches ?? false
const listeners = new Set<() => void>()
function update(next: boolean) {
  if (more === next) return
  more = next
  listeners.forEach((fn) => fn())
}
function watch() {
  if (media) {
    const read = () => update(media.matches)
    media.addEventListener('change', read)
    read()
    return () => media.removeEventListener('change', read)
  }
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return
  const ios = Platform.OS === 'ios'
  let pending = true
  const subscription = AccessibilityInfo.addEventListener(
    ios ? 'darkerSystemColorsChanged' : 'highTextContrastChanged',
    (value) => {
      pending = false
      update(value)
    },
  )
  const initial = ios
    ? AccessibilityInfo.isDarkerSystemColorsEnabled()
    : AccessibilityInfo.isHighTextContrastEnabled()
  // Older native runtimes may expose the JS API without the platform method.
  initial.then(
    (enabled) => {
      if (pending) update(enabled)
    },
    () => {
      if (pending) update(false)
    },
  )
  return () => {
    pending = false
    subscription.remove()
  }
}
let detach: (() => void) | undefined
function subscribe(fn: () => void) {
  listeners.add(fn)
  if (listeners.size === 1) detach = watch()
  return () => {
    listeners.delete(fn)
    if (!listeners.size) detach?.()
  }
}
const snapshot = () => more
const serverSnapshot = () => false
export const useFieldContrast = () => useSyncExternalStore(subscribe, snapshot, serverSnapshot)

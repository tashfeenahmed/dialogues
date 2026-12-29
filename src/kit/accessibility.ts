import { Platform } from 'react-native'
import type { KeyboardEvent, AriaAttributes, AriaRole } from 'react'

// react-native-svg forwards unknown attributes to the browser's <svg>.
export const decorativeSvg =
  Platform.OS === 'web'
    ? ({ 'aria-hidden': true } as const)
    : ({ 'aria-hidden': true, accessible: false } as const)

// Keep DOM relationships out of native views. Native semantics use the
// accessibility* props on the control itself.
export function webAria(props: AriaAttributes & { role?: AriaRole; tabIndex?: number }) {
  return Platform.OS === 'web' ? (props as {}) : {}
}

// React Native types have no keyboard events. Only the web version uses these handlers.
export function webKeys(onKeyDown: (event: KeyboardEvent<HTMLElement>) => void) {
  return Platform.OS === 'web' ? ({ onKeyDown } as {}) : {}
}

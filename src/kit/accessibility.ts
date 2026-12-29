import { Platform } from 'react-native'
import { type KeyboardEvent, type AriaAttributes, type AriaRole } from 'react'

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

// Keep a field focused after Enter. React Native Web still reads the older name of this setting.
export const keepFocus: { submitBehavior: 'submit' } = Object.assign(
  { submitBehavior: 'submit' as const },
  { blurOnSubmit: false },
)

// Move focus to a part of the page that is not a control. The next Tab continues from there.
export function focusRegion(node: HTMLElement) {
  if (!node.hasAttribute('tabindex')) {
    node.tabIndex = -1
    node.style.outline = 'none'
    node.addEventListener('blur', () => node.removeAttribute('tabindex'), { once: true })
  }
  node.focus({ preventScroll: true })
}

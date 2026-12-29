import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Platform, Pressable, type ViewProps, type ViewStyle } from 'react-native'

// Only interpolate paint. Layout and the selection/press animations keep
// their own timing. The app turns off transitions for reduced motion.
export const paintTransition =
  Platform.OS === 'web'
    ? ({
        transitionProperty: 'background-color, border-color, box-shadow, color',
        transitionDuration: '130ms',
        transitionTimingFunction: 'ease-out',
      } as ViewStyle)
    : {}

const pressableTransition =
  Platform.OS === 'web'
    ? ({
        ...paintTransition,
        transitionProperty: 'background-color, border-color, box-shadow, color, transform, opacity',
      } as ViewStyle)
    : {}

// A selected control may invert both foreground and fill. Switch them together
// so a light label never lingers on a light surface during the transition.
const toggleTransition =
  Platform.OS === 'web'
    ? ({
        ...pressableTransition,
        transitionProperty: 'border-color, box-shadow, transform, opacity',
      } as ViewStyle)
    : {}

// A field or slider is already interactive. Watch its bounds without
// wrapping the native input in another button or taking pointer capture.
export function usePointerHover(disabled = false) {
  const [inside, setInside] = useState(false)
  const events: Pick<ViewProps, 'onPointerEnter' | 'onPointerLeave' | 'onPointerCancel'> = {
    onPointerEnter: (e) => setInside(!disabled && e.nativeEvent.pointerType !== 'touch'),
    onPointerLeave: () => setInside(false),
    onPointerCancel: () => setInside(false),
  }
  return { hovered: inside && !disabled, events }
}

type Props = Omit<ComponentProps<typeof Pressable>, 'children'> & {
  'aria-pressed'?: boolean
  hoverStyle?: ViewStyle
  children: ReactNode | ((state: { hovered: boolean; pressed: boolean }) => ReactNode)
}

// Keep feedback local to the target, including when a pointer is attached
// to a native device. Forward the real pressable ref for keyboard navigation.
export function HoverPressable({
  hoverStyle,
  style,
  children,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  ...props
}: Props) {
  const [inside, setInside] = useState(false)
  const [focus, setFocus] = useState(false)
  const node = useRef<HTMLElement>(null)
  const hovered = inside && !props.disabled
  // A browser drops the focus of a button that turns off after its own press. Such a button stays in
  // place for the keyboard, does nothing and tells screen readers that it is off.
  const held = Platform.OS === 'web' && !!props.disabled && focus
  useLayoutEffect(() => {
    if (!held) return
    const element = node.current
    element?.setAttribute('aria-disabled', 'true')
    return () => element?.removeAttribute('aria-disabled')
  }, [held])
  return (
    <Pressable
      {...props}
      {...(held ? { disabled: false, onPress: undefined, onLongPress: undefined } : {})}
      onFocus={(event) => {
        node.current = event.currentTarget as unknown as HTMLElement
        setFocus(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setFocus(false)
        onBlur?.(event)
      }}
      accessibilityState={
        Platform.OS === 'web'
          ? props.accessibilityState
          : {
              ...(props['aria-pressed'] !== undefined && { selected: props['aria-pressed'] }),
              ...props.accessibilityState,
            }
      }
      onHoverIn={(event) => {
        setInside(true)
        onHoverIn?.(event)
      }}
      onHoverOut={(event) => {
        setInside(false)
        onHoverOut?.(event)
      }}
      style={(state) => [
        props['aria-pressed'] === undefined ? pressableTransition : toggleTransition,
        typeof style === 'function' ? style(state) : style,
        hovered && !state.pressed && hoverStyle,
        held && { cursor: 'auto' },
      ]}
    >
      {typeof children === 'function' ? ({ pressed }) => children({ hovered, pressed }) : children}
    </Pressable>
  )
}

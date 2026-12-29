import { webKeys } from './accessibility'
import { HoverPressable, paintTransition, usePointerHover } from './interaction'
import { hoverFill } from './colors'
import { Animated, Text, View, Platform } from 'react-native'
import { Check } from 'lucide-react-native'
import { useTokens } from './elements'
import { contrast, type Foundation } from './catalog'
import { useProgress } from './transitions'
import { SliderInput } from './slider-input'

// React Native Web handles Enter on but only maps Space for button roles.
export function checkableKeys(toggle: () => void) {
  return webKeys((e) => {
    if (e.key !== ' ') return
    e.preventDefault()
    if (!e.repeat) toggle()
  })
}

type ControlProps<T> = {
  tokens: Foundation
  dark?: boolean
  label: string
  variant?: number
  disabled?: boolean
  value: T
  onChange: (value: T) => void
}

export function Checkbox(props: ControlProps<boolean>) {
  return <Toggle {...props} kind="checkbox" />
}
export function Switch(props: ControlProps<boolean> & { alignEnd?: boolean; hideLabel?: boolean }) {
  return <Toggle {...props} kind="switch" />
}

function Toggle(
  props: ControlProps<boolean> & { kind: 'switch' | 'checkbox'; alignEnd?: boolean; hideLabel?: boolean },
) {
  const { kind, label, variant: v = 0, value, disabled = false, onChange, tokens } = props
  const { c, m, text } = useTokens(props)
  const progress = useProgress(value, false, undefined, 145)
  const sw = kind === 'switch'
  const h = sw ? Math.round((v === 1 ? 18 : 20) * m.scale) : m.icon
  const w = sw ? Math.round((v === 3 ? 42 : v === 1 ? 30 : 36) * m.scale) : h
  const round = m.corner(h, sw ? Math.min(h * 0.36, m.radius) : Math.min(h * 0.32, m.radius))
  // A soft checkbox is a selectable tile. Keep its label leading, even in a two-column group.
  const tile = !sw && v === 3
  const labelFirst = sw || tile
  const fill = tile && !value ? c.soft : c.tint
  const outlined = v === 2
  const tinted = !sw && v === 1
  const ink = outlined || tinted ? c.accentText : c.onAccent
  // The resting thumb is light in the light theme, so the switch does not read as on.
  const rest = props.dark ? contrast(c.track) : c.surface
  const toggle = () => {
    if (!disabled) onChange(!value)
  }
  const labelNode = !props.hideLabel && <Text style={[text(true), { flexShrink: 1 }]}>{label}</Text>
  return (
    <HoverPressable
      accessibilityLabel={Platform.OS === 'web' && !props.hideLabel ? undefined : label}
      accessibilityRole={kind}
      hoverStyle={{
        backgroundColor: v === 3 ? hoverFill(fill, c.text) : c.text + '10',
        ...(outlined && { borderColor: c.text }),
      }}
      aria-checked={value}
      {...checkableKeys(toggle)}
      disabled={disabled}
      onPress={toggle}
      hitSlop={m.hitSlop(tile ? m.tileHeight : props.alignEnd ? m.height : m.line + 2 * m.gap)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        // Aligned switches borrow the panel gutter for hover and focus without
        // pushing either the label or the track off the panel's text edges.
        maxWidth: props.alignEnd ? undefined : '100%',
        marginHorizontal: props.alignEnd ? -m.inset : undefined,
        minHeight: tile ? m.tileHeight : props.alignEnd ? m.height : undefined,
        justifyContent: tile || props.alignEnd ? 'space-between' : undefined,
        gap: m.gap,
        paddingVertical: m.gap,
        paddingHorizontal: tile ? m.spacing.inset : m.inset,
        borderRadius: tile ? m.tileRadius : m.radius,
        borderColor: c.outline,
        borderWidth: v === 2 ? 1 : 0,
        backgroundColor: v === 3 ? fill : 'transparent',
        opacity: disabled ? 0.48 : pressed ? 0.8 : 1,
      })}
    >
      {labelFirst && labelNode}
      <View
        style={{
          width: w,
          height: h,
          borderRadius: round,
          backgroundColor: sw && !outlined ? c.track : c.surface,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: round,
            borderColor: c.outline,
            borderWidth: 1,
          }}
        />
        <Animated.View
          style={{
            position: 'absolute',
            inset: 0,
            opacity: progress,
            boxShadow: c.actionShadow,
            backgroundColor: outlined ? c.surface : tinted ? c.tint : c.accent,
            borderColor: c.accent,
            borderWidth: outlined ? 2 : tinted ? 1 : 0,
            borderRadius: round,
          }}
        />
        {sw ? (
          <>
            {v === 3 && (
              <Text
                aria-hidden
                style={{
                  ...text(true, value ? ink : rest, -4),
                  position: 'absolute',
                  left: value ? w * 0.18 : w * 0.63,
                  lineHeight: h,
                }}
              >
                {value ? 'I' : 'O'}
              </Text>
            )}
            <Animated.View
              style={{
                position: 'absolute',
                left: 2,
                width: h - 4,
                height: h - 4,
                borderRadius: Math.max(0, round - 2),
                backgroundColor: value ? ink : outlined ? c.muted : rest,
                boxShadow: '0 1px 3px #0003',
                transform: [
                  { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, w - h] }) },
                ],
              }}
            />
          </>
        ) : (
          <Animated.View
            style={{
              opacity: progress,
              transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
            }}
          >
            <Check color={ink} size={Math.round(h * 0.8)} strokeWidth={tokens.weight + 0.7} />
          </Animated.View>
        )}
      </View>
      {!labelFirst && labelNode}
    </HoverPressable>
  )
}

export function Slider(props: ControlProps<number>) {
  const { c, m } = useTokens(props)
  const { value, label, disabled = false, onChange, variant = 0 } = props
  const { hovered, events } = usePointerHover(disabled)
  const current = Math.max(0, Math.min(100, Math.round(value)))
  const diameter = m.icon
  const inset = diameter / 2
  const trackHeight = variant === 1 ? m.gap : m.space(1.33)
  const position = `${current}%` as const
  const height = Math.max(26, m.line)
  return (
    <View
      {...events}
      style={{ height, width: '100%', justifyContent: 'center', opacity: disabled ? 0.48 : 1 }}
      hitSlop={m.hitSlop(height)}
    >
      <View
        pointerEvents="none"
        style={{
          marginHorizontal: inset,
          height: trackHeight,
          borderRadius: m.corner(trackHeight),
          backgroundColor: variant === 2 ? c.track : c.outline,
        }}
      >
        <View
          style={{
            width: position,
            height: '100%',
            borderRadius: m.corner(trackHeight),
            backgroundColor: c.accent,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: position,
            marginLeft: -inset,
            top: (trackHeight - diameter) / 2,
            width: diameter,
            height: diameter,
            borderRadius: m.corner(diameter, inset),
            backgroundColor: c.surface,
            borderWidth: 2,
            borderColor: c.accent,
            ...paintTransition,
            boxShadow: hovered ? '0 0 0 4px ' + c.accent + '24, 0 1px 3px #0002' : '0 1px 3px #0002',
          }}
        />
      </View>
      <SliderInput
        label={label}
        value={current}
        disabled={disabled}
        onChange={(next) => onChange(next)}
        inset={inset}
      />
    </View>
  )
}

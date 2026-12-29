import { useState, useEffect, useRef, type ReactNode, type ComponentProps } from 'react'
import { Platform, Clipboard, type ViewStyle, type TextStyle } from 'react-native'
import type { LucideIcon } from 'lucide-react-native'
import { ActionButton, useTokens, fieldStyle, fixed } from './elements'
import { useFieldContrast } from './field-contrast'
import { HoverPressable } from './interaction'
import { hoverFill, mix } from './colors'
import type { Settings } from './catalog'
import type { Props } from './types'

export type Example = Props & { s: Settings }
export const mono = Platform.select({
  web: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  ios: 'Menlo',
  default: 'monospace',
})
export const numeric: TextStyle = { fontVariant: ['tabular-nums'] }

export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' }

export function useExample(p: Example) {
  const { s, dark = false, nativeSize = Platform.OS !== 'web', id } = p
  const tokens = { tokens: s, dark, nativeSize }
  const { c, m, text } = useTokens(tokens)
  const { variant: v, label } = s
  const row: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: m.gap }
  const between: ViewStyle = { ...row, justifyContent: 'space-between' }
  const frame = (width = 300): ViewStyle => ({
    width: p.fullWidth ? '100%' : m.panelWidth(width),
    maxWidth: '100%',
    gap: m.gap,
  })
  const title: TextStyle = {
    ...text(true, c.text, 2),
    fontWeight: '600',
    letterSpacing: -0.35,
    lineHeight: m.line + 4,
  }
  const caption = text(false, c.muted, -2)
  // Dividers need more depth on a tinted panel.
  const rule = v === 2 ? mix(c.tint, c.text, 0.12) : c.edge
  const icon = (Icon: LucideIcon, color = c.muted, size = m.icon) => (
    <Icon size={size} color={color} strokeWidth={s.weight} style={fixed} />
  )
  const report = (value: string | number | boolean) => p.onAction?.(value)
  const highContrast = useFieldContrast()
  const field = (focused = false, variant = v, trailing = false): ViewStyle =>
    fieldStyle(m, c, variant, highContrast, { focused, trailing })
  const input: TextStyle = {
    ...text(),
    padding: 0,
    minWidth: 0,
    flex: 1,
    minHeight: m.height - 2,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' as never } : { includeFontPadding: false }),
  }
  return {
    c,
    m,
    s,
    text,
    icon,
    title,
    caption,
    rule,
    tokens,
    row,
    between,
    frame,
    field,
    input,
    v,
    label,
    report,
    fullWidth: p.fullWidth,
    id,
  }
}
export type UI = ReturnType<typeof useExample>

type TapProps = Omit<ComponentProps<typeof HoverPressable>, 'style' | 'onPress' | 'children'> & {
  u: UI
  children: ReactNode
  label?: string
  act: () => void
  style?: ViewStyle
  selected?: boolean
}
export function Tap({ u, children, label, act, style = {}, selected, ...rest }: TapProps) {
  const { m, c } = u
  const bg = style.backgroundColor
  const hover =
    typeof bg === 'string' && /^#[\da-f]{6}$/i.test(bg)
      ? hoverFill(bg, bg === c.accent ? c.onAccent : c.text)
      : c.text + '10'
  return (
    <HoverPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-pressed={selected}
      onPress={act}
      hitSlop={m.hitSlop(style.minHeight ?? style.height, style.width)}
      hoverStyle={{ backgroundColor: hover }}
      {...rest}
      style={({ pressed }) => [
        {
          ...u.row,
          ...center,
          gap: m.gap,
          minHeight: style.height ?? m.height,
          borderRadius: m.actionRadius,
          paddingHorizontal: style.width ? 0 : m.inset,
        },
        style,
        { opacity: rest.disabled ? 0.42 : pressed ? 0.72 : 1, transform: [{ scale: pressed ? 0.975 : 1 }] },
      ]}
    >
      {children}
    </HoverPressable>
  )
}

export function CopyAction({
  u,
  value,
  label = 'Copy',
  variant = 3,
  iconOnly = true,
  quiet = false,
  style,
}: {
  u: UI
  value: string
  label?: string
  variant?: number
  iconOnly?: boolean
  quiet?: boolean
  style?: ViewStyle
}) {
  const [status, set] = useState<'ready' | 'done' | 'error'>('ready')
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timeout.current), [])
  async function copy() {
    try {
      if (Platform.OS === 'web') await navigator.clipboard.writeText(value)
      else Clipboard.setString(value)
      set('done')
      u.report(value)
    } catch {
      set('error')
    }
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => set('ready'), 1800)
  }
  return (
    <ActionButton
      {...u.tokens}
      label={status === 'error' ? 'Copy failed' : label}
      onPress={copy}
      variant={variant}
      actionIcon="Copy"
      confirmed={status === 'done'}
      confirmedLabel="Copied"
      iconOnly={iconOnly && status !== 'error'}
      quiet={quiet && status === 'ready'}
      style={status === 'error' && style ? { ...style, width: undefined, paddingHorizontal: u.m.gap } : style}
    />
  )
}

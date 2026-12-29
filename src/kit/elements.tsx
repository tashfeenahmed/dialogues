import type { InputRef, ViewRef } from './refs'
import { ActionIcon } from './action-icon'
import type { ActionName } from './icon-paths'
import { keepFocus, webAria } from './accessibility'
import { useRef, type RefObject, useState, type Ref } from 'react'
import { PortraitSheet } from './portraits'
import { Platform, Text, Pressable, TextInput, View, type TextStyle, type ViewStyle } from 'react-native'
import {
  ArrowRight,
  Bookmark,
  Check,
  X,
  Eye,
  EyeOff,
  KeyRound,
  Search,
  FileText,
  type LucideIcon,
} from 'lucide-react-native'
import { useFieldContrast } from './field-contrast'
import { family } from './typography'
import { HoverPressable, paintTransition, usePointerHover } from './interaction'
import { hoverFill } from './colors'
import { Disclosure, Swap } from './transitions'
import {
  base,
  filledFieldVariant,
  palette,
  contrast,
  mix,
  shapeSettings,
  sizeFactor,
  type Foundation,
} from './catalog'

export function metrics(f: Foundation, native = Platform.OS !== 'web') {
  const multiplier = sizeFactor(f.sizePreset)
  const scale = (f.scale / 100) * multiplier
  // Two pixels for fine detail, four-pixel steps for everyday spacing.
  // Keep the density dial usable and snap preset sizes back to the same grid.
  const grid = (pixels: number) =>
    pixels <= 0 ? 0 : pixels < 3 ? 2 : 4 * Math.max(1, Math.round(pixels / 4))
  const space = (steps: number) => grid((f.space ?? base.space) * steps * multiplier)
  const spacingScale = [...new Set([0.5, 1, 2, 3, 4, 5, 6, 8].map(space))]
  // The gaps used by fields, option groups and full screens also appear in Foundations.
  const spacing = {
    detail: space(1),
    label: space(2),
    options: space(2),
    inset: space(4),
    section: space(6),
    page: space(8),
  }
  const type = Math.max(10, Math.round(f.typeSize * scale))
  const line = Math.ceil((type * 1.35) / 2) * 2
  const baseHeight = f.sizePreset === 'small' ? 32 : f.sizePreset === 'large' ? 48 : 40
  const height = Math.max(
    grid(32 * multiplier),
    grid((baseHeight * f.scale) / 100),
    Math.ceil((line + space(3)) / 4) * 4,
  )
  // One border pixel plus this inset on each side keeps trailing buttons concentric.
  const fieldActionInset = Math.min(space(1), height < 36 ? 2 : 4)
  const fieldActionSize = height - 2 * (1 + fieldActionInset)
  const custom = f.shape === 'custom'
  const circular = f.shape === 'circular'
  const { radius } = shapeSettings(f.shape, f.radius)
  const corner = (side: number, normal = radius) =>
    circular ? side / 2 : Math.min(side / 2, radius, custom ? radius : normal)
  // A capsule cuts into the label area at each end. Keep the text clear of the curve.
  const endInset = (standard: number, diameter = height) =>
    circular ? grid(Math.max(standard + space(1), diameter * 0.42)) : standard
  const panelRadius =
    custom || circular ? radius : radius + Math.min(Math.round((radius * 2) / 3), space(2.5))
  // A small floating popup keeps a short flat edge, even with a capsule trigger.
  const optionHeight = Math.max(height + spacing.label, line + 2 * space(3))
  const groupRadius = Math.min(panelRadius, optionHeight / 2 + spacing.detail + 1)
  const popupInset = space(1)
  const popupRadius = Math.min(panelRadius, grid(height * 0.4))
  // Expand the touch target without changing the box used for layout.
  const hitSlop = (controlHeight: ViewStyle['minHeight'] = height, width?: ViewStyle['width']) => {
    if (!native) return undefined
    const minimum = Platform.OS === 'android' ? 48 : 44
    const vertical = Math.max(0, (minimum - (typeof controlHeight === 'number' ? controlHeight : height)) / 2)
    const horizontal = typeof width === 'number' ? Math.max(0, (minimum - width) / 2) : 0
    return { top: vertical, bottom: vertical, left: horizontal, right: horizontal }
  }
  return {
    scale,
    space,
    spacingScale,
    spacing,
    optionHeight,
    groupRadius,
    tileHeight: optionHeight + spacing.options,
    tileRadius: Math.min(radius, spacing.inset),
    panelWidth: (width: number) => Math.round(width * Math.max(scale, 0.8 * multiplier)),
    type,
    line,
    height,
    hitSlop,
    icon: Math.round(16 * scale),
    corner,
    radius,
    endInset,
    fieldInset: endInset(space(3)),
    fieldActionInset,
    fieldActionSize,
    fieldAction: {
      width: fieldActionSize,
      height: fieldActionSize,
      borderRadius: corner(fieldActionSize, Math.max(0, radius - fieldActionInset - 1)),
    },
    buttonInset: endInset(space(4)),
    actionRadius: corner(height),
    panelRadius,
    circular,
    menuInset: Math.max(space(2), grid(panelRadius * 0.3)),
    menuRadius: panelRadius,
    menuItemRadius: corner(height),
    popupInset,
    popupRadius,
    popupItemRadius: Math.max(0, popupRadius - popupInset - 1),
    rowRadius: custom || circular ? radius : Math.round(radius * 0.84),
    gap: spacing.label,
    inset: space(3),
    padding: spacing.inset,
  }
}

// Icons keep their size when a long label takes the free space.
export const fixed = { flexShrink: 0 } as const
const webRing = (color: string) =>
  ({ outlineColor: color, outlineOffset: 2, outlineStyle: 'solid', outlineWidth: 2 }) as ViewStyle

type StyleProps = { tokens: Foundation; dark?: boolean; nativeSize?: boolean }
export function useTokens({ tokens, dark = false, nativeSize }: StyleProps) {
  const c = palette(dark, tokens.accent),
    m = metrics(tokens, nativeSize)
  const text = (bold = false, color = c.text, delta = 0): TextStyle => {
    // Secondary text stays at 11px or more, unless the chosen type size is smaller.
    const step = Math.max(delta, Math.min(0, 11 - m.type))
    return {
      fontFamily: family(tokens.font, bold),
      fontWeight: bold ? (Platform.OS === 'web' || tokens.font === 'System' ? '500' : '600') : '400',
      fontSize: m.type + step,
      letterSpacing: -0.09,
      color,
      lineHeight: m.line + step,
      flexShrink: 1,
    }
  }
  return { c, m, text }
}
export function ActionButton(
  p: StyleProps & {
    label: string
    onPress: () => void
    ref?: Ref<ViewRef>
    variant?: number
    icon?: LucideIcon
    iconOnly?: boolean
    animateIcon?: boolean
    actionIcon?: ActionName
    quiet?: boolean
    confirmed?: boolean
    confirmedLabel?: string
    iconPosition?: 'start' | 'end'
    opensDialog?: boolean
    disabled?: boolean
    style?: ViewStyle
    pressed?: boolean
    expanded?: boolean
  },
) {
  const { c, m, text } = useTokens(p),
    [focus, focused] = useState(false)
  const { variant: v = 0, icon: Icon, label, iconOnly, disabled } = p
  const strong = v === 0,
    ink = contrast(c.accent)
  const fg = strong ? ink : v === 1 ? c.accentText : p.quiet ? c.muted : c.text
  const fill = [c.accent, c.tint, c.surface, 'transparent'][v]
  const glyph = Icon && <Icon color={fg} size={m.icon} strokeWidth={p.tokens.weight} style={fixed} />
  const staticIcon = Icon && p.animateIcon ? <Swap identity={Icon.displayName ?? label}>{glyph}</Swap> : glyph
  return (
    <HoverPressable
      accessibilityRole="button"
      accessibilityLiveRegion={p.confirmedLabel ? 'polite' : undefined}
      accessibilityLabel={p.confirmed && p.confirmedLabel ? p.confirmedLabel : label}
      ref={p.ref}
      {...webAria({
        'aria-haspopup': p.opensDialog ? 'dialog' : p.expanded !== undefined ? 'menu' : undefined,
      })}
      aria-expanded={p.expanded}
      aria-pressed={p.pressed}
      onPress={p.onPress}
      hitSlop={m.hitSlop(p.style?.minHeight, iconOnly ? m.height : p.style?.width)}
      disabled={disabled}
      hoverStyle={{
        backgroundColor: v === 3 ? c.text + '10' : hoverFill(fill, fg),
        ...(v === 2 && { borderColor: c.text }),
      }}
      onFocus={(event) =>
        focused(
          Platform.OS !== 'web' || (event.currentTarget as unknown as HTMLElement).matches(':focus-visible'),
        )
      }
      onBlur={() => focused(false)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: m.gap,
        minHeight: m.height,
        borderRadius: m.actionRadius,
        borderWidth: 1,
        borderColor: v === 2 ? c.outline : 'transparent',
        backgroundColor: fill,
        paddingHorizontal: iconOnly ? 0 : m.buttonInset,
        width: iconOnly ? m.height : undefined,
        maxWidth: '100%',
        opacity: disabled ? 0.5 : 1,
        transform: [{ translateY: pressed ? 1 : 0 }],
        boxShadow:
          focus && Platform.OS !== 'web'
            ? '0 0 0 2px ' + c.surface + ', 0 0 0 4px ' + c.accent
            : v === 3 || pressed
              ? undefined
              : c.actionShadow,
        // One ring on the web, in place of the browser's own.
        ...(focus && Platform.OS === 'web' ? webRing(c.accent) : {}),
        ...p.style,
      })}
    >
      {({ hovered, pressed }) => {
        const symbol = p.actionIcon ? (
          <ActionIcon
            name={p.actionIcon}
            confirmed={!!p.confirmed}
            hovered={hovered || focus || pressed}
            color={fg}
            size={m.icon}
            strokeWidth={p.tokens.weight}
          />
        ) : (
          staticIcon
        )
        const caption = text(true, fg)
        return (
          <>
            {p.iconPosition === 'start' && symbol}
            {!iconOnly &&
              (p.confirmedLabel ? (
                <View aria-hidden style={{ alignItems: 'center', justifyContent: 'center', flexShrink: 1 }}>
                  <Text numberOfLines={1} style={[caption, { opacity: p.confirmed ? 0 : 1 }]}>
                    {label}
                  </Text>
                  {p.confirmed && (
                    <Text numberOfLines={1} style={[caption, { position: 'absolute' }]}>
                      {p.confirmedLabel}
                    </Text>
                  )}
                </View>
              ) : (
                <Text numberOfLines={1} style={caption}>
                  {label}
                </Text>
              ))}
            {p.iconPosition !== 'start' && symbol}
          </>
        )
      }}
    </HoverPressable>
  )
}
// Shared by text fields, pickers, text areas and compound inputs. Keep a
// transparent 1px frame on line fields so changing treatment never moves text.
export function fieldStyle(
  m: ReturnType<typeof metrics>,
  c: ReturnType<typeof palette>,
  variant: number,
  highContrast: boolean,
  { focused = false, hovered = false, error = false, trailing = false } = {},
): ViewStyle {
  const line = variant === 3
  const filled = variant === filledFieldVariant || variant === 2
  const fill = [c.surface, c.soft, c.tint, 'transparent'][variant]
  // Keep the frame transparent until focus or error so neither moves the text.
  const idle = filled ? 'transparent' : hovered ? c.fieldHover : c.fieldEdge
  const edge = error
    ? c.danger
    : focused
      ? highContrast
        ? c.accent
        : c.fieldFocus
      : highContrast
        ? c.outline
        : idle
  return {
    ...paintTransition,
    flexDirection: 'row',
    alignItems: 'center',
    gap: m.gap,
    minHeight: m.height,
    paddingHorizontal: line ? 0 : m.fieldInset,
    ...(trailing && { paddingRight: m.fieldActionInset }),
    backgroundColor: filled && hovered && !focused ? mix(fill, c.text, 0.035) : fill,
    borderWidth: 1,
    borderRadius: line ? 0 : m.actionRadius,
    borderColor: line ? 'transparent' : edge,
    ...(line && { borderBottomColor: edge }),
    boxShadow: focused && !line ? '0 0 0 3px ' + (error ? c.danger : c.accent) + '16' : undefined,
  }
}

const FieldFrame = Platform.OS === 'web' ? View : Pressable

export function FieldInput(
  p: StyleProps & {
    label: string
    kind?: 'search' | 'text' | 'password'
    icon?: LucideIcon
    variant?: number
    value: string
    onChange: (s: string) => void
    onSubmit?: () => void
    error?: boolean
    inputRef?: RefObject<InputRef | null>
    required?: boolean
    email?: boolean
    /** Lets a password manager suggest a password instead of filling a saved one. */
    newPassword?: boolean
    placeholder?: string
    errorId?: string
    errorMessage?: string
    style?: ViewStyle
  },
) {
  const { c, m, text } = useTokens(p),
    [focus, focused] = useState(false),
    [reveal, show] = useState(false)
  const { hovered, events } = usePointerHover()
  const localRef = useRef<InputRef>(null)
  const inputRef = p.inputRef ?? localRef
  const { value, label, kind = 'text', variant: v = filledFieldVariant, icon: Icon } = p
  const secret = kind === 'password',
    EyeIcon = reveal ? EyeOff : Eye
  const highContrast = useFieldContrast()
  const clearStyle: ViewStyle = {
    ...m.fieldAction,
    alignItems: 'center',
    justifyContent: 'center',
  }
  const style: ViewStyle = {
    ...fieldStyle(m, c, v, highContrast, {
      focused: focus,
      hovered,
      error: p.error,
      trailing: secret || !!value,
    }),
    ...p.style,
  }
  return (
    <FieldFrame
      {...events}
      style={style}
      {...(Platform.OS === 'web'
        ? {}
        : {
            accessible: false,
            hitSlop: m.hitSlop(),
            onPress: () => inputRef.current?.focus(),
          })}
    >
      {Icon && <Icon size={m.icon} strokeWidth={p.tokens.weight} color={c.muted} />}
      <TextInput
        ref={inputRef}
        {...webAria({
          'aria-required': p.required,
          'aria-invalid': p.error,
          'aria-describedby': p.error ? p.errorId : undefined,
        })}
        accessibilityHint={p.error ? p.errorMessage : p.required ? 'Required' : undefined}
        keyboardType={p.email ? 'email-address' : undefined}
        autoComplete={
          p.email ? 'email' : secret ? (p.newPassword ? 'new-password' : 'current-password') : undefined
        }
        underlineColorAndroid="transparent"
        value={value}
        onChangeText={p.onChange}
        accessibilityLabel={label}
        placeholder={p.placeholder ?? label}
        placeholderTextColor={c.muted}
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={p.onSubmit}
        {...(p.onSubmit && Platform.OS === 'web' ? keepFocus : {})}
        selectionColor={c.accent}
        secureTextEntry={secret && !reveal}
        onFocus={() => focused(true)}
        onBlur={() => focused(false)}
        style={{
          ...text(),
          padding: 0,
          flex: 1,
          minWidth: 0,
          minHeight: m.height - 2,
          ...(Platform.OS === 'web' ? { outlineStyle: 'none' as never } : { includeFontPadding: false }),
        }}
      />
      {secret ? (
        <HoverPressable
          style={clearStyle}
          hoverStyle={{ backgroundColor: c.text + '14' }}
          hitSlop={m.hitSlop(clearStyle.height, clearStyle.width) ?? 5}
          accessibilityRole="button"
          accessibilityLabel={reveal ? 'Hide password' : 'Show password'}
          onPress={() => show(!reveal)}
        >
          <EyeIcon size={m.icon} color={c.muted} strokeWidth={p.tokens.weight} />
        </HoverPressable>
      ) : (
        <Disclosure open={!!value} collapse={false}>
          <HoverPressable
            style={clearStyle}
            hoverStyle={{ backgroundColor: c.text + '14' }}
            hitSlop={m.hitSlop(clearStyle.height, clearStyle.width) ?? 5}
            accessibilityRole="button"
            accessibilityLabel="Clear"
            onPress={() => {
              p.onChange('')
              inputRef.current?.focus()
            }}
          >
            <X size={m.icon} color={c.muted} strokeWidth={p.tokens.weight} />
          </HoverPressable>
        </Disclosure>
      )}
    </FieldFrame>
  )
}
// Only fictional sample identities get portraits. Names from an app keep their initials.
const portraits = new Map([
  ['Ari Park', 0],
  ['Mina Lee', 1],
  ['Jo Chen', 2],
  ['Mia Chen', 3],
  ['Sam Cole', 4],
  ['Alex Ray', 5],
  ['Jo Day', 6],
  ['Leo Tan', 7],
  ['Mira Chen', 8],
])
export function Initials(
  p: StyleProps & {
    name: string
    size: number
    decorative?: boolean
    index?: number
    variant?: number
    stack?: boolean
    /** Turn off the sample portraits for names that come from an app. */
    portrait?: boolean
  },
) {
  const { m, c, text } = useTokens(p),
    n = p.size,
    v = p.variant ?? 0,
    group = p.index !== undefined
  const tile = p.portrait !== false && (group || v === 0 || p.decorative) ? portraits.get(p.name) : undefined
  const side = n - (group && p.stack ? 4 : v === 2 ? 2 : 0)
  // Crop each wider portrait uniformly at every size, with a little more room above the hair.
  const cell = side * 1.2
  const stacked = group && (v === 0 || v === 3)
  const bg = stacked ? mix(c.surface, c.accent, 0.12 + ((p.index ?? 0) % 4) * 0.14) : c.accent
  return (
    <View
      accessible={!p.decorative}
      accessibilityRole={p.decorative ? undefined : 'image'}
      accessibilityLabel={p.decorative ? undefined : p.name}
      aria-hidden={p.decorative}
      importantForAccessibility={p.decorative ? 'no-hide-descendants' : 'auto'}
      style={{
        width: n,
        height: n,
        overflow: 'hidden',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: group
          ? v === 2
            ? c.surface
            : v === 1
              ? c.soft
              : bg
          : v === 0
            ? c.accent
            : v === 1
              ? c.tint
              : v === 2
                ? c.surface
                : c.soft,
        borderWidth: group && p.stack ? 2 : v === 2 ? 1 : 0,
        borderColor: v === 2 ? c.outline : group ? c.surface : c.edge,
        borderRadius: m.corner(n, Math.min(m.radius, n * 0.32)),
        marginLeft: p.stack && p.index ? -Math.round(n * 0.26) : 0,
      }}
    >
      {tile !== undefined ? (
        <PortraitSheet
          style={{
            position: 'absolute',
            width: cell * 3,
            height: cell * 3,
            left: (side - cell) / 2 - (tile % 3) * cell,
            top: -side * 0.04 - Math.floor(tile / 3) * cell,
          }}
        />
      ) : (
        <Text
          style={{
            ...text(true, stacked || (!group && v === 0) ? contrast(bg) : c.text),
            // Two initials stay readable in the smallest avatars.
            fontSize: Math.round(Math.max(n * 0.35, Math.min(10, n * 0.42))),
            lineHeight: Math.round(n * 0.48),
            fontWeight: '600',
          }}
        >
          {p.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w.charAt(0).toUpperCase())
            .join('')}
        </Text>
      )}
    </View>
  )
}

export const fieldIcons = { text: FileText, search: Search, password: KeyRound }
export const actionIcons = { button: ArrowRight, 'icon-button': Bookmark, check: Check }

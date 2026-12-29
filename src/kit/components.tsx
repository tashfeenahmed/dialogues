import { useState, type ReactNode } from 'react'
import { Platform, Text, View, type TextStyle, type ViewStyle } from 'react-native'
import { Check, Volume2 } from 'lucide-react-native'
import { webAria } from './accessibility'
import { IconDemo } from './action-icon'
import { AgentFace } from './agent-avatar'
import { agentShapes } from './agent-styles'
import {
  findEntry,
  initial,
  mix,
  palette,
  shapeForRadius,
  shapeSettings,
  sizeFactor,
  type Settings,
} from './catalog'
import { Checkbox, Slider, Switch } from './controls'
import { ActionButton, FieldInput, Initials, actionIcons, fieldIcons, useTokens, fixed } from './elements'
import { actionNames } from './icon-paths'
import { Like } from './like'
import { Motion, moves } from './motion'
import { commandKey, commandName } from './shortcut'
import { TextExamples } from './text-examples'
import type { Props } from './types'
import { WakeSlider } from './wake-slider'

/** Draws one component by id. The exports in dialogues-ui.ts are this component with the id filled in. */
export function DialoguesComponent(p: Props) {
  const entry = findEntry(p.id)
  const s = { ...initial(entry), ...p.settings }
  // A radius without a shape is a custom corner. A shape without a radius brings its own.
  if (p.settings?.radius !== undefined && !p.settings.shape) s.shape = shapeForRadius(s.radius)
  s.radius = shapeSettings(s.shape, p.settings?.radius).radius
  const size = Math.round((s.size * s.scale * sizeFactor(s.sizePreset)) / 100)

  if (moves(p.id)) {
    // The spinner picks its own diameter for each size.
    const scale = p.id === 'spinner' ? s.scale : s.scale * sizeFactor(s.sizePreset)
    return <Motion id={p.id} s={{ ...s, scale }} dark={!!p.dark} paused={p.paused} />
  }
  switch (p.id) {
    case 'like':
      return <Like {...p} s={s} />
    case 'wake-slider':
      return <WakeSlider {...p} s={s} />
    case 'animated-icons':
      return (
        <IconDemo
          key={s.variant}
          previewHover={p.poster && p.paused === false}
          name={actionNames[s.variant] ?? actionNames[0]}
          color={palette(!!p.dark, s.accent).accentText}
          size={size}
          strokeWidth={s.weight}
          speed={s.speed}
          onAction={p.onAction}
        />
      )
    case 'agent-avatar': {
      const shape = agentShapes[s.variant] ?? agentShapes[0]
      return (
        <AgentFace
          interactive
          shape={shape}
          color={s.avatarColor}
          label={s.label.trim() || shape + ' agent'}
          size={size}
          speed={s.speed}
          paused={!!(p.paused || p.poster)}
        />
      )
    }
    case 'button':
    case 'icon-button':
    case 'badge':
    case 'status':
    case 'avatar':
    case 'divider':
    case 'shortcut':
    case 'text':
    case 'check':
    case 'switch':
    case 'slider':
      return <Control {...p} key={p.id} s={s} />
    default:
      return <TextExamples {...p} key={p.id} s={s} />
  }
}

function Control({
  id,
  value,
  onChangeText,
  fullWidth,
  s,
  dark = false,
  onAction,
  nativeSize = Platform.OS !== 'web',
}: Props & { s: Settings }) {
  const [active, setActive] = useState(false)
  const [amount, setAmount] = useState(68)
  const [draft, setDraft] = useState('')
  const tokens = { tokens: s, dark, nativeSize }
  const { c, m, text } = useTokens(tokens)
  const { space, padding } = m
  const { variant, label } = s

  const row: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: m.gap,
  }
  const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' }
  const column: ViewStyle = {
    gap: m.inset,
    width: fullWidth ? '100%' : Math.round(320 * m.scale),
    maxWidth: '100%',
  }
  const write = (content: ReactNode, bold = false, color = c.text, scale = 1, style?: TextStyle) => (
    <Text style={[text(bold, color, Math.round(m.type * scale) - m.type), { flexShrink: 1 }, style]}>
      {content}
    </Text>
  )

  switch (id) {
    case 'button':
    case 'icon-button': {
      const iconOnly = id === 'icon-button'
      return (
        <ActionButton
          {...tokens}
          label={active && !iconOnly ? 'Done' : label}
          variant={variant}
          iconOnly={iconOnly}
          pressed={iconOnly ? active : undefined}
          icon={active ? Check : iconOnly || s.showIcon ? actionIcons[id] : undefined}
          onPress={() => {
            setActive(!active)
            onAction?.(!active)
          }}
        />
      )
    }
    case 'badge':
    case 'status': {
      const status = id === 'status'
      const ink = variant === 1 ? c.onAccent : c.text
      const plain = variant === 3 || (status && variant === 0)
      const dot = status && variant === 0 ? 10 : 8
      // Use even line and box heights so the dot and the type share a pixel center.
      const lineHeight = 2 * Math.ceil(Math.round(m.type * 0.9) * 0.65)
      const height = lineHeight + 2 * space(1)
      return (
        <View
          style={{
            ...row,
            ...center,
            minHeight: height,
            maxWidth: '100%',
            borderRadius: m.corner(height),
            paddingHorizontal: plain ? 0 : m.endInset(space(3), height),
            backgroundColor: plain ? 'transparent' : [c.tint, c.accent, c.surface][variant],
            borderColor: c.outline,
            boxShadow: plain ? undefined : c.actionShadow,
            borderWidth: variant === 2 ? 1 : 0,
          }}
        >
          {(status || variant === 3 || s.showIcon) && (
            <View
              style={{
                backgroundColor: variant === 1 ? c.onAccent : c.accent,
                height: dot * m.scale,
                width: dot * m.scale,
                borderRadius: dot,
              }}
            />
          )}
          {write(label, true, ink, 0.9, {
            lineHeight,
            includeFontPadding: false,
            textAlign: 'center',
            paddingBottom: 1,
          })}
        </View>
      )
    }
    case 'avatar':
      return <Initials {...tokens} name={label} variant={variant} size={s.size * m.scale} />
    case 'divider': {
      const labelled = s.showLabel && label.trim().length > 0
      const line = (
        <View
          style={{
            flex: 1,
            borderTopWidth: variant === 2 ? 2 : 1,
            borderStyle: variant === 3 ? 'dotted' : 'solid',
            borderColor: variant === 2 ? c.accent : variant === 3 ? c.outline : mix(c.bg, c.text, 0.21),
          }}
        />
      )
      return (
        <View
          style={{
            ...column,
            ...row,
            gap: m.inset,
            paddingStart: !labelled && variant === 1 ? space(6) : 0,
          }}
        >
          {labelled && variant !== 1 && line}
          {labelled && write(label, false, c.muted, 0.88, { includeFontPadding: false })}
          {line}
        </View>
      )
    }
    case 'shortcut': {
      // One key cap holds the whole combination, like the hint inside a search field.
      const cap = 2 * Math.round(13 * m.scale)
      const bar = variant === 1
      const contrast = variant === 3
      return (
        <View
          accessible
          accessibilityLabel={label + ', ' + commandName}
          {...webAria({ role: 'group' })}
          style={{
            ...row,
            gap: bar ? space(6) : m.inset,
            backgroundColor: bar ? c.soft : 'transparent',
            borderRadius: m.radius,
            paddingVertical: m.gap,
            paddingStart: bar ? m.buttonInset : 0,
            paddingEnd: bar ? m.inset : 0,
          }}
        >
          {write(label, false, bar ? c.muted : c.text)}
          <View
            aria-hidden
            style={{
              ...center,
              height: cap,
              paddingHorizontal: Math.round(cap * 0.32),
              borderRadius: Math.min(m.radius, Math.round(cap * 0.28)),
              borderWidth: variant < 2 ? 1 : 0,
              borderColor: c.outline,
              backgroundColor: contrast
                ? dark
                  ? c.text
                  : '#131319'
                : variant === 2
                  ? mix(c.surface, c.text, 0.1)
                  : c.surface,
            }}
          >
            {write(commandKey, true, contrast ? (dark ? c.bg : '#fff') : c.text, 0.86)}
          </View>
        </View>
      )
    }
    case 'text':
      return (
        <FieldInput
          {...tokens}
          style={{ width: column.width, maxWidth: column.maxWidth }}
          value={value ?? draft}
          kind="text"
          onChange={(next) => {
            setDraft(next)
            onChangeText?.(next)
            onAction?.(next)
          }}
          label={label}
          variant={variant}
          icon={s.showIcon ? fieldIcons.text : undefined}
        />
      )
    case 'check':
    case 'switch': {
      const Toggle = id === 'check' ? Checkbox : Switch
      return (
        <Toggle
          {...tokens}
          value={!active}
          label={label}
          variant={variant}
          onChange={(next) => {
            setActive(!next)
            onAction?.(next)
          }}
        />
      )
    }
    case 'slider': {
      const card: ViewStyle = {
        ...column,
        padding,
        borderRadius: m.panelRadius,
        backgroundColor: c.tint,
        borderColor: c.edge,
        borderWidth: 1,
        // Keep the track clear of both caps.
        paddingHorizontal: m.endInset(padding, m.height + padding + m.gap),
      }
      return (
        <View style={variant === 2 ? card : column}>
          <View style={row}>
            {variant === 0 && (
              <Volume2 size={16 * m.scale} strokeWidth={s.weight} color={c.accent} style={fixed} />
            )}
            {write(label, true, c.text, 1, { flex: 1 })}
            {write(amount + (variant === 3 ? ' / 100' : '%'), true, c.accentText)}
          </View>
          <Slider
            {...tokens}
            label={label}
            value={amount}
            onChange={(next) => {
              setAmount(next)
              onAction?.(next)
            }}
            variant={variant}
          />
        </View>
      )
    }
  }
}

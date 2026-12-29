import { chartInk } from './chart-colors'
import { markerColors, shades } from './colors'
import { useState, type ReactNode } from 'react'
import { View, Text, TextInput, Animated, Platform, type TextStyle, type ViewStyle } from 'react-native'
import Svg, { Path, Circle } from 'react-native-svg'
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Info,
  CircleCheck,
  TriangleAlert,
  CircleAlert,
  CodeXml,
  Check,
} from 'lucide-react-native'
import { mix, contrast } from './catalog'
import { Tap, CopyAction, useExample, numeric, mono, type Example, type UI } from './shared'
import { SyntaxText } from './syntax-text'
import { PageDotsExample } from './page-dots'
import { webKeys } from './accessibility'
import { useMotionValue, Pop } from './transitions'
import { paintTransition } from './interaction'

const linkOffset = (
  Platform.OS === 'web' ? { textUnderlineOffset: 4, textDecorationThickness: 1 } : {}
) as TextStyle
// Nested native text cannot take padding, so the rounded box is for the web.
const highlightBox = (
  Platform.OS === 'web' ? { paddingHorizontal: 4, borderRadius: 5, boxDecorationBreak: 'clone' } : {}
) as TextStyle
export const samples = [6, 9, 7, 13, 16, 12, 10, 15, 12, 17, 19, 15, 20, 25, 22, 28]
export function Trend({
  u,
  values = samples,
  variant = u.v,
  w = 200,
  h = 54,
  ink = chartInk(u.tokens.dark, u.c.accent, u.s.accent),
}: {
  u: UI
  values?: number[]
  variant?: number
  w?: number
  ink?: string
  h?: number
}) {
  const { m } = u
  const data = values.filter(Number.isFinite).slice(0, 128)
  if (data.length < 2) return <Text style={u.caption}>No trend data</Text>
  const min = Math.min(...data),
    span = Math.max(...data) - min || 1
  const points = data.map((n, i) => [
    4 + ((w - 8) * i) / (data.length - 1),
    h - 6 - ((n - min) / span) * (h - 12),
  ])
  const line = points
    .map(([x, y], i) => {
      if (!i) return 'M' + x + ' ' + y
      if (variant === 3) return 'H' + x + 'V' + y
      const [prev, py] = points[i - 1]
      // Horizontal tangents prevent overshoot beyond the actual extrema.
      const bend = (x - prev) * 0.4
      return 'C' + (prev + bend) + ' ' + py + ' ' + (x - bend) + ' ' + y + ' ' + x + ' ' + y
    })
    .join(' ')
  const last = points[points.length - 1]
  const bars = points.map(([x, y]) => 'M' + x + ' ' + (h - 3) + 'V' + y).join(' ')
  return (
    <Svg
      width={w * m.scale}
      height={h * m.scale}
      viewBox={'0 0 ' + w + ' ' + h}
      accessible={Platform.OS === 'web' ? undefined : true}
      accessibilityRole="image"
      accessibilityLabel={u.label + ' ' + data.join(', ')}
    >
      {variant === 1 && <Path d={line + ' V' + h + ' H4Z'} fill={ink} opacity={0.12} />}
      <Path
        d={variant === 2 ? bars : line}
        stroke={ink}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={variant === 2 ? Math.min(7, (w / data.length) * 0.55) : u.s.weight}
      />
      {variant !== 2 && <Circle cx={last[0]} cy={last[1]} r={3} fill={ink} />}
    </Svg>
  )
}
export function Meter({
  u,
  amount,
  variant = u.v,
  ink = u.c.accent,
}: {
  u: UI
  amount: number
  variant?: number
  ink?: string
}) {
  const { m, c, label } = u,
    h = m.space(variant === 2 ? 1 : variant === 3 ? 3 : 2),
    count = variant === 1 ? 12 : variant === 3 ? 36 : 1
  const fill = useMotionValue(amount, true, 240)
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={amount}
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: amount }}
      style={{ flexDirection: 'row', gap: count === 1 ? 0 : m.space(variant === 1 ? 1 : 0.5) }}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: h,
            backgroundColor: mix(c.surface, c.text, 0.15),
            borderRadius: m.corner(h),
            overflow: 'hidden',
          }}
        >
          <Animated.View
            style={{
              width: fill.interpolate({
                inputRange: [(100 * i) / count, (100 * (i + 1)) / count],
                outputRange: ['0%', '100%'],
                extrapolate: 'clamp',
              }),
              height: h,
              backgroundColor: ink,
              borderRadius: count === 1 ? m.corner(h) : 0,
            }}
          />
        </View>
      ))}
    </View>
  )
}
export function TextExamples(p: Example) {
  const u = useExample(p)
  const { id, m, c, label, text, v, s, report, row, icon, frame, caption } = u
  const [on, set] = useState(false),
    [draft, write] = useState('')
  const value = p.value ?? draft
  const plain = <Text style={text(true)}>{label}</Text>
  switch (id) {
    case 'link':
      return (
        <Tap
          u={u}
          accessibilityRole="link"
          label={label}
          act={() => report(label)}
          // A link without an address gets no Enter key from the browser.
          {...webKeys((event) => {
            if (event.key === 'Enter') report(label)
          })}
          hoverStyle={{ opacity: 0.7 }}
          style={{
            gap: m.space(1),
            paddingHorizontal: m.space(1),
            borderRadius: m.corner(m.line, m.space(1)),
          }}
        >
          <Text
            style={{
              ...text(v !== 3, c.accentText),
              textDecorationLine: 'underline',
              textDecorationColor: v === 3 ? mix(c.bg, c.text, 0.42) : c.accentText,
              ...linkOffset,
            }}
          >
            {label}
          </Text>
          {v > 0 && v < 3 && icon(v === 1 ? ArrowRight : ArrowUpRight, c.accentText)}
        </Tap>
      )
    case 'toggle': {
      const fg = on && v === 1 ? c.onAccent : on ? c.accentText : c.muted
      return (
        <Tap
          u={u}
          label={label}
          selected={on}
          act={() => {
            set(!on)
            report(!on)
          }}
          style={{
            width: v === 3 ? m.height : undefined,
            paddingHorizontal: v === 3 ? 0 : m.buttonInset,
            borderWidth: 1,
            borderColor: v === 2 ? (on ? c.accent : c.outline) : 'transparent',
            backgroundColor:
              v === 0
                ? on
                  ? c.tint
                  : c.soft
                : v === 1
                  ? on
                    ? c.accent
                    : c.raised
                  : on
                    ? c.tint
                    : 'transparent',
            boxShadow: v === 1 ? c.actionShadow : undefined,
          }}
        >
          <Pop active={on}>
            <Heart size={m.icon} color={fg} strokeWidth={s.weight} fill={on ? fg : 'none'} />
          </Pop>
          {v !== 3 && <Text style={text(true, fg)}>{label}</Text>}
        </Tap>
      )
    }
    case 'field-label':
      return (
        <View style={{ ...row, gap: v === 0 ? m.space(1) : m.gap }}>
          {v === 3 && (
            <View
              style={{
                backgroundColor: c.tint,
                borderRadius: m.corner(m.line),
                width: m.line,
                alignItems: 'center',
              }}
            >
              <Text style={text(true, c.accentText, -1)}>1</Text>
            </View>
          )}
          {plain}
          {v === 0 ? (
            <Text accessibilityRole="image" accessibilityLabel="Required" style={text(true, c.danger)}>
              *
            </Text>
          ) : v === 1 ? (
            <Text style={caption}>Optional</Text>
          ) : v === 2 ? (
            icon(Info)
          ) : null}
        </View>
      )
    case 'helper': {
      const color = [c.muted, c.accentText, c.text, c.danger][v]
      return (
        <View style={{ ...row, gap: m.gap }}>
          {icon([Info, CircleCheck, TriangleAlert, CircleAlert][v], color)}
          <Text style={text(false, color, -1)}>{label}</Text>
        </View>
      )
    }
    case 'inline-code':
      return (
        <View
          style={{
            ...row,
            borderRadius: m.corner(m.line + m.gap),
            paddingVertical: m.space(1),
            paddingHorizontal: m.circular ? m.inset : m.gap,
            borderWidth: v === 1 ? 1 : 0,
            borderColor: c.edge,
            backgroundColor: [c.soft, c.surface, c.tint, 'transparent'][v],
          }}
        >
          {v === 3 && icon(CodeXml)}
          <Text
            selectable
            style={{ ...text(false, v === 2 ? c.accentText : c.text, -1), fontFamily: mono, flexShrink: 1 }}
          >
            <SyntaxText language="shell" code={label} dark={u.tokens.dark} />
          </Text>
        </View>
      )
    case 'highlight':
      return (
        <Text style={text()}>
          Build{' '}
          <Text
            style={{
              ...text(true, v === 2 ? c.onAccent : c.accentText),
              backgroundColor: v === 2 ? c.accent : v === 1 ? 'transparent' : c.tint,
              ...(v === 3 && markerColors(c, !!p.dark)),
              textDecorationLine: v === 1 ? 'underline' : 'none',
              ...(v !== 1 && highlightBox),
            }}
          >
            {label}
          </Text>{' '}
          once.
        </Text>
      )
    case 'swatch': {
      const d = m.height
      return (
        <View style={{ ...row, gap: m.inset, flexDirection: v === 2 ? 'column' : 'row' }}>
          <View
            style={{
              width: v === 2 ? d * 3 : v === 1 ? d * 2 : v === 3 ? d * 1.5 : d,
              height: v === 2 ? d * 1.6 : d,
              borderRadius: m.corner(d),
              borderWidth: 1,
              borderColor: c.text + '33',
              backgroundColor: s.accent,
              overflow: 'hidden',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {v === 1 &&
              shades(s.accent, [0.12, 0.32, 0.6, 1]).map((tone, i) => (
                <View key={i} style={{ flex: 1, height: '100%', backgroundColor: tone }} />
              ))}
            {v === 3 && icon(Check, contrast(s.accent))}
          </View>
          <View style={{ gap: m.space(0.5), alignItems: v === 2 ? 'center' : 'flex-start', flexShrink: 1 }}>
            {plain}
            <Text selectable style={{ ...caption, fontFamily: mono }}>
              {s.accent.toUpperCase()}
            </Text>
          </View>
        </View>
      )
    }
    case 'progress':
      return (
        <View style={frame()}>
          <View style={u.between}>
            {plain}
            <Text style={[text(true, c.muted, -1), numeric]}>{s.energy}%</Text>
          </View>
          <Meter u={u} amount={s.energy} />
        </View>
      )
    case 'sparkline':
      return (
        <View style={{ gap: m.gap }}>
          <Text style={caption}>{label}</Text>
          <Trend u={u} values={p.values} />
        </View>
      )
    case 'page-dots':
      return <PageDotsExample u={u} p={p} />
    case 'textarea':
      return (
        <TextArea
          u={u}
          label={label}
          value={value}
          onChange={(t) => {
            write(t)
            p.onChangeText?.(t)
            report(t)
          }}
        />
      )
    case 'copy':
      return (
        <CopyAction
          u={u}
          value={p.options?.[0] ?? 'https://dialogues.dev'}
          variant={[1, 2, 0, 3][v]}
          label={label}
          iconOnly={v === 3}
        />
      )
    default:
      return null
  }
}

// Keep the editing surface, counter and focus treatment together in both the
// standalone field and longer document layouts.
export function TextArea({
  u,
  label,
  value,
  onChange,
  variant = u.v,
  rows = 3,
  heading,
  footer,
  style,
}: {
  u: UI
  label: string
  value: string
  onChange: (value: string) => void
  variant?: number
  rows?: number
  heading?: ReactNode
  footer?: ReactNode
  style?: ViewStyle
}) {
  const { m, c, caption } = u
  const [focused, focus] = useState(false)
  const lineHeight = m.line + (heading ? m.spacing.detail : 0)
  return (
    <View
      style={{
        ...u.frame(340),
        ...paintTransition,
        ...u.field(focused, variant),
        flexDirection: 'column',
        alignItems: 'stretch',
        paddingVertical: m.padding,
        paddingHorizontal: variant === 3 ? 0 : m.space(m.circular ? 5 : 4),
        borderRadius: variant === 3 ? 0 : Math.min(m.panelRadius, m.height * 0.7),
        ...style,
      }}
    >
      {heading}
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        maxLength={280}
        accessibilityHint="Up to 280 characters"
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={c.muted}
        underlineColorAndroid="transparent"
        style={{
          ...u.input,
          flex: undefined,
          flexGrow: 1,
          lineHeight,
          minHeight: lineHeight * rows,
          textAlignVertical: 'top',
        }}
      />
      <View
        style={{
          ...u.between,
          flexWrap: 'wrap',
          alignContent: 'center',
          minHeight: footer ? m.height : undefined,
        }}
      >
        {footer}
        <Text
          style={[
            caption,
            numeric,
            { marginLeft: 'auto', textAlign: 'right', color: value.length === 280 ? c.danger : c.muted },
          ]}
        >
          {value.length} / 280
        </Text>
      </View>
    </View>
  )
}

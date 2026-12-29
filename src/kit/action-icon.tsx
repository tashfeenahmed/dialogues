import { decorativeSvg } from './accessibility'
import { memo, useEffect, useRef, useState } from 'react'
import Svg, { Path } from 'react-native-svg'
import { HoverPressable } from './interaction'
import { useReducedMotion } from './transitions'
import { confirmMs, type ActionName } from './icon-paths'
import { useActionPath } from './use-action-path'

type IconProps = {
  name: ActionName
  confirmed: boolean
  hovered?: boolean
  color: string
  size?: number
  strokeWidth?: number
  speed?: number
}

export const ActionIcon = memo(function ActionIcon({
  name,
  confirmed,
  hovered = false,
  size = 16,
  strokeWidth = 1.6,
  color,
  speed = 1,
}: IconProps) {
  const reduced = useReducedMotion()
  const path = useActionPath(name, confirmed, hovered, reduced, speed)
  return (
    <Svg
      {...decorativeSvg}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <Path d={path} />
    </Svg>
  )
})

export function IconDemo({
  onAction,
  previewHover,
  ...icon
}: Omit<IconProps, 'confirmed' | 'hovered'> & {
  previewHover?: boolean
  onAction?: (value: string) => void
}) {
  const [done, set] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const side = Math.max(44, (icon.size ?? 16) + 24)
  return (
    <HoverPressable
      accessibilityRole="button"
      accessibilityLiveRegion="polite"
      accessibilityLabel={icon.name + (done ? ' confirmed' : ' to checkmark')}
      style={{
        width: side,
        height: side,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: side / 2,
      }}
      hoverStyle={{ backgroundColor: icon.color + '0D' }}
      onPress={() => {
        clearTimeout(timer.current)
        set(true)
        onAction?.(icon.name)
        timer.current = setTimeout(() => set(false), confirmMs / Math.max(0.1, icon.speed ?? 1) + 730)
      }}
    >
      {({ hovered, pressed }) => (
        <ActionIcon {...icon} confirmed={done || !!previewHover} hovered={hovered || pressed} />
      )}
    </HoverPressable>
  )
}

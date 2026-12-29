import { type PointerEvent } from 'react'
import { sliderKey, sliderValue } from './slider'
import type { SliderInputProps } from './types'

export function SliderInput({
  label,
  value,
  disabled,
  onChange,
  onHoverValue,
  inset,
  focusRadius = 6,
}: SliderInputProps) {
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const node = event.currentTarget
    const captured = node.hasPointerCapture(event.pointerId)
    if (disabled || (!captured && (!onHoverValue || event.pointerType === 'touch'))) return
    const box = node.getBoundingClientRect()
    const next = sliderValue(event.clientX - box.left, box.width, (inset * box.width) / node.offsetWidth)
    if (!captured) return onHoverValue?.(next)
    if (next !== value) onChange(next, event.type === 'pointerdown' ? 'press' : 'drag')
  }
  return (
    <div
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: focusRadius,
        // Without an inset the artwork reaches both ends, so move the focus ring away from it.
        outlineOffset: inset ? undefined : 4,
        cursor: disabled ? 'default' : 'pointer',
        touchAction: 'none',
        userSelect: 'none',
      }}
      onPointerDown={(event) => {
        if (disabled || !event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        move(event)
      }}
      onPointerMove={move}
      onKeyDown={(event) => {
        if (disabled) return
        const next = sliderKey(event.key, value)
        if (next === undefined) return
        event.preventDefault()
        event.stopPropagation()
        if (next !== value) onChange(next, 'key')
      }}
    />
  )
}

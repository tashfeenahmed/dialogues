import { useRef } from 'react'
import { View, type GestureResponderEvent } from 'react-native'
import type { SliderInputProps } from './types'
import { sliderValue } from './slider'

export function SliderInput({ label, value, disabled, onChange, inset }: SliderInputProps) {
  const width = useRef(0)
  const move = (event: GestureResponderEvent, source: 'press' | 'drag') => {
    if (disabled || width.current <= 0) return
    const next = sliderValue(event.nativeEvent.locationX, width.current, inset)
    if (next !== value) onChange(next, source)
  }
  return (
    <View
      style={{ position: 'absolute', inset: 0 }}
      hitSlop={{ top: 9, bottom: 9, left: 0, right: 0 }}
      onLayout={(event) => {
        width.current = event.nativeEvent.layout.width
      }}
      accessible
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessibilityValue={{ min: 0, max: 100, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (disabled) return
        if (nativeEvent.actionName === 'increment' && value < 100) onChange(value + 1, 'key')
        if (nativeEvent.actionName === 'decrement' && value > 0) onChange(value - 1, 'key')
      }}
      onStartShouldSetResponder={() => !disabled}
      onResponderGrant={(event) => move(event, 'press')}
      onResponderMove={(event) => move(event, 'drag')}
      onResponderTerminationRequest={() => false}
    />
  )
}

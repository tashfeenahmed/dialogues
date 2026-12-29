import type { Id, Settings } from './catalog'

export type SliderInputProps = {
  label: string
  value: number
  inset: number
  disabled: boolean
  onChange: (value: number, source: 'press' | 'drag' | 'key') => void
  focusRadius?: number
  onHoverValue?: (value: number) => void
}
export type Props = {
  id: Id
  /** The label, variant, size and theme values. Every key is optional. */
  settings?: Partial<Settings>
  dark?: boolean
  /** Stops motion. Without it, components follow the reduced motion setting of the device. */
  paused?: boolean
  /** Called with the new value when someone uses the component. */
  onAction?: (value: string | number | boolean) => void
  /** Controlled text for a text field or text area. */
  value?: string
  onChangeText?: (text: string) => void
  /** Optional controlled like. The count excludes the current user's like. */
  liked?: boolean
  onLikedChange?: (liked: boolean) => void
  /** Replaces the built-in like sound. */
  onLikeSound?: (liked: boolean, volume: number) => void
  /** Controlled wake slider value, from zero to one hundred. */
  level?: number
  onLevelChange?: (level: number) => void
  /** Replaces the built-in wake slider sound. */
  onWakeSound?: (level: number, volume: number) => void
  /** The numbers of a sparkline. */
  values?: number[]
  /** The text that a copy button copies, as the first item. */
  options?: string[]
  /** Stretch a field to its containing column. */
  fullWidth?: boolean
  /** Use touch-sized targets. On by default in React Native, off on the web. */
  nativeSize?: boolean
  /** Page dots: advance without input. */
  autoPlay?: boolean
  /** Show a still frame of a moving component. */
  poster?: boolean
}

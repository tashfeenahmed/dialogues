import { createElement } from 'react'
import { playLikeSound, playWakeSound } from './expo-sounds'
import { DialoguesComponent, type DialoguesProps, type Id } from './kit'

export { ActionIcon, actionNames, type ActionName } from './kit'
export { base as defaultTheme, type Foundation as Theme } from './kit'
export type ComponentProps = Omit<DialoguesProps, 'id'>

function component(id: Id, defaults?: ComponentProps) {
  const Component = (props: ComponentProps) =>
    createElement(DialoguesComponent, { ...defaults, ...props, id })
  Component.displayName = 'Dialogues UI · ' + id
  return Component
}

export const Button = component('button')
export const IconButton = component('icon-button')
export const AnimatedIcons = component('animated-icons')
export const LikeButton = component('like', { onLikeSound: playLikeSound })
export const TextField = component('text')
export const Checkbox = component('check')
export const Switch = component('switch')
export const Slider = component('slider')
export const WakeSlider = component('wake-slider', {
  onWakeSound: playWakeSound,
})
export const Badge = component('badge')
export const StatusIndicator = component('status')
export const Avatar = component('avatar')
export const AgentAvatar = component('agent-avatar')
export const Divider = component('divider')
export const KeyboardShortcut = component('shortcut')
export const Spinner = component('spinner')
export const ProgressRing = component('ring')
export const ThinkingDots = component('dots')
export const PulseRings = component('pulse')
export const TextShimmer = component('shimmer')
export const TextLink = component('link')
export const ToggleButton = component('toggle')
export const FieldLabel = component('field-label')
export const HelperText = component('helper')
export const InlineCode = component('inline-code')
export const TextHighlight = component('highlight')
export const ColorSwatch = component('swatch')
export const ProgressBar = component('progress')
export const Sparkline = component('sparkline')
export const PageDots = component('page-dots')
export const TextArea = component('textarea')
export const CopyButton = component('copy')

import { actionNames } from './icon-paths'
import { agentShapes } from './agent-styles'
import { likeEffects, type LikeSurface } from './like-motion'
import { defaultBars, defaultLevel, wakeStyles } from './wake-motion'

// Each row is: id, name, variants, default label. A variant changes how a component looks, never what
// it is. `settings.variant` is an index into the list, so add new variants at the end.
const rows = [
  ['button', 'Button', ['Solid', 'Tinted', 'Outline', 'Ghost'], 'Continue'],
  ['icon-button', 'Icon button', ['Solid', 'Tinted', 'Outline', 'Ghost'], 'Save'],
  ['animated-icons', 'Animated icons', actionNames, 'Confirm'],
  ['like', 'Like button', likeEffects, 'Like'],
  ['text', 'Text field', ['Outline', 'Filled', 'Soft', 'Line'], 'Project name'],
  ['check', 'Checkbox', ['Classic', 'Tinted', 'Outline', 'Soft'], 'Include sources'],
  ['switch', 'Switch', ['Classic', 'Compact', 'Outline', 'Labels'], 'Auto-save'],
  ['slider', 'Slider', ['Volume', 'Level', 'Soft', 'Value'], 'Volume'],
  ['wake-slider', 'Wake slider', wakeStyles, 'Level'],
  ['badge', 'Badge', ['Soft', 'Solid', 'Outline', 'Dot'], 'In review'],
  ['status', 'Status indicator', ['Light', 'Solid', 'Outline', 'Dot'], 'Available'],
  ['avatar', 'Avatar', ['Portrait', 'Tinted', 'Outline', 'Minimal'], 'Ari Park'],
  ['agent-avatar', 'Agent avatar', agentShapes, 'Launch agent'],
  ['divider', 'Divider', ['Center', 'Start', 'Solid', 'Dotted'], 'Today'],
  ['shortcut', 'Keyboard shortcut', ['Outline', 'Bar', 'Soft', 'Contrast'], 'Command menu'],
  ['spinner', 'Spinner', ['Arc', 'Double', 'Dots', 'Trail'], 'Loading'],
  ['ring', 'Progress ring', ['Classic', 'Gauge', 'Steps', 'Orbit'], 'Processing'],
  ['dots', 'Thinking dots', ['Bounce', 'Pulse', 'Relay', 'Grid'], 'Thinking'],
  ['pulse', 'Pulse rings', ['Radar', 'Soft', 'Outline', 'Solid'], 'Recording'],
  [
    'shimmer',
    'Text shimmer',
    ['Sweep', 'Wave', 'Pulse', 'Glint'],
    'Reading the project brief and three recent reports. Comparing launch dates, checking each source and grouping the open questions before writing a short summary for the team.',
  ],
  ['link', 'Text link', ['Plain', 'Arrow', 'External', 'Soft'], 'Read the guide'],
  ['toggle', 'Toggle button', ['Soft', 'Solid', 'Outline', 'Icon'], 'Favorite'],
  ['field-label', 'Field label', ['Required', 'Optional', 'Hint', 'Numbered'], 'Project name'],
  ['helper', 'Helper text', ['Hint', 'Success', 'Warning', 'Error'], 'Use at least eight characters'],
  ['inline-code', 'Inline code', ['Soft', 'Outline', 'Tint', 'Plain'], 'npm run build'],
  ['highlight', 'Text highlight', ['Wash', 'Underline', 'Inverse', 'Marker'], 'components'],
  ['swatch', 'Color swatch', ['Label', 'Tones', 'Stack', 'Checked'], 'Neutral'],
  ['progress', 'Progress bar', ['Line', 'Segments', 'Thin', 'Striped'], 'Uploading'],
  ['sparkline', 'Sparkline', ['Line', 'Area', 'Bars', 'Steps'], 'Weekly visits'],
  ['page-dots', 'Page dots', ['Stretch', 'Dots', 'Lines', 'Numbers'], 'Slide'],
  ['textarea', 'Text area', ['Outline', 'Filled', 'Soft', 'Line'], 'Add a description'],
  ['copy', 'Copy button', ['Soft', 'Outline', 'Solid', 'Icon'], 'Copy link'],
] as const

export type Id = (typeof rows)[number][0]
export type Entry = {
  id: Id
  name: string
  /** The name of the export in dialogues-ui.ts. */
  componentName: string
  variants: readonly string[]
  label: string
}
export const catalog: Entry[] = rows.map(([id, name, variants, label]) => ({
  id,
  name,
  componentName: name.replace(/(^|\s)([a-z])/gi, (_, _space, letter: string) => letter.toUpperCase()),
  variants,
  label,
}))
export const findEntry = (id: Id) => catalog.find((entry) => entry.id === id) ?? catalog[0]

export const accents = [
  '#345CE8',
  '#916BFF',
  '#E978C0',
  '#FF8154',
  '#F3B749',
  '#34C995',
  '#26BDDF',
  '#18181B',
]
export type Shape = 'rounded' | 'square' | 'circular' | 'custom'
export type SizePreset = 'small' | 'medium' | 'large'
export function sizeFactor(size: SizePreset = 'medium') {
  return size === 'small' ? 0.85 : size === 'large' ? 1.2 : 1
}
// The three spinner diameters span inline, control and standalone use.
export function spinnerDiameter(size: number, preset: SizePreset, scale = 100) {
  const ratio = preset === 'small' ? 2 / 3 : preset === 'large' ? 1.5 : 1
  return Math.max(8, Math.round((size * ratio * scale) / 100))
}

const roundedRadius = 12
const circularRadius = 40
export function shapeForRadius(radius: number): Shape {
  return radius === 0 ? 'square' : radius === roundedRadius ? 'rounded' : 'custom'
}
export function shapeSettings(shape: Shape, custom = roundedRadius) {
  const radius =
    shape === 'square'
      ? 0
      : shape === 'circular'
        ? circularRadius
        : shape === 'rounded'
          ? roundedRadius
          : custom
  return { shape, radius }
}

/** The default theme. Pass any of these in `settings` to change one component. */
export const base = {
  accent: accents[7],
  ...shapeSettings('circular'),
  font: 'System',
  weight: 1.6,
  typeSize: 14,
  scale: 100,
  space: 4,
}
export type Foundation = typeof base & { sizePreset?: SizePreset }
export type Settings = Foundation & {
  sizePreset: SizePreset
  variant: number
  label: string
  size: number
  speed: number
  energy: number
  detail: number
  showLabel: boolean
  showIcon: boolean
  /** Agent avatar: a hex color, or `auto` to follow the shape. */
  avatarColor?: string
  /** Like button: the number of likes before the current user's. */
  count?: number
  showCount?: boolean
  rose?: boolean
  surface?: LikeSurface
  /** Wake slider: the number of bars and the starting level. */
  bars?: number
  level?: number
  sound?: boolean
  volume?: number
}

export const filledFieldVariant = 1
const sizes: Partial<Record<Id, number>> = {
  'animated-icons': 36,
  'agent-avatar': 112,
  pulse: 140,
  ring: 124,
  spinner: 24,
  dots: 14,
  avatar: 80,
  shimmer: 27,
}
/** The settings a component starts with, before your own are applied. */
export function initial({ id, label }: Entry): Settings {
  return {
    ...base,
    sizePreset: 'medium',
    label,
    variant: id === 'text' || id === 'textarea' ? filledFieldVariant : 0,
    ...(id === 'agent-avatar' && { avatarColor: 'auto' }),
    ...(id === 'wake-slider' && {
      bars: defaultBars,
      level: defaultLevel,
      sound: true,
      volume: 48,
    }),
    ...(id === 'like' && {
      count: 1299,
      showCount: true,
      sound: true,
      volume: 65,
      rose: true,
      surface: 'Auto' as const,
    }),
    size: sizes[id] ?? 46,
    speed: 1,
    energy: 65,
    detail: 60,
    showLabel: id === 'divider' || id === 'wake-slider',
    showIcon: id !== 'text',
  }
}

export { palette, contrast, contrastRatio, readable, mix } from './colors'

import { Platform } from 'react-native'

const apple =
  Platform.OS === 'ios' ||
  (Platform.OS === 'web' && typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform))

export const modifier = apple ? '⌘' : 'Ctrl'
export const commandKey = modifier + ' K'
export const commandName = apple ? 'Command K' : 'Control K'

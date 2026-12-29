import { Platform } from 'react-native'

export function family(font: string, bold: boolean) {
  if (Platform.OS === 'web') return font === 'System' ? 'system-ui' : font + ' Variable'
  return font === 'System' ? undefined : font + (bold ? 'Semi' : 'Regular')
}

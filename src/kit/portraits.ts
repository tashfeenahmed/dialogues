import { createElement } from 'react'
import { Image, type ImageStyle, type ImageSourcePropType } from 'react-native'

const source: ImageSourcePropType = require('./assets/portraits.png')
export function PortraitSheet({ style }: { style: ImageStyle }) {
  return createElement(Image, { source, accessible: false, fadeDuration: 0, style })
}

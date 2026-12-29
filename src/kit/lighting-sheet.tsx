import { Image } from 'react-native'

const source = require('./assets/agent-lighting.png')
export function LightingSheet({
  style,
}: {
  style: { position: 'absolute'; top: number; left: number; width: number; height: number }
}) {
  return <Image accessible={false} aria-hidden source={source} fadeDuration={0} style={style} />
}

import type { CSSProperties } from 'react'
import uri from './assets/agent-lighting.png'

// Let the browser share the decoded texture and paint it on the first render.
export function LightingSheet({ style }: { style: CSSProperties }) {
  return <img alt="" aria-hidden draggable={false} src={uri} style={{ ...style, maxWidth: 'none' }} />
}

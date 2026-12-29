import { createElement, type CSSProperties } from 'react'
import uri from './assets/portraits.png'

// A real img paints even before the editor starts. The outer avatar supplies its label.
export function PortraitSheet({ style }: { style: CSSProperties }) {
  return createElement('img', {
    src: uri,
    alt: '',
    'aria-hidden': true,
    draggable: false,
    style: { ...style, maxWidth: 'none' },
  })
}

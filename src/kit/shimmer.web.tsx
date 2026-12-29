import { useLayoutEffect, useRef } from 'react'
import { shimmerProfile, type ShimmerProps } from './shimmer-profile'

// Animate one text run to retain kerning and shaping, even in a long label.
export function Shimmer({ s, dark, paused }: ShimmerProps) {
  const node = useRef<HTMLSpanElement>(null)
  const animation = useRef<Animation | null>(null)
  const { base, high, stops, duration, style } = shimmerProfile(s, dark)
  const pulse = s.variant === 2
  useLayoutEffect(() => {
    if (!node.current?.animate) return
    const frames = pulse
      ? [{ color: base }, { color: high }, { color: base }]
      : [{ backgroundPosition: '100% 50%' }, { backgroundPosition: '0% 50%' }]
    const loop = node.current.animate(frames, {
      duration: 1000,
      iterations: Infinity,
      easing: pulse ? 'ease-in-out' : 'linear',
    })
    loop.currentTime = 420
    animation.current = loop
    return () => {
      loop.cancel()
      animation.current = null
    }
  }, [s.variant, base, high, pulse])
  useLayoutEffect(() => {
    const loop = animation.current
    if (!loop) return
    loop.playbackRate = 1000 / duration
    if (paused) loop.pause()
    else loop.play()
  }, [duration, paused, s.variant, base, high])
  const gradient = stops
    .map(({ at, color }) => color + ' ' + (((1 + at) * 100) / 3).toFixed(3) + '%')
    .join(', ')
  return (
    <span
      ref={node}
      style={{
        ...style,
        lineHeight: style.lineHeight + 'px',
        display: 'inline-block',
        maxWidth: '100%',
        overflowWrap: 'anywhere',
        ...(pulse
          ? { color: high }
          : {
              color: 'transparent',
              backgroundColor: base,
              backgroundImage: 'linear-gradient(100deg, ' + gradient + ')',
              backgroundSize: '300% 100%',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              backgroundPosition: '58% 50%',
            }),
      }}
    >
      {s.label || ' '}
    </span>
  )
}

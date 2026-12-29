import { useEffect, useRef, useState } from 'react'
import { confirmMs, restoreMs, iconPaths, restorePath, type ActionName } from './icon-paths'

// Only the changing glyph renders on a frame. A reversal starts at its
// visible position, even if the pointer leaves during the confirmation.
export function useActionPath(
  name: ActionName,
  confirmed: boolean,
  hovered: boolean,
  reduced: boolean,
  speed = 1,
) {
  const [frame, paint] = useState({ progress: Number(confirmed), hover: 0, restoring: false })
  const current = useRef(frame)
  const hoverTarget = hovered && !confirmed && !reduced
  useEffect(() => {
    const from = current.current
    const restoring = from.progress === 1 || (from.progress > 0 && from.restoring)
    const to = { progress: Number(confirmed), hover: Number(hoverTarget), restoring }
    if (from.hover === to.hover && from.progress === to.progress) return
    if (reduced) {
      current.current = to
      paint(to)
      return
    }
    // Each phase in iconPaths has its own easing. A linear clock keeps the
    // stroke speed constant on reversals and independent of hover changes.
    const distance = Math.abs(to.progress - from.progress)
    const duration = distance * (restoring ? restoreMs : confirmMs)
    const hoverDuration = from.hover === to.hover ? 0 : 160
    let id: number
    const start = performance.now()
    const draw = () => {
      const elapsed = (performance.now() - start) * Math.max(0.1, speed)
      const t = duration ? Math.min(1, elapsed / duration) : 1
      const u = hoverDuration ? Math.min(1, elapsed / hoverDuration) : 1
      current.current = {
        restoring,
        progress: t === 1 ? to.progress : from.progress + (to.progress - from.progress) * t,
        hover: u === 1 ? to.hover : from.hover + (to.hover - from.hover) * u * u * (3 - 2 * u),
      }
      paint(current.current)
      if (t < 1 || u < 1) id = requestAnimationFrame(draw)
    }
    id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  }, [confirmed, hoverTarget, reduced, speed])
  return frame.restoring
    ? restorePath(name, frame.progress, frame.hover)
    : iconPaths(name, frame.progress, frame.hover).path
}

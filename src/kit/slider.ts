export function sliderValue(position: number, width: number, inset: number) {
  const available = width - inset * 2
  if (available <= 0) return 0
  return Math.round(100 * Math.max(0, Math.min(1, (position - inset) / available)))
}

export function sliderKey(key: string, value: number) {
  switch (key) {
    case 'Home':
      return 0
    case 'End':
      return 100
    case 'PageUp':
      return Math.min(100, value + 10)
    case 'PageDown':
      return Math.max(0, value - 10)
    case 'ArrowUp':
    case 'ArrowRight':
      return Math.min(100, value + 1)
    case 'ArrowDown':
    case 'ArrowLeft':
      return Math.max(0, value - 1)
  }
}

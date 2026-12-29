// Ordered series colors for charts. Keep ordinary controls on the chosen accent.
// Categories also carry labels, values and separate hit targets.
const night = ['#8366FF', '#00DCA3', '#FF792F', '#FF388E', '#2CA2FF'] as const
const day = ['#6034FB', '#008B61', '#DB5100', '#E00069', '#006DF6'] as const

export function chartColors(dark: boolean) {
  return dark ? night : day
}
export function chartInk(dark: boolean, accent: string, chosen: string) {
  return chosen.toUpperCase() === '#18181B' ? chartColors(dark)[0] : accent
}

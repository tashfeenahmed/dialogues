// The order is part of the exported recipe. Keep shape and paint independent.
export const agentShapes = ['Clover', 'Drop', 'Bloom', 'Pebble', 'Cloud', 'Star', 'Oval', 'Mochi'] as const
export const agentPaints = [
  ['Cobalt', '#416AFF', '#1632AD'],
  ['Tangerine', '#FF862E', '#D7480B'],
  ['Berry', '#F45091', '#B01D56'],
  ['Mint', '#26C991', '#067D65'],
  ['Sky', '#39BBE9', '#155EAC'],
  ['Honey', '#FFCB35', '#DE810D'],
  ['Grape', '#9660F6', '#542EA6'],
  ['Lime', '#ADDC39', '#619F1C'],
] as const
export type AgentShape = (typeof agentShapes)[number]
export function agentPaint(variant: number, override?: string) {
  return override && /^#[0-9a-f]{6}$/i.test(override) ? override : (agentPaints[variant] ?? agentPaints[0])[1]
}

import type { AgentShape } from './agent-styles'

// Each silhouette is drawn on a 100-unit square. The face is placed at the
// optical center of the solid part of the shape, away from the outer lobes.
type Sculpture = {
  path: string
  face: [x: number, y: number]
  lobes?: [x: number, y: number, radius: number][]
}
export const bodies: Record<AgentShape, Sculpture> = {
  Clover: {
    path: 'M50 10C65 10 77 -3 90 12C103 26 90 38 90 50C90 64 102 78 88 90C75 102 63 90 50 90C37 90 24 103 11 89C-2 76 10 63 10 50C10 36 -2 23 12 10C24 -2 37 10 50 10Z',
    face: [50, 50],
    lobes: [
      [26, 26, 26],
      [77, 26, 25],
      [28, 74, 26],
      [75, 74, 25],
    ],
  },
  Drop: {
    path: 'M50 3C61 3 78 23 88 39C105 68 84 96 50 96C16 96 -4 68 12 40C21 25 38 3 50 3Z',
    face: [50, 55],
    lobes: [[50, 30, 27]],
  },
  Bloom: {
    path: 'M50 14C67 -4 90 12 84 33C105 38 101 67 82 68C88 90 63 103 49 85C34 103 10 90 17 68C-3 64 -3 37 16 32C10 10 35 -4 50 14Z',
    face: [50, 49],
    lobes: [
      [33, 28, 21],
      [68, 28, 21],
      [80, 50, 21],
      [66, 72, 21],
      [32, 72, 21],
      [20, 50, 21],
    ],
  },
  Pebble: {
    path: 'M50 4C75.4 4 96 24.6 96 50C96 75.4 75.4 96 50 96C24.6 96 4 75.4 4 50C4 24.6 24.6 4 50 4Z',
    face: [50, 49],
  },
  Cloud: {
    path: 'M27 86C-2 86 -5 43 16 36C19 17 34 8 50 15C69 5 87 20 85 39C105 48 99 84 77 84C64 85 40 86 27 86Z',
    face: [50, 51],
    lobes: [
      [39, 37, 26],
      [66, 36, 25],
      [25, 60, 26],
      [75, 60, 26],
    ],
  },
  Star: {
    path: 'M36 17Q50 -9 64 17Q70 29 81 30C101 32 102 48 87 60Q78 66 81 78C85 97 71 101 56 91Q50 87 43 91C25 102 15 93 19 77Q22 65 11 58C-3 47 0 32 19 30Q31 29 36 17Z',
    face: [50, 51],
    lobes: [
      [50, 28, 22],
      [23, 47, 19],
      [76, 47, 19],
      [32, 74, 20],
      [68, 74, 20],
    ],
  },
  Oval: {
    path: 'M50 3C70.43 3 87 24.04 87 50C87 75.96 70.43 97 50 97C29.57 97 13 75.96 13 50C13 24.04 29.57 3 50 3Z',
    face: [50, 50],
  },
  Mochi: {
    path: 'M50 11C79 11 96 37 97 65C98 79 87 88 75 88C65 88 62 84 50 84C38 84 34 89 23 88C9 87 2 78 3 63C5 36 22 11 50 11Z',
    face: [49, 52],
    lobes: [
      [23, 68, 23],
      [75, 68, 23],
    ],
  },
}

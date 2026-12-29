import { wakePitch } from './wake-motion'
import wake from './assets/wake.wav'
import up from './assets/like.wav'
import down from './assets/unlike.wav'

// Load only after intent to interact. A quick reversal cancels the previous cue.
function pairedCue(off: string, on: string) {
  let pair: HTMLAudioElement[] | undefined
  let current: HTMLAudioElement | undefined
  function prepare() {
    if (typeof Audio !== 'undefined' && !pair) pair = [new Audio(off), new Audio(on)]
  }
  function play(active: boolean, volume: number) {
    try {
      prepare()
      if (!pair) return
      current?.pause()
      const cue = pair[Number(active)]
      current = cue
      cue.volume = volume
      cue.currentTime = 0
      void cue.play().catch(() => {})
    } catch {
      // Embedded browsers can disable media playback. The toggle still works.
    }
  }
  return { prepare, play }
}
const likes = pairedCue(down, up)

export const prepareLikeSound = likes.prepare
export const playLikeSound = likes.play

// Small pitched samples are loaded on demand, then reused for every gesture.
function pitchedCue(source: string) {
  let player: HTMLAudioElement | undefined
  function prepare() {
    if (!player && typeof Audio !== 'undefined') {
      player = new Audio(source)
      player.preservesPitch = false
    }
  }
  function play(rate: number, volume: number) {
    try {
      prepare()
      if (!player) return
      player.volume = volume
      player.playbackRate = rate
      player.currentTime = 0
      void player.play().catch(() => {})
    } catch {
      // Media restrictions should never interrupt the interaction.
    }
  }
  return { prepare, play }
}

const ticks = pitchedCue(wake)

export const prepareWakeSound = ticks.prepare

export const playWakeSound = (level: number, volume: number) => ticks.play(wakePitch(level), volume)

import { requireOptionalNativeModule } from 'expo'
import { Image } from 'react-native'
import { wakePitch } from './kit/wake-motion'

// Expo Go includes the native audio player. A standalone app can supply the same module, or play its
// own feedback with the sound callbacks.
type Player = {
  volume: number
  shouldCorrectPitch: boolean
  setPlaybackRate(rate: number): void
  play(): void
  pause(): void
  seekTo(seconds: number): Promise<void>
  release(): void
}
type AudioModule = {
  AudioPlayer: new (source: { uri: string }, interval: number, keepActive: boolean, buffer: number) => Player
}

function soundBank(assets: number[]) {
  let players: Player[] = []
  let release: ReturnType<typeof setTimeout> | undefined
  let generation = 0
  const started = new WeakSet<Player>()
  function prepare() {
    if (!players.length) {
      const audio = requireOptionalNativeModule<AudioModule>('ExpoAudio')
      if (!audio) return
      try {
        for (const asset of assets) {
          const { uri } = Image.resolveAssetSource(asset)!
          players.push(new audio.AudioPlayer({ uri }, 500, false, 0))
        }
      } catch {
        dispose()
        return
      }
    }
    clearTimeout(release)
    release = setTimeout(dispose, 5000)
  }
  function dispose() {
    generation++
    players.forEach((player) => player.release())
    players = []
  }
  function play(index: number, volume: number, rate?: number) {
    prepare()
    const cue = players[index]
    if (!cue) return
    const stamp = ++generation
    players.forEach((player) => {
      if (player !== cue) player.pause()
    })
    cue.volume = volume
    if (rate !== undefined) {
      cue.shouldCorrectPitch = false
      cue.setPlaybackRate(rate)
    }
    if (!started.has(cue)) {
      started.add(cue)
      cue.play()
      return
    }
    void cue
      .seekTo(0)
      .then(() => {
        if (stamp === generation) cue.play()
      })
      .catch(() => {})
  }
  return { prepare, play }
}
const likes = soundBank([require('./kit/assets/unlike.wav'), require('./kit/assets/like.wav')])
const wake = soundBank([require('./kit/assets/wake.wav')])
export const prepareLikeSound = likes.prepare
export const prepareWakeSound = wake.prepare
export const playLikeSound = (liked: boolean, volume: number) => likes.play(Number(liked), volume)
export const playWakeSound = (level: number, volume: number) => wake.play(0, volume, wakePitch(level))

import { useEffect, useReducer, useRef } from 'react'

export const modes = {
  focus: { name: '专注', initial: 25, max: 30 },
  deep: { name: '长专注', initial: 50, max: 60 },
  rest: { name: '休息', initial: 5, max: 30 },
  demo: { name: '快速体验', initial: 10, max: 10 },
}
export type Mode = keyof typeof modes
export type Phase = 'ready' | 'playing' | 'paused' | 'done'
export type Entry = { mode: Mode; seconds: number; end: number }
type State = {
  mode: Mode; phase: Phase; duration: number; remaining: number; end: number
  sound: boolean; history: Entry[]
}

export const unit = (mode: Mode) => mode === 'demo' ? 1 : 60
export const timeString = (sec: number) => {
  const pad = (v: number) => String(v).padStart(2, '0')
  return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60)
}
const key = 'tempo.session.v1'
function ready(mode: Mode, amount: number = modes[mode].initial) {
  const duration = Math.max(1, Math.min(modes[mode].max, Math.round(amount))) * unit(mode)
  return { mode, phase: 'ready' as const, duration, remaining: duration * 1000, end: 0 }
}

function finish(state: State): State {
  const { mode, duration, end, history } = state
  return { ...state, phase: 'done', remaining: 0, history: [
    { mode, seconds: duration, end }, ...history.filter(item => item.end !== end),
  ] }
}

function load(): State {
  const initial = { ...ready('focus'), history: [], sound: true }
  try {
    const saved: State = JSON.parse(localStorage.getItem(key) || 'null')
    if (!saved || !Object.hasOwn(modes, saved.mode) || !Array.isArray(saved.history)
      || !Number.isFinite(saved.duration) || !Number.isFinite(saved.end)) return initial
    if (saved.phase !== 'playing') return saved
    if (saved.end <= Date.now()) return finish(saved)
    return { ...saved, remaining: saved.end - Date.now() }
  } catch { return initial }
}

type Action =
  | { type: 'set'; mode: Mode; amount?: number }
  | { type: 'toggle' | 'tick'; now: number }
  | { type: 'reset' | 'sound' }

function update(s: State, a: Action): State {
  switch (a.type) {
    case 'sound': return { ...s, sound: !s.sound }
    case 'set': return { ...s, ...ready(a.mode, a.amount) }
    case 'reset': return { ...s, ...ready(s.mode, s.phase === 'ready' ? undefined : s.duration / unit(s.mode)) }
    case 'tick':
    case 'toggle': {
      if (s.phase === 'playing') {
        const remaining = Math.min(s.duration * 1000, s.end - a.now)
        if (remaining <= 0) return finish(s)
        return { ...s, remaining, phase: a.type === 'tick' ? 'playing' : 'paused' }
      }
      if (a.type === 'tick') return s
      const remaining = s.phase === 'paused' ? s.remaining : s.duration * 1000
      return { ...s, remaining, phase: 'playing', end: a.now + remaining }
    }
  }
}

// Create the audio context only after a user gesture.
let audio: AudioContext | undefined
function tone(frequency: number, gain: number, length: number, after = 0) {
  if (!window.AudioContext) return
  const ctx = audio ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  const at = ctx.currentTime + after
  const osc = ctx.createOscillator(), env = ctx.createGain()
  osc.frequency.value = frequency
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + 0.003)
  env.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(env).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

export function useTempo() {
  const [s, dispatch] = useReducer(update, undefined, load)
  const playing = s.phase === 'playing'
  const previous = useRef(s.phase)
  const lastClick = useRef(0)

  useEffect(() => {
    if (s.phase === 'done' && previous.current === 'playing' && s.sound) {
      tone(587.33, 0.11, 1.1)
      tone(880, 0.09, 1.2, 0.16)
      tone(1174.66, 0.06, 1.5, 0.36)
    }
    previous.current = s.phase
    // A running session is restored from its deadline. Never write at frame rate.
    if (playing) document.title = timeString(Math.ceil(s.remaining / 1000)) + ' · Tempo'
    else document.title = s.phase === 'done' ? '已完成 · Tempo' : 'Tempo'
    try { localStorage.setItem(key, JSON.stringify(s)) } catch { /* private mode */ }
  }, [s.phase, s.end, s.duration, s.mode, s.sound, s.history])

  useEffect(() => {
    if (!playing) return
    const tick = () => {
      const now = Date.now()
      dispatch({ type: 'tick', now })
      const text = timeString(Math.ceil(Math.max(0, s.end - now) / 1000)) + ' · Tempo'
      if (document.title !== text) document.title = text
    }
    // The short demo moves 36°/s. Normal focus sessions move just 0.2°/s.
    let frame = 0
    const animate = () => {
      tick()
      frame = requestAnimationFrame(animate)
    }
    const interval = s.mode === 'demo' ? undefined : window.setInterval(tick, 120)
    if (s.mode === 'demo') frame = requestAnimationFrame(animate)
    document.addEventListener('visibilitychange', tick)
    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [playing, s.end, s.mode])

  function set(mode: Mode, amount?: number) {
    const now = performance.now()
    if (s.sound && now - lastClick.current > 34) {
      tone(amount && amount % 5 === 0 ? 1150 : 820, 0.036, 0.045)
      lastClick.current = now
    }
    dispatch({ type: 'set', mode, amount })
  }
  function toggle() {
    if (s.sound) tone(playing ? 392 : 659.25, 0.065, 0.23)
    dispatch({ type: 'toggle', now: Date.now() })
  }
  function sound() {
    if (!s.sound) tone(880, 0.06, 0.22)
    dispatch({ type: 'sound' })
  }
  return { ...s, set, toggle, soundToggle: sound, reset: () => dispatch({ type: 'reset' }) }
}

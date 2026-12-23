import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { modes, unit, type Mode, type Phase } from './useTempo'

const rad = Math.PI / 180
const clamp = (x: number, low = 0, high = 1) => Math.max(low, Math.min(x, high))
const point = (angle: number, r: number) => [Math.sin(angle * rad) * r, -Math.cos(angle * rad) * r].join(',')
const degrees = (x: number, y: number) => (Math.atan2(x, -y) / rad + 360) % 360

// Integrate the opening angle independently of the timer. Interrupting a snap
// or changing the target in flight preserves both position and velocity.
function useOpening(target: number, direct: boolean) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [angle, draw] = useState(reduced ? target : 0)
  const motion = useRef({ angle, velocity: 0 })
  useLayoutEffect(() => {
    const m = motion.current
    if (direct || reduced) {
      m.velocity = 0
      draw(m.angle = target)
      return
    }
    let prev = performance.now(), id: number
    const step = (now: number) => {
      const dt = clamp((now - prev) / 1000, 0.001, 0.032)
      prev = now
      const k = Math.abs(m.angle - target) > 32 ? 12 : 21
      const d = m.angle - target, a = m.velocity + k * d
      m.angle = target + (d + a * dt) * Math.exp(-k * dt)
      m.velocity = (m.velocity - k * a * dt) * Math.exp(-k * dt)
      if (Math.abs(m.angle - target) < 0.025 && Math.abs(m.velocity) < 0.2) {
        m.velocity = 0
        draw(m.angle = target)
        return
      }
      draw(m.angle)
      id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [target, direct, reduced])
  return clamp(angle, 0, 360)
}

const colors = {
  vermilion: ['#b82606', '#ed3a0c', '#ff5623', '#ff7144', '#ff4a14', '#ed3104', '#ce2805'],
  blue: ['#17349c', '#2647da', '#416bff', '#7799ff', '#426aff', '#3457ed', '#173ebd'],
}

// All facets share the same gradients. Moving the outside crease only
// changes the last fold, so the paper does not stretch as time elapses.
export const Paper = memo(function Paper({ angle, blue }: { angle: number; blue: boolean }) {
  const c = blue ? colors.blue : colors.vermilion
  const r = 176
  const half = 6 * rad
  const w = r * Math.sin(half)
  const y = -r * Math.cos(half)
  const count = Math.ceil(angle / 12)
  return <g className="paper">
    <defs>
      <linearGradient id="a" x1="0" y1=".7" x2="1" y2=".65">
        <stop stopColor={c[0]}/><stop offset=".52" stopColor={c[1]}/>
        <stop offset="1" stopColor={c[2]}/>
      </linearGradient>
      <linearGradient id="b" x1="0" y1=".5" x2="1" y2=".5">
        <stop stopColor={c[3]}/><stop offset=".7" stopColor={c[4]}/>
        <stop offset="1" stopColor={c[5]}/>
      </linearGradient>
      <radialGradient id="shade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={r}>
        <stop stopColor={blue ? '#09186d' : '#6b1200'} stopOpacity=".62"/>
        <stop offset=".28" stopColor={c[6]} stopOpacity=".32"/>
        <stop offset=".86" stopColor={c[6]} stopOpacity="0"/>
        <stop offset="1" stopColor="#fffbef" stopOpacity=".045"/>
      </radialGradient>
      <path id="pleat" d={'M0 0 L' + -w + ' ' + y + ' L0 -183 L' + w + ' ' + y + 'Z'}/>
    </defs>
    {Array.from({ length: count }, (_, i) => {
      const open = Math.min(12, angle - 12*i)
      const mid = 12*i + open / 2
      const light = Math.sin((mid - 45) * rad)
      return <g key={i} transform={'rotate(' + mid + ') scale(' + (Math.tan(open * rad / 2) / Math.tan(half) + 0.0005) + ' 1)'}>
        <use href="#pleat" fill={c[6]} stroke={c[6]} strokeWidth=".65"/>
        <path d={'M0 0 L' + -w + ' ' + y + ' L0 -183Z'} fill="url(#a)"/>
        <path d={'M0 0 L0 -183 L' + w + ' ' + y + 'Z'} fill="url(#b)"/>
        <use href="#pleat" fill={light > 0 ? '#790f00' : '#fff5da'} opacity={Math.abs(light) * (light > 0 ? .11 : .08)}/>
        <use href="#pleat" fill="url(#shade)"/>
        <path d="M0 -183 L0 -13" stroke="#fff4cf" strokeOpacity=".24" strokeWidth=".65"/>
      </g>
    })}
  </g>
})

export const Scale = memo(function Scale({max, labels = true, first = 0, count = 120}:
  {max: number; labels?: boolean; first?: number; count?: number}) {
  return <g className="scale" fill="currentColor">
    {Array.from({length:count}, (_, index) => {
      const i = first + index
      const major = i % (max === 10 ? 12 : 20) === 0
      const tick = i % (max === 60 ? 2 : 4) === 0
      return <path key={i} d={'M0 -191 v-' + (major ? 12 : tick ? 7 : 3)} transform={'rotate(' + i * 3 + ')'}
        stroke="currentColor" opacity={major ? 1 : tick ? .9 : .48} strokeWidth={major ? 1.8 : tick ? 1.3 : 1}/>
    })}
    {labels && Array.from({length:max === 10 ? 10 : 6}, (_, i) =>
      <text key={i} textAnchor="middle" dy=".35em" transform={'translate(' + point(i * (max === 10 ? 36 : 60), 216) + ')'}>
        {String(max === 10 ? i : max*i/6).padStart(2,'0')}
      </text>)}
  </g>
})

export function Print({mode, seconds}: {mode: Mode; seconds: number}) {
  const n = Math.ceil(30 * seconds / unit(mode) / modes[mode].max)
  return <svg viewBox="-51 -51 102 102" aria-hidden="true" className="print">
    {Array.from({ length:n }, (_, i) => <g key={i} transform={'rotate(' + i*12 + ')'}>
      <path d="M0 0V-47L5 -49L9.8 -46Z" fill={mode==='rest' ? '#335fee' : '#ff4b1b'}/>
      <path d="M0 0V-47L5 -49Z" opacity=".14"/>
    </g>)}
    <circle r="3.5" fill="currentColor"/>
  </svg>
}

interface DialProps {
  mode: Mode; phase: Phase; duration: number; remaining: number
  set: (mode: Mode, amount: number) => void
}

export function Dial({ mode, phase, duration, remaining, set }: DialProps) {
  const max = modes[mode].max
  const amount = duration / unit(mode)
  const canEdit = phase === 'ready'
  const drag = useRef<{ id: number; prev: number; pos: number; amount: number } | null>(null)
  const [dragAngle, move] = useState<number|null>(null)
  const ratio = remaining / 1000 / unit(mode) / max
  const angle = useOpening(dragAngle ?? ratio * 360, dragAngle !== null || phase === 'playing' || phase === 'done')
  const text = mode === 'demo' ? '秒' : '分钟'
  const change = (val: number) => {
    const next = clamp(val, 1, max)
    if (next !== amount) set(mode, next)
  }
  useEffect(() => {
    if (!canEdit) { drag.current = null; move(null) }
  }, [canEdit])
  function read(e: PointerEvent<HTMLDivElement>) {
    const b = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - b.x - b.width / 2, y = e.clientY - b.y - b.height / 2
    if (Math.hypot(x, y) < b.width * .065) return null
    return degrees(x, y)
  }
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!canEdit || e.button !== 0 || drag.current) return
    const a = read(e)
    if (a === null) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const pos = a < 2 && amount >= max / 2 ? 360 : clamp(a, 360 / max, 360)
    drag.current = { id:e.pointerId, prev:a, pos, amount:Math.round(pos * max / 360) }
    change(drag.current.amount)
  }
  function adjust(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const a = read(e)
    if (a === null) return
    // Keep the raw angle through a turn past 12. On reversal the handle
    // rejoins the pointer on the same tick, without accumulating an offset.
    d.pos += (a - d.prev + 540) % 360 - 180
    d.prev = a
    const pos = clamp(d.pos, 360 / max, 360)
    move(pos)
    const n = Math.round(pos * max / 360)
    if (d.amount !== n) { d.amount = n; set(mode, n) }
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return
    drag.current = null
    move(null)
  }
  function key(e: KeyboardEvent<HTMLDivElement>) {
    if (!canEdit) return
    const map: Record<string, number> = {
      ArrowLeft:amount-1, ArrowDown:amount-1, ArrowRight:amount+1, ArrowUp:amount+1,
      Home:1, End:max, PageUp:amount+5, PageDown:amount-5,
    }
    if (map[e.key] !== undefined) { e.preventDefault(); change(map[e.key]) }
  }
  return <div className="dial absolute" aria-hidden={phase === 'done'}
    role="slider" aria-label="拨动扇面调节时长" aria-disabled={!canEdit}
    aria-valuemin={1} aria-valuemax={max} aria-valuenow={amount} aria-valuetext={amount + text}
    tabIndex={canEdit ? 0 : -1}
    onPointerDown={begin} onPointerMove={adjust} onLostPointerCapture={end} onPointerUp={end}
    onPointerCancel={end} onKeyDown={key}
    onWheel={e => { if (canEdit && e.deltaY) change(amount - Math.sign(e.deltaY)) }}>
    <svg viewBox="-225 -225 450 450" className="block w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="peg" x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#484740"/><stop offset="1" stopColor="#151510"/>
        </linearGradient>
      </defs>
      <Scale max={max}/>
      <Paper angle={angle} blue={mode === 'rest'}/>
      <g className="pin" transform={'rotate('+angle+')'}>
        <rect x="-3" y="-204" width="6" height="18" rx="3" fill="var(--accent)" />
      </g>
      <circle r="13" cy="1" fill="#141311" opacity=".2"/>
      <circle r="12" fill="url(#peg)"/>
      <circle r="3.3" cy="-.4" fill="#fff8e4"/>
    </svg>
  </div>
}

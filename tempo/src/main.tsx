import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  IconArrowLeft, IconArrowUpRight, IconCheck, IconChevronDown, IconPlayerPauseFilled,
  IconPlayerPlayFilled, IconRotateClockwise, IconVolume, IconVolumeOff,
} from '@tabler/icons-react'
import { Dial, Print } from './Fan'
import { modes, timeString, unit, useTempo, type Mode, type Entry } from './useTempo'
import './style.css'

function Logo() {
  return <div className="logo absolute flex items-center">
    <svg width="31" height="31" viewBox="-17 -17 34 34" aria-hidden="true">
      {Array.from({length:8}, (_,i) => <path key={i} transform={'rotate('+(-83+24*i)+')'} d="M-1.85 -16 H1.85 V-2 H-1.85Z" fill="currentColor"/>)}
      <path d="M-15.5 3h31v3.8h-31Z" fill="currentColor"/>
    </svg>
    <span>tempo</span>
  </div>
}

function Digit({ value, direction }: {value:string;direction:number}) {
  const prev = useRef(value)
  const old = useRef(value)
  const dir = useRef(direction)
  if (prev.current !== value) {
    old.current = prev.current
    prev.current = value
    dir.current = direction
  }
  return <span className="digit relative block overflow-hidden">
    <span className={'pair block ' + (dir.current > 0 ? 'roll-up' : 'roll-down')} key={value}>
      {old.current !== value && <span aria-hidden="true" className="past">{old.current}</span>}
      <span>{value}</span>
    </span>
  </span>
}
function Counter({ seconds }: { seconds: number }) {
  const last = useRef(seconds)
  const direction = seconds === last.current ? 0 : seconds > last.current ? 1 : -1
  last.current = seconds
  return <div className="counter absolute flex items-center" role="timer" aria-label={timeString(seconds)}>
    {timeString(seconds).split('').map((value,i) => i === 2
      ? <span className="colon flex flex-col justify-center items-center" key="colon"><i/><i/></span>
      : <Digit key={i} value={value} direction={direction}/>)}
  </div>
}

function StampIcon() {
  return <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
    {[5,11,8,15,12].map((h,i) => <path key={i} d={'M'+(3+i*4.4)+' 19v-'+h} stroke="currentColor" strokeWidth="2.4"/>)}
  </svg>
}
function Gallery({entries, minutes, close}: {entries: Entry[]; minutes:number; close:()=>void}) {
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => { back.current?.focus({preventScroll:true}) }, [])
  const focus = entries.filter(e => e.mode === 'focus' || e.mode === 'deep')
  return <section className="gallery absolute inset-0" aria-label="今日记录">
    <div className="flex items-center justify-between">
      <button className="back flex items-center gap-2" ref={back} onClick={close}><IconArrowLeft size={23}/>返回</button>
      <span className="date">{new Date().toLocaleDateString('sv-SE').replaceAll('-',' / ')}</span>
    </div>
    <div className="summary flex items-baseline gap-4">
      <h1>今日专注</h1><strong>{minutes}</strong>分钟
      <span className="ml-auto">{focus.length} 次专注 · {entries.length} 条记录</span>
    </div>
    {entries.length ? <div className="stamps grid grid-cols-5">
      {entries.map(({mode,seconds,end},i) =>
        <article key={end} className="stamp flex flex-col items-center gap-2" style={{animationDelay: Math.min(i,8)*45+'ms'}}>
          <Print mode={mode} seconds={seconds}/>
          <div>{modes[mode].name} · {seconds/unit(mode)}{mode === 'demo' ? ' 秒' : ' 分钟'}</div>
          <time>{new Date(end).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</time>
        </article>)}
    </div> : <div className="empty flex flex-col justify-center items-center gap-5">
      <Print mode="focus" seconds={1500}/>
      <p>每完成一段计时，这里就会留下一枚扇印。</p>
    </div>}
  </section>
}

function useScale() {
  const [scale, setScale] = useState(1)
  const [actual, setActual] = useState(false)
  useLayoutEffect(() => {
    const resize = () => {
      const fit = Math.min(innerWidth/800, innerHeight/480)
      setScale(fit <= 1.08 ? fit : Math.min(1.6, Math.max(1,fit * .87)))
    }
    resize()
    const toggle = (e:KeyboardEvent) => {
      if (e.key === '1' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) setActual(a => !a)
    }
    window.addEventListener('keydown',toggle)
    window.addEventListener('resize',resize)
    return () => {
      window.removeEventListener('keydown',toggle)
      window.removeEventListener('resize',resize)
    }
  }, [])
  return actual ? Math.min(scale,1) : scale
}

const isToday = (end:number) => new Date(end).toDateString() === new Date().toDateString()
const labels = { ready:'开始专注', playing:'暂停', paused:'继续', done:'再来一次' }
function Tempo() {
  const t = useTempo()
  const scale = useScale()
  const [select, showSelect] = useState(false)
  const [gallery, showGallery] = useState(false)
  const selector = useRef<HTMLButtonElement>(null)
  const records = useRef<HTMLButtonElement>(null)
  const { phase, mode, duration, remaining } = t
  const running = phase === 'playing'
  const edit = phase === 'ready' || phase === 'done'
  const today = t.history.filter(e => isToday(e.end))
  const minutes = today.reduce((a,e) => e.mode === 'rest' || e.mode === 'demo' ? a : a+e.seconds/60, 0)
  const primary = phase !== 'ready' ? labels[phase] : mode === 'demo' ? '开始体验' : mode === 'rest' ? '开始休息' : labels[phase]
  const close = () => {
    showGallery(false)
    requestAnimationFrame(() => records.current?.focus({preventScroll:true}))
  }
  useEffect(() => {
    const handle = (e:KeyboardEvent) => {
      if (e.repeat) return
      if (e.key === 'Escape') {
        if (select) { showSelect(false); selector.current?.focus() }
        else if (gallery) close()
        else if (running) t.toggle()
      }
      if (gallery || select || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); t.toggle() }
      if (e.code === 'KeyM') t.soundToggle()
      if (edit && (e.target as HTMLElement)?.getAttribute('role') !== 'slider') {
        const delta = ['ArrowUp','ArrowRight'].includes(e.key) ? 1 : ['ArrowDown','ArrowLeft'].includes(e.key) ? -1 : 0
        if (delta) { e.preventDefault(); t.set(mode, duration / unit(mode) + delta) }
      }
    }
    window.addEventListener('keydown',handle)
    return () => window.removeEventListener('keydown',handle)
  })
  return <main style={{transform:'scale('+scale+')'}} className={'stage relative overflow-hidden ' + phase + ' ' + mode}>
    <div className="face absolute inset-0" inert={gallery}>
      <Logo/>
      <div inert={select}>
        <Dial mode={mode} phase={phase} duration={duration} remaining={remaining} set={t.set}/>
      </div>
      <div className="mode absolute">
        <button className="chooser flex items-center" ref={selector} aria-expanded={select} disabled={!edit}
          onClick={() => showSelect(!select)} aria-label="切换计时模式">
          <i className="dot"/>
          <span aria-live="polite">{phase === 'done' ? '已完成' : phase === 'paused' ? '已暂停' : modes[mode].name + (running ? '中' : '')}</span>
          {edit && <IconChevronDown size={16} stroke={2.4} className={select ? 'rotate-180' : ''}/>}
          {!edit && <span className="goal">{timeString(duration)}</span>}
        </button>
      </div>
      <Counter seconds={Math.ceil(remaining / 1000)}/>
      <div className="controls absolute flex items-center gap-3" inert={select}>
        <button className="start flex items-center justify-center gap-2.5" onClick={t.toggle}>
          {running ? <IconPlayerPauseFilled size={21}/> : <IconPlayerPlayFilled size={20}/>}
          <span>{primary}</span>
        </button>
        <button className="round" aria-label="重置" title="重置" onClick={t.reset}>
          <IconRotateClockwise size={24} stroke={1.85}/>
        </button>
        <button className="round" aria-label={t.sound ? '静音' : '开启声音'} title={t.sound ? '静音 (M)' : '开启声音 (M)'}
          aria-pressed={t.sound} onClick={t.soundToggle}>
          {t.sound ? <IconVolume size={23} stroke={1.8}/> : <IconVolumeOff size={23} stroke={1.8}/>}
        </button>
      </div>
      <button className="records absolute flex items-center" ref={records} inert={select}
        onClick={() => showGallery(true)} aria-label="查看今日记录">
        <StampIcon/><span>今日专注</span><strong>{minutes}</strong><span>分钟</span><IconArrowUpRight size={17} stroke={2}/>
      </button>
      {phase === 'done' && <div className="receipt absolute flex flex-col items-center" inert={select}>
        <Print mode={mode} seconds={duration}/>
        <p>已收录至今日记录</p>
        <button onClick={() => showGallery(true)} className="flex items-center gap-1">查看记录 <IconArrowUpRight size={18}/></button>
      </div>}
      {select && <>
        <div className="scrim absolute inset-0" onPointerDown={() => showSelect(false)}/>
        <div className="options absolute" role="group" aria-label="计时模式">
          {(Object.keys(modes) as Mode[]).map(m =>
            <button key={m} className="flex items-center w-full" onClick={() => {
              t.set(m); showSelect(false); selector.current?.focus({preventScroll:true})
            }}>
              <span className="check">{m === mode && <IconCheck size={17} stroke={2.5}/>}</span>
              {modes[m].name}
              <span className="ml-auto">{modes[m].initial} {m === 'demo' ? '秒' : '分钟'}</span>
            </button>)}
        </div>
      </>}
    </div>
    {gallery && <Gallery entries={today} minutes={minutes} close={close}/>}
  </main>
}

createRoot(document.getElementById('root')!).render(<Tempo/>)

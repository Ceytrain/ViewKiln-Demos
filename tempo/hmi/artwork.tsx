import {renderToStaticMarkup} from 'react-dom/server'
import {IconVolume,IconVolumeOff,IconCheck,IconArrowLeft,IconArrowUpRight,IconChevronDown,IconPlayerPauseFilled,IconPlayerPlayFilled,IconRotateClockwise} from '@tabler/icons-react'
import {Paper, Scale, Print} from '../src/Fan'
import {modes} from '../src/useTempo'
import {mkdirSync,writeFileSync} from 'node:fs'

export const presets = Object.values(modes)
export const art: Record<string,string> = {}
mkdirSync('hmi/art', {recursive:true})
function svg(name:string, element:React.ReactElement) {
  const path = 'art/' + name + '.svg'
  writeFileSync('hmi/' + path, renderToStaticMarkup(element))
  art[name] = 'hmi/' + path
}

// The dial reuses two small unit folds at the original pixel density. Rotate
// about the peg in ViewKiln. Only the leading fold needs variable width.
for (const name of ['red','shade','blue']) {
  const blue = name==='blue'
  svg(name, <svg xmlns="http://www.w3.org/2000/svg" width="38" height="185" viewBox="-19 -185 38 185">
    <g transform="rotate(-6)"><Paper angle={12} blue={blue}/></g>
    {name==='shade'&&<path d="M0 0L-18.4 -175L0 -183L18.4 -175Z" fill="#630b00" opacity=".13"/>}
  </svg>)
}
// A full 450 x 450 alpha mask would mainly store transparent pixels.
export const ticks: Record<number,string[]> = {}
for (const max of [10,30,60]) {
  ticks[max] = []
  const count = 4
  for (let first=0; first<120; first+=count) {
    const points = Array.from({length: count}, (_,i)=>{
      const t = (first+i)*Math.PI/60
      return [191,203].map(r=>[r*Math.sin(t),-r*Math.cos(t)])
    }).flat()
    const xs = points.map(p=>p[0]), ys = points.map(p=>p[1])
    const x = Math.floor(Math.min(...xs))-1, y = Math.floor(Math.min(...ys))-1
    const w = Math.ceil(Math.max(...xs))+1-x, h = Math.ceil(Math.max(...ys))+1-y
    ticks[max].push(renderToStaticMarkup(<svg width={w} height={h}
      className={`absolute left-[${x+225}px] top-[${y+225}px] w-[${w}px] h-[${h}px]`}
      viewBox={[x,y,w,h].join(' ')} color="#1e1e1a">
      <Scale max={max} first={first} count={count} labels={false}/>
    </svg>))
  }
}
svg('stamp', <Print mode="focus" seconds={1800}/>)
for(const blue of [false,true]) svg(blue?'logoBlue':'logo', <svg xmlns="http://www.w3.org/2000/svg" width="31" height="31" viewBox="-17 -17 34 34" fill={blue?"#3257df":"#f04416"}>
  {Array.from({length:8}, (_,i) => <path key={i} transform={'rotate('+(-83+24*i)+')'} d="M-1.85 -16 H1.85 V-2 H-1.85Z"/>)}
  <path d="M-15.5 3h31v3.8h-31Z"/>
</svg>)
for (const [name, Icon] of Object.entries({play:IconPlayerPlayFilled,pause:IconPlayerPauseFilled,
   sound:IconVolume,mute:IconVolumeOff,check:IconCheck,back:IconArrowLeft,reset:IconRotateClockwise, down:IconChevronDown,up:IconArrowUpRight})) {
  svg(name, <Icon size={24} color={['play','pause'].includes(name)?'#fffef7':name==='check'?'#f04416':'#1e1e1a'}/>)
}




svg('history',<svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24">
  {[5,11,8,15,12].map((h,i)=><path key={i} d={'M'+(3+i*4.4)+' 19v-'+h} stroke="#292924" strokeWidth="2.4"/>)}
</svg>)

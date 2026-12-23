import * as React from 'react'

const bowl = 'M62 65 Q63 71 69 78 L137 156 Q164 166 191 156 L259 78 Q265 71 266 65 Q164 100 62 65Z'
const server = 'M105 168 L80 167 Q74 167 79 172 L105 198 L71 264 Q57 294 85 303 C114 314 215 314 243 303 Q270 294 257 264 L222 198 L224 168Z'
const handle = 'M216 187 H263 C309 187 305 235 279 252 L251 270'
const loop = 'M244 80 C318 54 311 132 206 130'
const colors = {
  glaze: ['#142c98','#2653e9','#5387ff','#3465fc','#2249df','#0a279f','#041564','#2243c1'],
  lip: ['#1436bc','#85adff','#f0faff','#628bff','#2442cb','#142992'],
  shadow: ['#091950','#0f2aa1','#2949c4','#0d2783'],
  glass: ['#85a4be','#f5fcff','#dce9f3','#fafdff','#e0ebf4','#b5cde2','#819fbd','#eefaff'],
  steel: ['#364867','#b9cbd9','#fff','#8da9c9','#526683','#142239','#62768b'],
  ink: ['#101a30','#253752','#374c68','#182639','#0a1626'],
  brew: ['#ad4819','#622309','#391404','#29100b','#49200e','#8d360d','#e5781c'],
  foam: ['#fdac4f','#bc541a','#8a300a','#db6a20'],
}
// The wisps take turns resting for 1.6 s. The spout keeps its 2.8 s sweep,
// with a 200 ms hold on each side of a reversal.
const motion = `
@keyframes bloomDrip {
  0%,10% {transform:scale(.4); opacity:0}
  30% {transform:scale(1);opacity:1}
  68% {transform:translateY(var(--fall)) scale(.85,1.25);opacity:1}
  69%,100% {transform:translateY(var(--fall));opacity:0}
}
@keyframes bloomMist {
  0% {transform:translate(0,9px) scaleY(.55);opacity:0}
  16.67%,50% {opacity:.51}
  33.33% {opacity:.68}
  66.67%,100% {transform:translate(8px,-18px) scaleY(1.25);opacity:0}
}
@keyframes bloomRing {
  0%,68% {transform:scale(.1);opacity:0}
  70% {opacity:.94}
  100% {transform:scale(1);opacity:0}
}
@keyframes bloomFlow { to {stroke-dashoffset:-32} }
@keyframes bloomPour {
  0%,6.25% {transform:translateX(-11px)}
  93.75%,100% {transform:translateX(11px)}
}
.bloom-art .mist {transform-origin:bottom center;transform-box:fill-box;animation:bloomMist 4.8s linear infinite}
.bloom-art .drop {transform-origin:top center;transform-box:fill-box;animation:bloomDrip var(--beat) cubic-bezier(.43,.05,.81,.58) infinite}
.bloom-art .ring {transform-origin:center;transform-box:fill-box;animation:bloomRing var(--beat) infinite}
.bloom-art .flow {animation:bloomFlow .45s linear infinite}
.bloom-art .pour {animation:bloomPour 3.2s cubic-bezier(.42,0,.58,1) infinite alternate}
.bloom-art[data-paused=true] * {animation-play-state:paused !important}
@media (prefers-reduced-motion:reduce) {.bloom-art * {animation-play-state:paused !important}}
`

export default function Dripper({phase, progress, paused}: {phase:number;progress:number;paused:boolean}) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g,'')
  const paint = (name:string) => 'url(#'+id+name+')'
  const level = 299 - 78*Math.max(0,Math.min(progress,1))
  const dripping = phase > 0 && phase < 5
  const pouring = phase > 0 && phase < 4
  return (
    <svg viewBox="0 0 360 340" width="100%" height="100%" className="bloom-art" data-paused={paused}
      aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round"
      style={{display:'block','--fall': (level-206)+'px','--beat': phase===4?'1.65s':phase===1?'1.35s':'.79s'} as React.CSSProperties}>
      <style>{motion}</style>
      <defs>
        {Object.entries(colors).map(([key, stops])=>
          <linearGradient key={key} id={id+key}>
            {stops.map((color,i)=><stop key={i} offset={i/(stops.length-1)} stopColor={color}/>)}
          </linearGradient>)}
        <radialGradient id={id+'floor'}>
          <stop stopColor="#203450" stopOpacity=".44"/><stop offset="1" stopColor="#405880" stopOpacity="0"/>
        </radialGradient>
        <clipPath id={id+'inside'}><path d={server} transform="translate(164 236) scale(.955 .94) translate(-164 -236)"/></clipPath>
        <clipPath id={id+'cone'}><path d={bowl}/></clipPath>
        <g id={id+'bean'}>
          <ellipse cy="6" rx="19" ry="7" fill={paint('floor')}/>
          <ellipse rx="14" ry="9" fill="#391a14"/>
          <path d="M-13 2 C-15 -10 7 -13 13 -3 C4 -5 0 5 -13 2" fill="#8e4527"/>
          <path d="M-11 4 C3 7 4 -4 13 -1 Q7 13 -11 4" fill="#68301d"/>
          <path d="M-10 -2 Q-6 -7 1 -6 M1 4 Q7 -1 10 0" stroke="#efa25b" opacity=".6" strokeWidth="1.5"/>
        </g>
      </defs>
      <ellipse cx="181" cy="305" rx="164" ry="25" fill={paint('floor')}/>
      <ellipse cx="164" cy="303" rx="107" ry="15" fill={paint('floor')}/>
      <path d={handle} stroke="#0c1426" strokeWidth="20"/>
      <path d={handle} stroke={paint('ink')} strokeWidth="16"/>
      <path d="M245 180 H264 Q306 181 293 224" stroke="#637995" strokeWidth="2"/>
      <path d="M285 235 Q282 242 266 252" stroke="#526784" strokeWidth="2"/>
      <path d={server} fill={paint('glass')} fillOpacity=".66" stroke="#5c7690" strokeWidth="2"/>
      <path d="M80 170 L107 182 M88 175 L105 181" stroke="white" strokeWidth="2.4"/>
      <ellipse cx="164" cy="294" rx="88" ry="14" fill={paint('glass')} stroke="#8296a8"/>
      <ellipse cx="164" cy="295" rx="79" ry="10" stroke="#fff" strokeWidth="2"/>
      <g clipPath={paint('inside')}>
        {phase!==0 && <g transform={`translate(164 ${level})`}>
          <path d="M-102 0 H102 V100 H-102Z" fill={paint('brew')}/>
          <ellipse rx="102" ry="9" fill={paint('foam')}/>
          <ellipse rx="93" ry="6.6" fill="#59230c"/>
          <path d="M-76 1 Q-46 9 37 6" stroke="#ffa955" strokeWidth="2"/>
          {dripping && <ellipse className="ring" rx="48" ry="5" stroke="#ffd493" strokeWidth="1.5"/>}
        </g>}
        {dripping && <path className="drop" d="M164 199 Q155 212 164 213 Q173 212 164 199" fill="#994314"/>}
      </g>
      <path d="M110 203 L78 267 Q70 286 84 294 L92 296 Q82 285 91 266 L119 205Z" fill="white" opacity=".86"/>
      <path d="M125 208 L105 259 M103 266 L101 271" stroke="white" strokeWidth="3.5" opacity=".82"/>
      <path d="M218 206 L251 269 Q261 292 239 299" stroke="white" strokeWidth="4" opacity=".7"/>
      <path d="M95 302 Q136 313 219 305" stroke="white" strokeWidth="2.5"/>
      {[0,1,2,3,4,5,6].map(i=><path key={i} d={`M185 ${225+i*9} l${i%3===0?23:10} -1`} stroke="#546686" strokeWidth="2"/>)}
      <path d="M103 168 Q164 178 225 168 V198 Q164 210 103 198Z" fill={paint('ink')}/>
      <path d="M104 174 Q164 184 224 174 V180 Q164 190 104 180Z" fill={paint('steel')}/>
      <path d="M106 196 Q164 206 222 196" stroke="#495b74"/>
      <circle cx="214" cy="189" r="4" fill={paint('steel')}/>
      <path d="M89 158 V166 C89 180 239 180 239 166 V158" fill={paint('shadow')}/>
      <ellipse cx="164" cy="158" rx="75" ry="11" fill={paint('glaze')} stroke="#7899ff"/>
      <ellipse cx="164" cy="158" rx="46" ry="6" fill="#071c83"/>
      <path d={loop} stroke={paint('shadow')} strokeWidth="17"/>
      <path d={loop} stroke={paint('glaze')} strokeWidth="12"/>
      <path d="M260 72 Q304 65 273 100 M262 109 L253 114" stroke="#84acff" strokeWidth="2.6"/>
      <path d={bowl} fill={paint('glaze')}/>
      <g clipPath={paint('cone')}>
        {Array.from({length:15},(_,i)=>{
          const a=(i-7)*Math.PI/15
          const x=164+103*Math.sin(a)
          const end=164+28*Math.sin(a-.56)
          const rib=`M${x} 67 Q${164+79*Math.sin(a-.17)} 115 ${end} 158`
          return <g key={i}>
            <path d={rib} stroke="#06145d" strokeWidth={3+6*Math.cos(a)} opacity=".39"/>
            <path d={rib} transform="translate(-3 -1)" stroke="#0c2399" strokeWidth="2" opacity=".54"/>
            <path d={rib} transform="translate(4 1)" stroke="#99c7ff" strokeWidth={1.6+2*Math.cos(a)} opacity={.14+.6*Math.cos(a+.58)**2}/>
          </g>
        })}
        <ellipse cx="164" cy="67" rx="103" ry="22" fill="#061666" opacity=".57"/>
      </g>
      <ellipse cx="164" cy="65" rx="103" ry="21" fill={paint('lip')}/>
      <ellipse cx="164" cy="63" rx="103" ry="20" fill={paint('glaze')} stroke="#7596ff" strokeWidth="1.5"/>
      <ellipse cx="164" cy="63" rx="96" ry="16.8" fill={paint('shadow')}/>
      <path d="M73 64 Q79 53 113 47 L123 40 Q171 37 193 44 Q245 47 255 63 Q247 79 164 80 Q86 79 73 64" fill="#f8f2df"/>
      <path d="M81 66 Q87 55 120 51 L124 43 Q132 49 171 49 Q234 49 249 65 L236 71 L92 71Z" fill="#ddc9ac"/>
      <path d="M84 70 C90 52 233 51 244 70 Q224 80 164 80 Q103 80 84 70" fill={phase===0?'#4e2718':'#793515'}/>
      {Array.from({length:64},(_,i)=>{
        const a=i*2.4, r=Math.sqrt(i/64)
        return <ellipse key={i} cx={164+73*r*Math.cos(a)} cy={69+9*r*Math.sin(a)} rx={1+i%3} ry={phase===0?.8:1.4} fill={i%2?'#2c130d':'#ef9c50'} opacity=".56"/>
      })}
      <path d="M69 63 Q72 75 131 79" stroke="#c5ddff" strokeWidth="2.6"/>
      {phase>0 && [126,158,201].map((x,i)=>
        <g key={i} transform={`translate(${x} 58)`}>
          <path className="mist" d="M0 0 C14 -14 -17 -17 0 -36" stroke="#7995b3" strokeWidth="3" style={{animationDelay:-i*1.6+'s'}}/>
        </g>)}
      {pouring && <g className="pour">
        <ellipse cx="164" cy="69" rx="24" ry="4" stroke="#f7ae67" strokeWidth="2"/>
        <path d="M170 10 Q164 14 164 31 V68" stroke="#76afdf" strokeWidth={phase===1?4:7}/>
        <path className="flow" d="M170 10 Q164 14 164 31 V68" stroke="white" strokeDasharray="13 5 3 11" strokeWidth="2"/>
        <path d="M165 6 Q195 -4 226 16 T302 -1 Q329 -22 377 -76 L415 -50 Q390 -33 343 0 Q275 67 222 31 Q184 8 172 18Z" fill={paint('ink')}/>
        <path d="M173 7 Q196 2 223 19 T290 12" stroke="#75899d" strokeWidth="2"/>
        <ellipse cx="168" cy="12" rx="3" ry="7" transform="rotate(-30 168 12)" fill="#0c1726" stroke="#8397b3"/>
      </g>}
      <use href={'#'+id+'bean'} transform="translate(49 291) rotate(-31)"/>
      <use href={'#'+id+'bean'} transform="translate(68 308) rotate(24)"/>
      <use href={'#'+id+'bean'} transform="translate(34 311) rotate(-8) scale(.84)"/>
    </svg>
  )
}

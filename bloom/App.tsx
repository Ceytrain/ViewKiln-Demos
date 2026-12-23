import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion as m,AnimatePresence as AP} from 'motion/react'
import {ArrowRight,Coffee,Bean,Droplet,Timer,Volume2,VolumeX,Pause,Play,RotateCcw,Check,X,ListOrdered,ChevronRight,ChevronsRight} from 'lucide-react'
import Dripper from './Dripper'
import './style.css'
const names=['Bloom','First pour','Second pour','Drawdown']
const hints=['Wet the grounds evenly. Let them bloom.','Pour slowly in widening circles.','Spiral inward to reach the final weight.','Stop pouring. Let the last drops fall.']
const fmt=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
const spring={type:'spring',stiffness:360,damping:32} as const
let audio:any
function tone(end=false){
 try{
 audio ||= new AudioContext()
 audio.resume()
 for(let [i,f] of (end?[659,831,988]:[784]).entries()){
 const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+i*.12
 osc.frequency.value=f;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.055,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+.62)
 osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.65)
 }
 }catch{}
}
function Roll({value}:{value:string}){
 return <span className="roll">{[...value].map((d,i)=><span key={value.length-i} className="digit"><AP initial={false} mode="popLayout"><m.span key={d} initial={{y:'88%',opacity:0}} animate={{y:0,opacity:1}} exit={{y:'-88%',opacity:0}} transition={{duration:.21,ease:'easeOut'}}>{d}</m.span></AP></span>)}</span>
}
function Bloom(){
 const [cups,choose]=useState(1),[active,open]=useState(false),[held,pause]=useState(false),[now,render]=useState(0),[rate,speed]=useState(1),[sound,mute]=useState(true),[guide,show]=useState(false),[scale,zoom]=useState(1),[drag,seek]=useState(false)
 const clock=useRef(0), epoch=useRef(0)
 const stops=cups===1?[30,75,120,150]:[40,100,160,210],goals=cups===1?[45,140,240,240]:[90,280,480,480],total=stops[3]
 const done=now>=total, idx=done?4:stops.findIndex(t=>t>now), phase=active?idx+1:0
 function set(t:number){clock.current=t;render(t)}
 function reset(){epoch.current++;seek(false);pause(false);open(false);set(0);show(false)}
 useEffect(()=>{function fit(){zoom(Math.min(innerWidth/800,innerHeight/480,1))}fit();addEventListener('resize',fit);return ()=>removeEventListener('resize',fit)},[])
 useEffect(()=>{
 if(!active||held||drag||done)return
 const start=performance.now(), base=clock.current, token=epoch.current
 let id=0,last=0
 function tick(t:number){if(token!==epoch.current)return;if(t-last>32){last=t;set(Math.min(total,base+(t-start)*.001*rate))}id=requestAnimationFrame(tick)}
 id=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(id)
 },[active,held,rate,done,drag,total])
 useEffect(()=>{if(active&&sound&&!drag)tone(done)},[phase])
 const label=done?'Enjoy your coffee':names[idx]
 return <main style={{transform:'scale('+scale+')'}}>
 <aside>
 <div className="brand"><svg viewBox="0 0 40 40" width="38" height="38">{Array.from({length:10},(_,i)=><ellipse key={i} cx="20" cy="10" rx="3.6" ry="9.4" transform={'rotate('+i*36+' 20 20)'} fill="currentColor"/>)}</svg>Bloom</div>
 <m.div className="art" initial={false} animate={{scale:guide?.88:1,opacity:guide?0:1}}><Dripper phase={phase} progress={now/total} paused={held||drag}/></m.div>
 {!guide && <button className="guide" onClick={()=>show(true)}><ListOrdered size={17}/>Brew guide<ChevronRight size={15}/></button>}
 <AP>{guide&&<m.div className="drawer" initial={{y:400}} animate={{y:0}} exit={{y:400}} transition={spring}>
 <article className="sheet">
 <header><strong>Brew guide</strong><button className="round" aria-label="Close guide" onClick={()=>show(false)}><X size={20}/></button></header>
 {names.map((n,i)=><div key={n} className={'line '+(phase===i+1?'lit':'')}><small>0{i+1}</small><div>{n}<p>{stops[i]-(stops[i-1]||0)} sec</p></div><b>{goals[i]} g</b></div>)}
 <p>Water targets are cumulative.</p></article></m.div>}</AP>
 </aside>
 <section>
 <header><span className="kicker"><i className={active&&!held&&!done?'pulse':''}/>{!active?'POUR OVER':done?'COMPLETE':held?'PAUSED':'STEP 0'+phase+' / 04'}</span>
 <div className="tools"><button className={'rate '+(rate>1?'fast':'')} title="Playback speed" aria-label="Playback speed" onClick={()=>speed(rate===1?5:rate===5?15:1)}><ChevronsRight size={17}/>{rate}×</button>
 <button className="round" aria-label="Sound" aria-pressed={sound} onClick={()=>{if(!sound)tone();mute(!sound)}}>{sound?<Volume2 size={19}/>:<VolumeX size={19}/>}</button></div></header>
 <AP mode="wait" initial={false}><m.div key={!active?'setup':done?'done':'live'} className="body" initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-12}} transition={{duration:.2}}>
 {!active?<><h1>Brew size</h1>
 <div className="choose">{[1,2].map(c=><button aria-pressed={cups===c} key={c} onClick={()=>choose(c)}>{cups===c&&<m.span className="sel" layoutId="selection" transition={spring}/>}<span className="cups"><Coffee size={19}/>{c===2&&<Coffee size={19}/>}</span>{c===1?'1 cup':'2 cups'}</button>)}</div>
 <div className="metrics">{[[Bean,'Coffee',15*cups,'g'],[Droplet,'Water',240*cups,'g'],[Timer,'Brew time',fmt(total),'min']].map(([Icon,n,v,u]:any)=><div className="metric" key={n}><Icon size={20}/>{n}<b><Roll value={String(v)}/></b><em>{u}</em></div>)}</div>
 <button className="primary" onClick={()=>{open(true);show(false)}}>Start brewing<ArrowRight/></button></>:done?
 <><h1 className="end">Enjoy your<br/><i>coffee.</i></h1><p>Lift the filter and swirl gently.</p><div className="summary"><Check size={20}/>{240*cups} g water · {15*cups} g coffee · {fmt(total)}</div><button className="primary" onClick={reset}>New brew<RotateCcw size={20}/></button></>:
 <><m.h1 key={label} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>{label}</m.h1>
 <p>{held?'Timer paused. Resume when ready.':hints[idx]}</p>
 <div className="numbers"><div><small>Time left</small>{rate===1?<Roll value={fmt(Math.ceil(stops[idx]-now))}/>:<span className="roll">{fmt(Math.ceil(stops[idx]-now))}</span>}</div><div><small>Water target</small><Roll value={String(goals[idx])}/><em>g</em></div></div>
 <div className="timeline"><div className="bars">{stops.map((t,i)=>{const a=stops[i-1]||0;return <span key={i} style={{flex:t-a}}><i style={{transform:'scaleX('+Math.min(1,Math.max(0,(now-a)/(t-a)))+')'}}/></span>})}</div>
 <input aria-label="Brew progress" type="range" min="0" max={total} step=".1" value={now} onKeyDown={e=>{if(e.key==="End"){e.preventDefault();epoch.current++;seek(false);set(total)}}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);seek(true)}} onLostPointerCapture={()=>seek(false)} onPointerCancel={()=>seek(false)} onChange={e=>{const n=+e.target.value;if(n===total){epoch.current++;seek(false)}else if(!drag){clock.current=n;seek(true);setTimeout(()=>seek(false),100)}set(n)}}/>
 <div className="elapsed">{fmt(Math.floor(now))}<span>{fmt(total)}</span></div></div>
 <div className="actions"><button className="reset" aria-label="Reset" onClick={reset}><RotateCcw size={22}/></button><button className="primary" onClick={()=>pause(!held)}>{held?<Play size={19} fill="currentColor"/>:<Pause size={19} fill="currentColor"/>}{held?'Resume':'Pause'}</button></div></>}
 </m.div></AP>
 </section></main>
}
createRoot(document.getElementById('app')!).render(<Bloom/>)

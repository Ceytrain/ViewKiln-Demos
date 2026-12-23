import { useState } from "react";
import sky from "./sky.svg";
import rays from "./rays.svg";
import sun from "./sun.svg";
import moon from "./moon.svg";
import ruler from "./ruler.svg";
import "./style.css";

export default function App() {
  const [phase, setPhase] = useState(36);
  const [glow, setGlow] = useState(true);
  const [grid, setGrid] = useState(false);

  return (
    <main>
      <img className="sky" src={sky} alt="" />
      <img className="rays" src={rays} style={{ display: glow ? 'block' : 'none' }} alt="" />
      <img className="sun" src={sun} alt="" />
      <img className="moon" src={moon} style={{ transform: 'translateX(' + (phase * 4 - 200) + 'px)' }} alt="" />
      <div className="guide" style={{ display: grid ? 'block' : 'none' }}>
        <div className="vertical"></div>
        <div className="horizontal"></div>
        <div className="focus"></div>
      </div>
      <div className="tag serial">SOL / 01</div>
      <div className="tag mark">DRAG TO ALIGN</div>
      <img className="ruler" src={ruler} alt="" />
      <div className="needle" style={{ transform: 'translateX(' + (phase * 4) + 'px)' }}></div>
      <input className="dial" aria-label="Transit" type="range" min="0" max="100" step="1" value={phase} onChange={(e) => setPhase(+e.target.value)} />
      <div className="panel"></div>
      <div className="title">Umbra</div>
      <div className="tag caption">SOLAR TRANSIT</div>
      <div className="phase">{phase}</div>
      <div className="tag percent">/ 100</div>
      <div className="status">{phase === 50 ? 'Ring of fire' : phase < 50 ? 'Ingress' : 'Egress'}</div>
      <button className="start" onClick={() => setPhase(0)}>0</button>
      <button className="align" onClick={() => setPhase(50)}>Align</button>
      <button className="end" onClick={() => setPhase(100)}>100</button>
      <button className="corona" onClick={() => setGlow(!glow)}>Corona</button>
      <div className="led warm" style={{ display: glow ? 'block' : 'none' }}></div>
      <button className="target" onClick={() => setGrid(!grid)}>Reticle</button>
      <div className="led cold" style={{ display: grid ? 'block' : 'none' }}></div>
    </main>
  );
}

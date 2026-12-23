import { useState } from "react";
import base from "./base.svg";
import ice from "./ice.svg";
import amber from "./amber.svg";
import "./style.css";

export default function App() {
  const [level, setLevel] = useState(72);
  const [warm, setWarm] = useState(false);
  const [on, setOn] = useState(true);

  return (
    <main>
      <div className="brand">ViewKiln</div>
      <div className="tag badge">LIGHT STUDIO</div>
      <img className="plate base" src={base} alt="" />
      <div className="lights" style={{ display: on ? 'block' : 'none' }}>
        <div className="layer l0" style={{ display: level > 0 ? 'block' : 'none' }}>
          <img className="plate" src={ice} style={{ display: !warm ? 'block' : 'none' }} alt="" />
          <img className="plate" src={amber} style={{ display: warm ? 'block' : 'none' }} alt="" />
        </div>
        <div className="layer l1" style={{ display: level > 33 ? 'block' : 'none' }}>
          <img className="plate" src={ice} style={{ display: !warm ? 'block' : 'none' }} alt="" />
          <img className="plate" src={amber} style={{ display: warm ? 'block' : 'none' }} alt="" />
        </div>
        <div className="layer l2" style={{ display: level > 66 ? 'block' : 'none' }}>
          <img className="plate" src={ice} style={{ display: !warm ? 'block' : 'none' }} alt="" />
          <img className="plate" src={amber} style={{ display: warm ? 'block' : 'none' }} alt="" />
        </div>
      </div>
      <div className="tag caption" style={{ display: on ? 'block' : 'none' }}>POWER ON</div>
      <div className="tag caption" style={{ display: !on ? 'block' : 'none' }}>POWER OFF</div>
      <div className="title">Lumen</div>
      <div className="tag label">BRIGHTNESS</div>
      <div className="number">{level}</div>
      <div className="unit">%</div>
      <div className="slider">
        <div className="track"><div className="fill" style={{ transform: 'scaleX(' + Math.min(1, Math.max(0, level / 100)) + ')' }}></div></div>
        <input aria-label="Brightness" type="range" min="0" max="100" step="1" value={level} onChange={(e) => setLevel(+e.target.value)} />
      </div>
      <button className="cool" onClick={() => setWarm(false)}>Glacier</button>
      <button className="warm" onClick={() => setWarm(true)}>Sunset</button>
      <button className="power" onClick={() => setOn(!on)}>Power</button>
    </main>
  );
}

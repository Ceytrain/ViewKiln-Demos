import { useState } from "react";
import topo from "./topo.svg";
import profile from "./profile.svg";
import arrow from "./arrow.svg";
import "./style.css";

export default function App() {
  const [next, setNext] = useState(false);
  const [chart, setChart] = useState(false);

  return (
    <main>
      <img src={topo} className="map" alt="" />
      {chart && <img src={profile} className="map" alt="Elevation" />}
      <div className="tag title">{chart ? 'ELEVATION   /   M' : 'NORTH LOOP   /   02'}</div>
      <div className="pin first" style={{ display: !next && !chart ? 'block' : 'none' }}></div>
      <div className="pin second" style={{ display: next && !chart ? 'block' : 'none' }}></div>
      <div className="pin low" style={{ display: !next && chart ? 'block' : 'none' }}></div>
      <div className="pin high" style={{ display: next && chart ? 'block' : 'none' }}></div>
      <div className="panel"></div>
      <img className="arrow" src={arrow} alt="" />
      <div className="tag step">{next ? '02 / 02' : '01 / 02'}</div>
      <div className="meters">{next ? '80 m' : '240 m'}</div>
      <div className="road">{next ? 'Pine Ridge' : 'Cedar Pass'}</div>
      <div className="line"></div>
      <div className="tag climb">ALTITUDE</div>
      <div className="height">{next ? '862 m' : '715 m'}</div>
      <button className="next" onClick={() => setNext(!next)}>Next turn</button>
      <button className="swap" onClick={() => setChart(!chart)}>Map / Profile</button>
    </main>
  );
}

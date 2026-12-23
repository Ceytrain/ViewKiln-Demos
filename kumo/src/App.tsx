import { useState } from "react";
import rotor from "./rotor.svg";
import guard from "./guard.svg";
import "./style.css";

export default function App() {
  const [speed, setSpeed] = useState(1);
  const [on, setOn] = useState(true);

  return (
    <main>
      <div className="tag model">KM / 05     AIR CIRCULATOR</div>
      <div className="brand">kumo.</div>
      <div className="dot" style={{ display: on ? 'block' : 'none' }}></div>
      <div className="tag status">{on ? 'RUNNING' : 'STANDBY'}</div>
      <div className="mode">{on ? (speed === 0 ? 'Sleep' : speed === 1 ? 'Breeze' : 'Boost') : 'Off'}</div>
      <div className="tag label">FAN SPEED</div>
      <div className="key k0"></div>
      <div className="key k0 active" style={{ display: speed === 0 ? 'block' : 'none' }}></div>
      <button className="key k0 hit" onClick={() => setSpeed(0)}>01</button>
      <div className="key k1"></div>
      <div className="key k1 active" style={{ display: speed === 1 ? 'block' : 'none' }}></div>
      <button className="key k1 hit" onClick={() => setSpeed(1)}>02</button>
      <div className="key k2"></div>
      <div className="key k2 active" style={{ display: speed === 2 ? 'block' : 'none' }}></div>
      <button className="key k2 hit" onClick={() => setSpeed(2)}>03</button>
      <button className="power" onClick={() => setOn(!on)}>Power</button>
      <div className="rim"></div>
      {on && speed === 0 && <img className="fan slow" src={rotor} alt="" />}
      {on && speed === 1 && <img className="fan medium" src={rotor} alt="" />}
      {on && speed === 2 && <img className="fan fast" src={rotor} alt="" />}
      {!on && <img className="fan" src={rotor} alt="" />}
      <img className="guard" src={guard} alt="Fan" />
    </main>
  );
}

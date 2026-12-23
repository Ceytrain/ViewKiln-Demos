import { useState } from "react";
import coast from "./coast.svg";
import waves from "./waves.svg";
import sail from "./sail.svg";
import "./style.css";

export default function App() {
  const [hour, setHour] = useState(1);

  return (
    <main>
      <img className="coast" src={coast} alt="Cape May" />
      <div className="shade" style={{ display: hour === 2 ? 'block' : 'none' }}></div>
      <div className="tag location">CAPE MAY  /  NJ</div>
      <div className="reading">{hour === 0 ? '1.2 m' : hour === 1 ? '2.8 m' : '0.9 m'}</div>
      <div className="caption">{hour === 0 ? 'Rising tide' : hour === 1 ? 'High tide' : 'Low tide'}</div>
      <img className="boat" src={sail} alt="" />
      <img className="waves" src={waves} alt="Tide chart" />
      <div className="marker m0" style={{ display: hour === 0 ? 'block' : 'none' }}></div>
      <button className="time t0" onClick={() => setHour(0)}>14:00</button>
      <div className="marker m1" style={{ display: hour === 1 ? 'block' : 'none' }}></div>
      <button className="time t1" onClick={() => setHour(1)}>17:00</button>
      <div className="marker m2" style={{ display: hour === 2 ? 'block' : 'none' }}></div>
      <button className="time t2" onClick={() => setHour(2)}>20:00</button>
    </main>
  );
}

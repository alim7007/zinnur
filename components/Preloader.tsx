"use client";
import { useEffect, useRef, useState } from "react";

export default function Preloader({
  label,
  onDone,
}: {
  label: string;
  onDone: () => void;
}) {
  const [pct, setPct] = useState(0);
  const [leave, setLeave] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let v = 0;
    const id = setInterval(() => {
      v = Math.min(100, v + Math.random() * 7 + 2);
      setPct(Math.floor(v));
      if (v >= 100) {
        clearInterval(id);
        setTimeout(() => setLeave(true), 400);
        setTimeout(() => doneRef.current(), 1200);
      }
    }, 80);
    return () => clearInterval(id);
  }, []);

  return (
    <div className={`preloader ${leave ? "leave" : ""}`}>
      <div className="preloader-inner">
        <div className="glass">
          <div className="glass-fill" style={{ height: `${pct}%` }} />
        </div>
        <div className="preloader-pct">{pct}%</div>
        <small>{label}</small>
      </div>
    </div>
  );
}

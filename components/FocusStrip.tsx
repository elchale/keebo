"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface Props {
  text: string;
  typed: string;
  missCount: number;
}

const BACK = 9; // tiles kept behind the cursor
const FWD = 40; // tiles kept ahead of the cursor

/**
 * The centred challenge view. The character you must type next sits dead in
 * the middle of the screen; everything else scrolls past it. Wrong keys make
 * the centre tile shake.
 */
export function FocusStrip({ text, typed, missCount }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);
  const [tx, setTx] = useState(0);
  const [shake, setShake] = useState(false);

  const active = typed.length;
  const start = Math.max(0, active - BACK);
  const end = Math.min(text.length, active + FWD);

  // Keep the active tile pinned to the centre of the window.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const tile = activeRef.current;
    if (wrap && tile) {
      setTx(wrap.clientWidth / 2 - (tile.offsetLeft + tile.offsetWidth / 2));
    }
  });

  // Shake the centre tile on every miss.
  useEffect(() => {
    if (missCount === 0) return;
    setShake(true);
    const id = window.setTimeout(() => setShake(false), 360);
    return () => window.clearTimeout(id);
  }, [missCount]);

  const tiles = [];
  for (let i = start; i < end; i++) {
    const ch = text[i];
    const isActive = i === active;
    let cls = "tile";
    if (i < active) cls += " done";
    if (isActive) cls += " active";
    if (isActive && shake) cls += " shake";
    if (ch === " ") cls += " gap";
    tiles.push(
      <div key={i} className={cls} ref={isActive ? activeRef : undefined}>
        {ch === " " ? <span className="dot" /> : ch}
      </div>,
    );
  }

  return (
    <div className="strip-wrap" ref={wrapRef}>
      <div className="strip-row" style={{ transform: `translateX(${tx}px)` }}>
        {tiles}
      </div>
    </div>
  );
}

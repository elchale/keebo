"use client";

import type { CSSProperties } from "react";
import {
  ROWS,
  KEY_FINGER,
  FINGER_VAR,
  FINGER_NAME,
  hintFor,
  type Finger,
} from "@/lib/keys";

const LEGEND_ORDER: Finger[] = ["lp", "lr", "lm", "li", "ri", "rm", "rr", "rp"];

function tint(f: Finger): CSSProperties {
  // A soft grey key with a gentle hint of the finger's colour.
  return {
    "--tint": `color-mix(in srgb, ${FINGER_VAR[f]} 26%, #e9e7ef)`,
  } as CSSProperties;
}

/** An on-screen QWERTY keyboard that highlights the next key + finger. */
export function Keyboard({ nextChar }: { nextChar: string }) {
  const hint = hintFor(nextChar);
  const nextBase = hint?.base ?? null;
  const wantShift = hint?.needsShift ?? false;

  const charKey = (k: string, extra = "") => {
    const f = KEY_FINGER[k];
    return (
      <div
        key={k}
        className={`key tint${k === nextBase ? " next" : ""}${extra}`}
        style={tint(f)}
      >
        {k}
      </div>
    );
  };

  return (
    <div className="keeb" aria-hidden="true">
      <div className="keeb-row">
        {ROWS[0].map((k) => charKey(k))}
        <div className="key wide-2">
          <span className="cap">Bksp</span>
        </div>
      </div>

      <div className="keeb-row">
        <div className="key wide-1">
          <span className="cap">Tab</span>
        </div>
        {ROWS[1].map((k) => charKey(k))}
      </div>

      <div className="keeb-row">
        <div className="key wide-2">
          <span className="cap">Caps</span>
        </div>
        {ROWS[2].map((k) => charKey(k, k === "f" || k === "j" ? " bump" : ""))}
        <div className="key wide-1">
          <span className="cap">Enter</span>
        </div>
      </div>

      <div className="keeb-row">
        <div className={`key wide-2${wantShift ? " next" : ""}`}>
          <span className="cap">Shift</span>
        </div>
        {ROWS[3].map((k) => charKey(k))}
        <div className={`key wide-2${wantShift ? " next" : ""}`}>
          <span className="cap">Shift</span>
        </div>
      </div>

      <div className="keeb-row">
        <div className={`key space${nextBase === " " ? " next" : ""}`}>
          <span className="cap">Space</span>
        </div>
      </div>
    </div>
  );
}

/** Colour key mapping finger groups to their tints. */
export function FingerLegend() {
  return (
    <div className="fingers">
      {LEGEND_ORDER.map((f) => (
        <div key={f} className="fg">
          <span className="sw" style={{ background: FINGER_VAR[f] }} />
          {FINGER_NAME[f]}
        </div>
      ))}
    </div>
  );
}

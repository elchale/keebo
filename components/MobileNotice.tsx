"use client";

import { useEffect, useState } from "react";
import { Keebo } from "./Keebo";

/**
 * Keebo is a touch-typing trainer — it really needs a physical keyboard.
 * On touch-only devices we show a friendly "open on desktop" screen.
 */
export function MobileNotice() {
  const [touchOnly, setTouchOnly] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none) and (pointer: coarse)");
    const update = () => setTouchOnly(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!touchOnly || dismissed) return null;

  return (
    <div className="mobile-gate">
      <div className="mobile-card">
        <Keebo mood="oops" size={128} />
        <h2>Keebo needs a real keyboard!</h2>
        <p>
          Typing practice only works with physical keys under your fingers.
          Open Keebo on a <strong>desktop or laptop</strong> and let&apos;s get
          those hands trained.
        </p>
        <div className="mobile-hint">💻 keebo works best on a big screen</div>
        <button className="btn btn-coral" onClick={() => setDismissed(true)}>
          I have a keyboard — let me in
        </button>
      </div>
    </div>
  );
}

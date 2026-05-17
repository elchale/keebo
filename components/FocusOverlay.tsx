"use client";

import { useEffect, useState, type ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  /** 0–1 progress, shown as a slim bar along the top edge. */
  progress?: number;
  children: ReactNode;
}

/**
 * A full-screen focus layer. When open it smoothly covers everything else so
 * only the challenge remains; press Esc or the exit button to step back out.
 */
export function FocusOverlay({ open, onClose, progress = 0, children }: Props) {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  // Mount immediately on open; keep mounted briefly on close to fade out.
  useEffect(() => {
    if (open) {
      setMounted(true);
      const r1 = requestAnimationFrame(() =>
        requestAnimationFrame(() => setShown(true)),
      );
      return () => cancelAnimationFrame(r1);
    }
    setShown(false);
    const id = window.setTimeout(() => setMounted(false), 320);
    return () => window.clearTimeout(id);
  }, [open]);

  // Esc to leave, and lock background scroll while focused.
  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  return (
    <div className={`focus-layer${shown ? " shown" : ""}`}>
      <div
        className="focus-prog"
        style={{ width: `${Math.round(Math.min(1, progress) * 100)}%` }}
      />
      <button className="focus-exit" onClick={onClose} aria-label="Exit focus mode">
        Exit focus <kbd>Esc</kbd>
      </button>
      <div className="focus-body">{children}</div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Phase = "idle" | "running" | "done";

export interface TypingResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  timeSec: number;
  correct: number;
  misses: number;
  keystrokes: number;
}

export interface UseTypingArgs {
  text: string;
  /** Optional countdown; when it elapses the run finishes automatically. */
  timeLimitSec?: number | null;
  /** When false, keystrokes are ignored (e.g. before a countdown ends). */
  enabled?: boolean;
  onComplete?: (result: TypingResult) => void;
}

export interface TypingState {
  typed: string;
  phase: Phase;
  elapsed: number;
  result: TypingResult | null;
  nextChar: string;
  liveWpm: number;
  liveAccuracy: number;
  misses: number;
  missCount: number;
  missFlash: boolean;
  progress: number;
  reset: () => void;
}

/**
 * The Keebo typing engine. Only the *correct* key advances the cursor — a
 * wrong key is rejected, counted as a miss, and flashed. You can never type
 * ahead of yourself, so every keystroke that lands is a correct one.
 */
export function useTyping({
  text,
  timeLimitSec = null,
  enabled = true,
  onComplete,
}: UseTypingArgs): TypingState {
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<TypingResult | null>(null);
  const [missCount, setMissCount] = useState(0);
  const [missFlash, setMissFlash] = useState(false);

  const startRef = useRef<number | null>(null);
  const keystrokes = useRef(0);
  const missRef = useRef(0);
  const typedRef = useRef("");
  const phaseRef = useRef<Phase>("idle");
  const completeRef = useRef(onComplete);

  typedRef.current = typed;
  phaseRef.current = phase;
  completeRef.current = onComplete;

  const reset = useCallback(() => {
    startRef.current = null;
    keystrokes.current = 0;
    missRef.current = 0;
    typedRef.current = "";
    setTyped("");
    setPhase("idle");
    setElapsed(0);
    setResult(null);
    setMissCount(0);
    setMissFlash(false);
  }, []);

  // Start over whenever the target text changes.
  useEffect(() => {
    reset();
  }, [text, reset]);

  const finish = useCallback(
    (finalTyped: string) => {
      if (phaseRef.current === "done") return;
      const secs = startRef.current
        ? Math.max((Date.now() - startRef.current) / 1000, 0.1)
        : 0.1;
      const correct = finalTyped.length;
      const ks = keystrokes.current;
      const res: TypingResult = {
        wpm: Math.round(correct / 5 / (secs / 60)),
        rawWpm: Math.round(ks / 5 / (secs / 60)),
        accuracy: ks ? Math.round((correct / ks) * 100) : 100,
        timeSec: Math.round(secs * 10) / 10,
        correct,
        misses: missRef.current,
        keystrokes: ks,
      };
      setResult(res);
      setPhase("done");
      completeRef.current?.(res);
    },
    [],
  );

  // Global keyboard capture — only the correct key moves you forward.
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (phaseRef.current === "done") return;
      const k = e.key;
      if (k === "Backspace" || k === " ") e.preventDefault();
      if (k.length !== 1) return;
      e.preventDefault();

      const cur = typedRef.current;
      if (cur.length >= text.length) return;
      const expected = text[cur.length];

      if (startRef.current === null) {
        startRef.current = Date.now();
        setPhase("running");
      }
      keystrokes.current += 1;

      if (k === expected) {
        const next = cur + k;
        typedRef.current = next;
        setTyped(next);
      } else {
        missRef.current += 1;
        setMissCount((m) => m + 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, text]);

  // Brief "oops" flash after each miss.
  useEffect(() => {
    if (missCount === 0) return;
    setMissFlash(true);
    const id = window.setTimeout(() => setMissFlash(false), 420);
    return () => window.clearTimeout(id);
  }, [missCount]);

  // Live clock + countdown.
  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      const s = startRef.current ? (Date.now() - startRef.current) / 1000 : 0;
      setElapsed(s);
      if (timeLimitSec && s >= timeLimitSec) finish(typedRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, timeLimitSec, finish]);

  // Finish once the whole passage is typed.
  useEffect(() => {
    if (phase === "running" && text.length > 0 && typed.length >= text.length) {
      finish(typed);
    }
  }, [typed, phase, text, finish]);

  const liveWpm =
    elapsed > 0.3 ? Math.round(typed.length / 5 / (elapsed / 60)) : 0;
  const ks = keystrokes.current;
  const liveAccuracy = ks ? Math.round((typed.length / ks) * 100) : 100;

  return {
    typed,
    phase,
    elapsed,
    result,
    nextChar: phase === "done" ? "" : text[typed.length] ?? "",
    liveWpm,
    liveAccuracy,
    misses: missRef.current,
    missCount,
    missFlash,
    progress: text.length ? typed.length / text.length : 0,
    reset,
  };
}

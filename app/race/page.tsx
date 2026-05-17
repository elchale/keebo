"use client";

import { useEffect, useRef, useState } from "react";
import { QUOTES, randomQuote, type Quote } from "@/lib/quotes";
import { useTyping } from "@/lib/useTyping";
import { FocusStrip } from "@/components/FocusStrip";
import { FocusOverlay } from "@/components/FocusOverlay";
import { Keebo } from "@/components/Keebo";
import { Results } from "@/components/Results";
import { addRun, getRuns } from "@/lib/stats";

type Phase = "ready" | "count" | "racing" | "done";

interface Bot {
  name: string;
  emoji: string;
  wpm: number;
  progress: number;
  finishedAt: number | null;
}

const RIVALS = [
  { name: "Hopps", emoji: "🐰" },
  { name: "Foxtrot", emoji: "🦊" },
  { name: "Shelly", emoji: "🐢" },
  { name: "Mittens", emoji: "🐱" },
  { name: "Hoot", emoji: "🦉" },
  { name: "Lily", emoji: "🐸" },
];

function makeBots(): Bot[] {
  return [...RIVALS]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((r) => ({
      ...r,
      wpm: 28 + Math.round(Math.random() * 38),
      progress: 0,
      finishedAt: null,
    }));
}

function ordinal(n: number): string {
  return ["1st", "2nd", "3rd", "4th"][n - 1] ?? `${n}th`;
}

export default function ShowdownPage() {
  // Deterministic initial values; randomised after mount to avoid hydration mismatch.
  const [quote, setQuote] = useState<Quote>(QUOTES[0]);
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(3);
  const [bots, setBots] = useState<Bot[]>(() =>
    RIVALS.slice(0, 3).map((r) => ({
      ...r,
      wpm: 40,
      progress: 0,
      finishedAt: null,
    })),
  );
  const [isBest, setIsBest] = useState(false);
  const [focused, setFocused] = useState(false);
  const quoteRef = useRef(quote);
  quoteRef.current = quote;

  const t = useTyping({
    text: quote.text,
    enabled: phase === "racing",
    onComplete: (r) => {
      setPhase("done");
      setFocused(false);
      const prevBest = getRuns()
        .filter((x) => x.mode === "race")
        .reduce((m, x) => Math.max(m, x.wpm), 0);
      setIsBest(r.wpm > prevBest && r.wpm > 0);
      addRun({
        mode: "race",
        label: `Showdown · ${quoteRef.current.source}`,
        wpm: r.wpm,
        rawWpm: r.rawWpm,
        accuracy: r.accuracy,
        at: Date.now(),
      });
    },
  });

  // Pick a random passage once we're on the client.
  useEffect(() => {
    setQuote(randomQuote());
  }, []);

  // Fresh field whenever the passage changes.
  useEffect(() => {
    setBots(makeBots());
    setPhase("ready");
    setCount(3);
    setIsBest(false);
    setFocused(false);
  }, [quote]);

  // Countdown 3 · 2 · 1 · GO
  useEffect(() => {
    if (phase !== "count") return;
    if (count <= 0) {
      const id = window.setTimeout(() => setPhase("racing"), 450);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setCount((c) => c - 1), 700);
    return () => window.clearTimeout(id);
  }, [phase, count]);

  // Drive the rivals.
  useEffect(() => {
    if (phase !== "racing") return;
    const start = Date.now();
    const len = quote.text.length;
    const id = window.setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      setBots((prev) =>
        prev.map((b) => {
          if (b.finishedAt != null) return b;
          const delta = ((b.wpm * 5) / 60) * 0.12 / len;
          const p = Math.min(1, b.progress + delta);
          return { ...b, progress: p, finishedAt: p >= 1 ? elapsed : null };
        }),
      );
    }, 120);
    return () => window.clearInterval(id);
  }, [phase, quote.text]);

  const startRace = () => {
    setCount(3);
    setPhase("count");
    setFocused(true);
  };
  const raceAgain = () => {
    t.reset();
    setBots(makeBots());
    setCount(3);
    setIsBest(false);
    setPhase("count");
    setFocused(true);
  };
  const newPassage = () => setQuote(randomQuote(quote.text));

  const racers = [
    {
      name: "You",
      emoji: "🚀",
      you: true,
      progress: t.progress,
      finishedAt: t.result?.timeSec ?? null,
      wpm: t.result?.wpm ?? t.liveWpm,
    },
    ...bots.map((b) => ({
      name: b.name,
      emoji: b.emoji,
      you: false,
      progress: b.progress,
      finishedAt: b.finishedAt,
      wpm: b.wpm,
    })),
  ];
  const ranked = [...racers].sort((a, b) => {
    if (a.finishedAt != null && b.finishedAt != null)
      return a.finishedAt - b.finishedAt;
    if (a.finishedAt != null) return -1;
    if (b.finishedAt != null) return 1;
    return b.progress - a.progress;
  });
  const placeOf = (name: string) =>
    ranked.findIndex((r) => r.name === name) + 1;

  const done = phase === "done";
  const mood = done
    ? placeOf("You") === 1
      ? "cheer"
      : "happy"
    : t.missFlash
      ? "oops"
      : phase === "racing"
        ? "happy"
        : "idle";

  const lanes = (
    <div className="card" style={{ padding: "1.2rem 1.3rem" }}>
      <div className="lanes">
        {racers.map((r) => {
          const pct = Math.round(r.progress * 100);
          return (
            <div className="lane" key={r.name}>
              <div className={`lane-name${r.you ? " you" : ""}`}>
                {r.you ? "You" : r.name}
              </div>
              <div className="lane-rail">
                <div
                  className={`lane-fill${r.you ? " you" : ""}`}
                  style={{ width: `${pct}%` }}
                />
                <div className="lane-runner" style={{ left: `${pct}%` }}>
                  {r.emoji}
                </div>
              </div>
              <div className="lane-place">
                {done ? ordinal(placeOf(r.name)) : `${Math.round(r.wpm)}`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const raceMain =
    phase === "count" ? (
      <div className="countdown" key={count}>
        {count > 0 ? count : "GO!"}
      </div>
    ) : (
      <>
        <div className="stage-top">
          <Keebo mood={mood} size={84} />
          <div className="chip">
            <span className="chip-num coral">{t.liveWpm}</span>
            <span className="chip-label">wpm</span>
          </div>
          <div className="chip">
            <span className="chip-num mint">{t.liveAccuracy}%</span>
            <span className="chip-label">accuracy</span>
          </div>
          <div className="chip">
            <span className="chip-num miss">{t.misses}</span>
            <span className="chip-label">oops</span>
          </div>
        </div>
        <FocusStrip text={quote.text} typed={t.typed} missCount={t.missCount} />
        <p className="start-hint">
          {phase === "racing"
            ? "— " + quote.source
            : "Press start when your hands are ready."}
        </p>
      </>
    );

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Showdown · race the rivals</span>
        <h1>First clean finish wins!</h1>
        <p>
          Type the passage exactly — a wrong key never lands, so stay accurate
          and you stay fast.
        </p>
      </div>

      {done && t.result ? (
        <>
          <div style={{ marginBottom: "1.3rem" }}>{lanes}</div>
          <div className="stage">
            <Results result={t.result} isBest={isBest} />
            <div className="result-verdict" style={{ marginTop: "0.8rem" }}>
              You finished{" "}
              <span style={{ color: "var(--coral)" }}>
                {ordinal(placeOf("You"))}
              </span>{" "}
              of {racers.length}!
            </div>
            <div className="center mt">
              <button className="btn btn-coral" onClick={raceAgain}>
                Race again
              </button>
              <button className="btn btn-grape" onClick={newPassage}>
                New passage →
              </button>
            </div>
          </div>
        </>
      ) : (
        !focused && (
          <>
            <div style={{ marginBottom: "1.3rem" }}>{lanes}</div>
            <div className="stage">{raceMain}</div>
            <div className="center mt">
              {phase === "racing" ? (
                <button
                  className="btn btn-coral"
                  onClick={() => setFocused(true)}
                >
                  ⛶ Enter focus mode
                </button>
              ) : (
                <>
                  <button
                    className="btn btn-coral btn-big"
                    onClick={startRace}
                  >
                    Start the race
                  </button>
                  <button className="btn" onClick={newPassage}>
                    Different passage
                  </button>
                </>
              )}
            </div>
          </>
        )
      )}

      <FocusOverlay
        open={focused}
        onClose={() => setFocused(false)}
        progress={t.progress}
      >
        {lanes}
        {raceMain}
      </FocusOverlay>
    </>
  );
}

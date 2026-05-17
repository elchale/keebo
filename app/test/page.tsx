"use client";

import { useEffect, useState } from "react";
import { WORDS } from "@/lib/words";
import { useTyping } from "@/lib/useTyping";
import { FocusStrip } from "@/components/FocusStrip";
import { FocusOverlay } from "@/components/FocusOverlay";
import { Keyboard } from "@/components/Keyboard";
import { Keebo } from "@/components/Keebo";
import { Results } from "@/components/Results";
import { addRun, getRuns } from "@/lib/stats";

type TestMode = "time" | "words";
const TIME_OPTS = [15, 30, 60, 120];
const WORD_OPTS = [10, 25, 50];

function randomWords(n: number): string {
  const out: string[] = [];
  let last = "";
  for (let i = 0; i < n; i++) {
    let w = WORDS[Math.floor(Math.random() * WORDS.length)];
    if (w === last) w = WORDS[Math.floor(Math.random() * WORDS.length)];
    out.push(w);
    last = w;
  }
  return out.join(" ");
}

export default function SprintPage() {
  const [mode, setMode] = useState<TestMode>("time");
  const [duration, setDuration] = useState(30);
  const [wordCount, setWordCount] = useState(25);
  const [round, setRound] = useState(0);
  const [showKeys, setShowKeys] = useState(false);
  const [isBest, setIsBest] = useState(false);
  const [focused, setFocused] = useState(false);

  // Generated after mount to keep server/client markup identical before hydration.
  const [text, setText] = useState("");
  useEffect(() => {
    setText(randomWords(mode === "time" ? 520 : wordCount));
  }, [mode, wordCount, round]);
  const label = mode === "time" ? `${duration}s sprint` : `${wordCount} words`;

  const t = useTyping({
    text,
    timeLimitSec: mode === "time" ? duration : null,
    onComplete: (r) => {
      const prevBest = getRuns()
        .filter((x) => x.mode === "test")
        .reduce((m, x) => Math.max(m, x.wpm), 0);
      setIsBest(r.wpm > prevBest && r.wpm > 0);
      addRun({
        mode: "test",
        label: `Sprint · ${label}`,
        wpm: r.wpm,
        rawWpm: r.rawWpm,
        accuracy: r.accuracy,
        at: Date.now(),
      });
    },
  });

  useEffect(() => {
    if (t.phase === "done") setFocused(false);
  }, [t.phase]);

  const start = () => {
    setRound((r) => r + 1);
    setIsBest(false);
    setFocused(true);
  };

  const running = t.phase === "running";
  const done = t.phase === "done";
  const remaining =
    mode === "time" ? Math.max(0, Math.ceil(duration - t.elapsed)) : 0;
  const mood = done
    ? "cheer"
    : t.missFlash
      ? "oops"
      : running
        ? "happy"
        : "idle";

  const challenge = (
    <>
      <div className="stage-top">
        <Keebo mood={mood} size={84} />
        {mode === "time" && (
          <div className="chip">
            <span className="chip-num coral">{remaining}</span>
            <span className="chip-label">seconds</span>
          </div>
        )}
        <div className="chip">
          <span className="chip-num">{t.liveWpm}</span>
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
      <FocusStrip text={text} typed={t.typed} missCount={t.missCount} />
      <p className="start-hint">
        {running
          ? "Wrong keys won't count — just keep finding the right one."
          : `${label} · press the glowing key to start`}
      </p>
      {showKeys && <Keyboard nextChar={t.nextChar} />}
    </>
  );

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Sprint · how fast, how clean?</span>
        <h1>Ready, set, type!</h1>
        <p>Just start typing — the timer begins on your first correct key.</p>
      </div>

      {!done && !focused && !running && (
        <div className="pill-row" style={{ marginBottom: "1.4rem" }}>
          <span className="pill-label">Mode</span>
          <div className="pills">
            {(["time", "words"] as TestMode[]).map((m) => (
              <button
                key={m}
                className={`pill${mode === m ? " on" : ""}`}
                onClick={() => setMode(m)}
              >
                {m === "time" ? "⏱ Timed" : "📝 Words"}
              </button>
            ))}
          </div>
          <span className="pill-label">
            {mode === "time" ? "Seconds" : "How many"}
          </span>
          <div className="pills">
            {(mode === "time" ? TIME_OPTS : WORD_OPTS).map((v) => {
              const on = mode === "time" ? v === duration : v === wordCount;
              return (
                <button
                  key={v}
                  className={`pill${on ? " on" : ""}`}
                  onClick={() =>
                    mode === "time" ? setDuration(v) : setWordCount(v)
                  }
                >
                  {v}
                </button>
              );
            })}
          </div>
          <button
            className="pill"
            style={{ marginLeft: "auto" }}
            onClick={() => setShowKeys((s) => !s)}
          >
            {showKeys ? "Hide keyboard" : "Show keyboard"}
          </button>
        </div>
      )}

      {done && t.result ? (
        <div className="stage">
          <Results result={t.result} isBest={isBest} />
          <div className="center mt">
            <button className="btn btn-coral" onClick={start}>
              Sprint again
            </button>
          </div>
        </div>
      ) : (
        !focused && (
          <div className="stage">
            {challenge}
            <div className="center mt">
              {running ? (
                <button
                  className="btn btn-coral"
                  onClick={() => setFocused(true)}
                >
                  ⛶ Enter focus mode
                </button>
              ) : (
                <button className="btn btn-coral btn-big" onClick={start}>
                  Start sprint →
                </button>
              )}
            </div>
          </div>
        )
      )}

      <FocusOverlay
        open={focused}
        onClose={() => setFocused(false)}
        progress={t.progress}
      >
        {challenge}
      </FocusOverlay>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { LESSONS, getLesson, generateLessonText } from "@/lib/lessons";
import { useTyping } from "@/lib/useTyping";
import { hintFor, FINGER_NAME } from "@/lib/keys";
import { FocusStrip } from "@/components/FocusStrip";
import { FocusOverlay } from "@/components/FocusOverlay";
import { Keyboard, FingerLegend } from "@/components/Keyboard";
import { Keebo } from "@/components/Keebo";
import { Results } from "@/components/Results";
import {
  recordLesson,
  getLessonBests,
  addRun,
  type LessonBest,
} from "@/lib/stats";

const HUES: Array<[string, string]> = [
  ["#ff7a59", "#e85b3c"],
  ["#56c0f5", "#2f9fda"],
  ["#ffc24b", "#eca42c"],
  ["#2fc996", "#1ea87a"],
  ["#9b6dff", "#7d4ee8"],
  ["#ff8fab", "#e96f8d"],
];

export default function TrailPage() {
  const [lessonId, setLessonId] = useState(LESSONS[0].id);
  const [round, setRound] = useState(0);
  const [bests, setBests] = useState<Record<string, LessonBest>>({});
  const [isBest, setIsBest] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setBests(getLessonBests());
  }, []);

  const lesson = getLesson(lessonId)!;
  // Generated after mount so the server and client start from the same (empty) markup.
  const [text, setText] = useState("");
  useEffect(() => {
    setText(generateLessonText(getLesson(lessonId)!, 26));
  }, [lessonId, round]);

  const t = useTyping({
    text,
    onComplete: (r) => {
      const best = recordLesson(lesson.id, r.wpm, r.accuracy);
      setIsBest(best);
      setBests(getLessonBests());
      addRun({
        mode: "practice",
        label: `Trail · ${lesson.title}`,
        wpm: r.wpm,
        rawWpm: r.rawWpm,
        accuracy: r.accuracy,
        at: Date.now(),
      });
    },
  });

  // Stepping back to the normal page once a stop is cleared.
  useEffect(() => {
    if (t.phase === "done") setFocused(false);
  }, [t.phase]);

  const pick = (id: string) => {
    setLessonId(id);
    setRound((r) => r + 1);
    setIsBest(false);
    setFocused(true);
  };
  const again = () => {
    setRound((r) => r + 1);
    setIsBest(false);
    setFocused(true);
  };
  const nextStop = () => {
    const i = LESSONS.findIndex((l) => l.id === lessonId);
    pick(LESSONS[Math.min(i + 1, LESSONS.length - 1)].id);
  };

  const firstUncleared =
    LESSONS.find((l) => !bests[l.id])?.id ?? LESSONS[LESSONS.length - 1].id;
  const hint = hintFor(t.nextChar);
  const mood =
    t.phase === "done"
      ? "cheer"
      : t.missFlash
        ? "oops"
        : t.phase === "running"
          ? "happy"
          : "idle";
  const lessonIndex = LESSONS.findIndex((l) => l.id === lessonId);

  const challenge = (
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
      <FocusStrip text={text} typed={t.typed} missCount={t.missCount} />
      <p className="start-hint">
        {t.phase === "idle" ? (
          <>
            Stop {lesson.index}: <strong>{lesson.title}</strong> — press the
            glowing key to begin.
          </>
        ) : hint ? (
          <>
            Next: <strong>{FINGER_NAME[hint.finger]}</strong>
            {hint.needsShift ? " + Shift" : ""}
          </>
        ) : (
          "Keep going!"
        )}
      </p>
      <div>
        <Keyboard nextChar={t.nextChar} />
        <FingerLegend />
      </div>
    </>
  );

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">The Trail · {LESSONS.length} stops</span>
        <h1>Pick a stop and start walking.</h1>
        <p>
          Each stop adds a few new keys. Clear one to earn a ⭐ — Keebo walks
          the trail with you.
        </p>
      </div>

      <div className="trail">
        {LESSONS.map((l, i) => {
          const [bg, sh] = HUES[i % HUES.length];
          const b = bests[l.id];
          const isCurrent = l.id === firstUncleared;
          return (
            <button
              key={l.id}
              className={`stop${isCurrent ? " current" : ""}`}
              style={{ background: bg, boxShadow: `0 7px 0 ${sh}` }}
              onClick={() => pick(l.id)}
            >
              {isCurrent && <span className="stop-here">Keebo is here</span>}
              {b && <span className="stop-star">⭐</span>}
              <div className="stop-num">
                Stop {l.index}
                {b ? ` · ${b.wpm} wpm` : ""}
              </div>
              <div className="stop-title">{l.title}</div>
              <span className="stop-keys">
                {l.newKeys
                  .map((k) => (k === " " ? "␣" : k.toUpperCase()))
                  .join(" ")}
              </span>
            </button>
          );
        })}
      </div>

      {t.phase === "done" && t.result ? (
        <div className="stage mt-lg">
          <Results result={t.result} isBest={isBest} />
          <div className="center mt">
            <button className="btn btn-coral" onClick={again}>
              Walk it again
            </button>
            {lessonIndex < LESSONS.length - 1 && (
              <button className="btn btn-mint" onClick={nextStop}>
                Next stop →
              </button>
            )}
          </div>
        </div>
      ) : (
        !focused && (
          <div className="stage mt-lg">
            {challenge}
            <div className="center mt">
              <button className="btn btn-coral" onClick={() => setFocused(true)}>
                ⛶ Enter focus mode
              </button>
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

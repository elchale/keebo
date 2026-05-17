"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getRuns,
  clearRuns,
  getLessonBests,
  bestWpm,
  avgAccuracy,
  type Run,
} from "@/lib/stats";
import { LESSONS } from "@/lib/lessons";
import { Keebo } from "@/components/Keebo";

function timeAgo(ts: number): string {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const MODE_LABEL: Record<Run["mode"], string> = {
  test: "Sprint",
  race: "Showdown",
  practice: "Trail",
};

interface BadgeDef {
  icon: string;
  name: string;
  desc: string;
  earned: (ctx: {
    runs: Run[];
    best: number;
    lessonsCleared: number;
  }) => boolean;
}

const BADGES: BadgeDef[] = [
  { icon: "👣", name: "First Steps", desc: "Finish your first run", earned: (c) => c.runs.length >= 1 },
  { icon: "⚡", name: "Speedy", desc: "Reach 40 wpm", earned: (c) => c.best >= 40 },
  { icon: "🌩️", name: "Lightning", desc: "Reach 60 wpm", earned: (c) => c.best >= 60 },
  { icon: "🎯", name: "Sharp Eye", desc: "Score 98% accuracy", earned: (c) => c.runs.some((r) => r.accuracy >= 98) },
  { icon: "🏁", name: "Rival", desc: "Finish a Showdown race", earned: (c) => c.runs.some((r) => r.mode === "race") },
  { icon: "🔥", name: "Dedicated", desc: "Complete 20 runs", earned: (c) => c.runs.length >= 20 },
  { icon: "🏕️", name: "Trail Blazer", desc: "Clear every Trail stop", earned: (c) => c.lessonsCleared >= LESSONS.length },
  { icon: "👑", name: "Keebo Champ", desc: "Reach 80 wpm", earned: (c) => c.best >= 80 },
];

export default function StatsPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [lessonsCleared, setLessonsCleared] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setRuns(getRuns());
    setLessonsCleared(Object.keys(getLessonBests()).length);
    setLoaded(true);
  }, []);

  const wipe = () => {
    if (!window.confirm("Erase all saved runs and badges?")) return;
    clearRuns();
    setRuns([]);
    setLessonsCleared(0);
  };

  const best = bestWpm(runs);
  const acc = avgAccuracy(runs);
  const recent = [...runs].reverse().slice(0, 8);
  const chart = runs.slice(-12);
  const chartMax = Math.max(50, ...chart.map((r) => r.wpm));
  const ctx = { runs, best, lessonsCleared };

  return (
    <>
      <div className="page-head spread">
        <div>
          <span className="eyebrow">Stats · your typing journey</span>
          <h1>Look how far you&apos;ve come!</h1>
          <p>Every run and badge is saved right here on this device.</p>
        </div>
        {runs.length > 0 && (
          <button className="btn" onClick={wipe}>
            Clear data
          </button>
        )}
      </div>

      {!loaded ? null : runs.length === 0 ? (
        <div className="empty">
          <Keebo mood="idle" size={120} />
          <h2 style={{ marginTop: "0.6rem" }}>No runs yet!</h2>
          <p className="muted" style={{ marginBottom: "1.2rem" }}>
            Take a few steps on the trail or run a sprint — your progress shows
            up here.
          </p>
          <div className="center">
            <Link href="/practice" className="btn btn-coral">
              Start the trail
            </Link>
            <Link href="/test" className="btn">
              Quick sprint
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="statbox">
              <div className="statbox-num" style={{ color: "var(--coral)" }}>
                {best}
              </div>
              <div className="statbox-label">Best wpm</div>
            </div>
            <div className="statbox">
              <div className="statbox-num" style={{ color: "var(--mint-dark)" }}>
                {acc}%
              </div>
              <div className="statbox-label">Avg accuracy</div>
            </div>
            <div className="statbox">
              <div className="statbox-num" style={{ color: "var(--sky-dark)" }}>
                {runs.length}
              </div>
              <div className="statbox-label">Runs done</div>
            </div>
            <div className="statbox">
              <div className="statbox-num" style={{ color: "var(--grape)" }}>
                {lessonsCleared}/{LESSONS.length}
              </div>
              <div className="statbox-label">Stops cleared</div>
            </div>
          </div>

          <div className="section-title mt-lg">Recent speed</div>
          <div className="chart">
            {chart.map((r, i) => (
              <div
                key={i}
                className="bar"
                style={{ height: `${Math.max(7, (r.wpm / chartMax) * 100)}%` }}
                title={`${r.wpm} wpm`}
              >
                <span>{r.wpm}</span>
              </div>
            ))}
          </div>

          <div className="section-title mt-lg">
            Badges · {BADGES.filter((b) => b.earned(ctx)).length}/{BADGES.length}
          </div>
          <div className="badges">
            {BADGES.map((b) => {
              const got = b.earned(ctx);
              return (
                <div key={b.name} className={`badge${got ? "" : " locked"}`}>
                  <div className="badge-icon">{got ? b.icon : "🔒"}</div>
                  <div className="badge-name">{b.name}</div>
                  <div className="badge-desc">{b.desc}</div>
                </div>
              );
            })}
          </div>

          <div className="section-title mt-lg">Recent runs</div>
          <div>
            {recent.map((r, i) => (
              <div className="run-row" key={i}>
                <span className={`run-tag ${r.mode}`}>
                  {MODE_LABEL[r.mode]}
                </span>
                <span style={{ flex: 1 }}>{r.label}</span>
                <strong>{r.wpm} wpm</strong>
                <span className="muted">{r.accuracy}%</span>
                <span className="muted" style={{ width: "4.5rem", textAlign: "right" }}>
                  {timeAgo(r.at)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

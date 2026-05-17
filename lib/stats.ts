// Local persistence for typing runs and lesson bests (localStorage only).

export interface Run {
  mode: "test" | "race" | "practice";
  label: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  at: number;
}

const RUNS_KEY = "ribbon.runs.v1";
const LESSON_KEY = "ribbon.lessons.v1";

export interface LessonBest {
  wpm: number;
  accuracy: number;
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function getRuns(): Run[] {
  return read<Run[]>(RUNS_KEY, []);
}

export function addRun(run: Run): Run[] {
  const runs = [...getRuns(), run].slice(-100);
  write(RUNS_KEY, runs);
  return runs;
}

export function clearRuns() {
  write(RUNS_KEY, []);
  write(LESSON_KEY, {});
}

export function getLessonBests(): Record<string, LessonBest> {
  return read<Record<string, LessonBest>>(LESSON_KEY, {});
}

/** Record a lesson result; returns true if it set a new WPM best. */
export function recordLesson(id: string, wpm: number, accuracy: number): boolean {
  const all = getLessonBests();
  const prev = all[id];
  const isBest = !prev || wpm > prev.wpm;
  if (isBest) {
    all[id] = { wpm, accuracy };
    write(LESSON_KEY, all);
  }
  return isBest;
}

export function bestWpm(runs: Run[]): number {
  return runs.reduce((m, r) => Math.max(m, r.wpm), 0);
}

export function avgAccuracy(runs: Run[]): number {
  if (!runs.length) return 0;
  return Math.round(runs.reduce((s, r) => s + r.accuracy, 0) / runs.length);
}

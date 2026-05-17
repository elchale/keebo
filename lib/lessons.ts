import { WORDS } from "./words";

export interface Lesson {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  newKeys: string[];   // keys introduced by this lesson
  keys: string[];      // every key available so far (cumulative)
  kind: "drill" | "words" | "caps";
}

// Raw definition: only the freshly introduced keys per step.
const STEPS: Array<Omit<Lesson, "index" | "keys">> = [
  { id: "home-fj", title: "Home Anchors", subtitle: "The index-finger pegs", newKeys: ["f", "j"], kind: "drill" },
  { id: "home-dk", title: "Home Reach", subtitle: "Middle fingers join in", newKeys: ["d", "k"], kind: "drill" },
  { id: "home-sl", title: "Home Glide", subtitle: "Ring fingers settle", newKeys: ["s", "l"], kind: "drill" },
  { id: "home-edges", title: "Home Edges", subtitle: "Pinkies take their posts", newKeys: ["a", ";"], kind: "drill" },
  { id: "home-gh", title: "Index Stretch", subtitle: "The inner reach completes home row", newKeys: ["g", "h"], kind: "drill" },
  { id: "top-ei", title: "Top Row I", subtitle: "Reach up with the middle fingers", newKeys: ["e", "i"], kind: "drill" },
  { id: "top-ru", title: "Top Row II", subtitle: "Index fingers climb", newKeys: ["r", "u"], kind: "drill" },
  { id: "top-ty", title: "Top Row III", subtitle: "The inner top stretch", newKeys: ["t", "y"], kind: "drill" },
  { id: "top-wo", title: "Top Row IV", subtitle: "Ring fingers reach up", newKeys: ["w", "o"], kind: "drill" },
  { id: "top-qp", title: "Common Words", subtitle: "Top row complete — now real words", newKeys: ["q", "p"], kind: "words" },
  { id: "bot-cm", title: "Bottom Row", subtitle: "Curl down to the lower keys", newKeys: ["c", "v", "n", "m"], kind: "words" },
  { id: "bot-all", title: "Full Alphabet", subtitle: "Every letter in play", newKeys: ["z", "x", "b", ",", ".", "/"], kind: "words" },
  { id: "caps", title: "Capitals & Marks", subtitle: "Shift, commas, and periods", newKeys: ["Shift", ",", "."], kind: "caps" },
];

// Build cumulative key sets.
export const LESSONS: Lesson[] = (() => {
  const seen: string[] = [];
  return STEPS.map((s, i) => {
    for (const k of s.newKeys) if (k.length === 1 && !seen.includes(k)) seen.push(k);
    return { ...s, index: i + 1, keys: [...seen] };
  });
})();

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** Pseudo-word drills built only from the lesson's available keys. */
function buildDrill(lesson: Lesson, tokens: number): string {
  const pool = lesson.keys.filter((k) => k !== ";");
  const fresh = lesson.newKeys.filter((k) => k.length === 1 && k !== ";");
  const out: string[] = [];
  for (let i = 0; i < tokens; i++) {
    const len = 2 + Math.floor(Math.random() * 3); // 2..4
    let tok = "";
    for (let j = 0; j < len; j++) {
      const useFresh = fresh.length > 0 && Math.random() < 0.55;
      tok += pick(useFresh ? fresh : pool);
    }
    out.push(tok);
  }
  return out.join(" ");
}

/** Real words filtered to the lesson's available letters. */
function wordsFor(lesson: Lesson): string[] {
  const set = new Set(lesson.keys);
  return WORDS.filter((w) => [...w].every((c) => set.has(c)));
}

function buildWords(lesson: Lesson, count: number): string {
  const pool = wordsFor(lesson);
  if (pool.length < 12) return buildDrill(lesson, count);
  const out: string[] = [];
  let last = "";
  for (let i = 0; i < count; i++) {
    let w = pick(pool);
    if (w === last && pool.length > 1) w = pick(pool);
    out.push(w);
    last = w;
  }
  return out.join(" ");
}

/** Words with sentence-style capitals and punctuation. */
function buildCaps(count: number): string {
  const out: string[] = [];
  let startSentence = true;
  for (let i = 0; i < count; i++) {
    let w = pick(WORDS);
    if (startSentence || Math.random() < 0.15) {
      w = w[0].toUpperCase() + w.slice(1);
    }
    startSentence = false;
    const last = i === count - 1;
    const r = Math.random();
    if (last) {
      w += ".";
    } else if (r < 0.16) {
      w += ".";
      startSentence = true;
    } else if (r < 0.28) {
      w += ",";
    }
    out.push(w);
  }
  return out.join(" ");
}

/** Generate the practice passage for a lesson. */
export function generateLessonText(lesson: Lesson, count = 30): string {
  if (lesson.kind === "drill") return buildDrill(lesson, count);
  if (lesson.kind === "caps") return buildCaps(count);
  return buildWords(lesson, count);
}

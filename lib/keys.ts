// Touch-typing key/finger model for the standard US QWERTY layout.

export type Finger =
  | "lp" | "lr" | "lm" | "li"
  | "ri" | "rm" | "rr" | "rp"
  | "th";

export const FINGER_NAME: Record<Finger, string> = {
  lp: "Left pinky",
  lr: "Left ring",
  lm: "Left middle",
  li: "Left index",
  ri: "Right index",
  rm: "Right middle",
  rr: "Right ring",
  rp: "Right pinky",
  th: "Thumb",
};

export const FINGER_VAR: Record<Finger, string> = {
  lp: "var(--f-lp)",
  lr: "var(--f-lr)",
  lm: "var(--f-lm)",
  li: "var(--f-li)",
  ri: "var(--f-ri)",
  rm: "var(--f-rm)",
  rr: "var(--f-rr)",
  rp: "var(--f-rp)",
  th: "var(--f-th)",
};

// Which finger presses each key.
export const KEY_FINGER: Record<string, Finger> = {
  "`": "lp", "1": "lp", q: "lp", a: "lp", z: "lp",
  "2": "lr", w: "lr", s: "lr", x: "lr",
  "3": "lm", e: "lm", d: "lm", c: "lm",
  "4": "li", "5": "li", r: "li", t: "li", f: "li", g: "li", v: "li", b: "li",
  "6": "ri", "7": "ri", y: "ri", u: "ri", h: "ri", j: "ri", n: "ri", m: "ri",
  "8": "rm", i: "rm", k: "rm", ",": "rm",
  "9": "rr", o: "rr", l: "rr", ".": "rr",
  "0": "rp", "-": "rp", "=": "rp", p: "rp",
  "[": "rp", "]": "rp", "\\": "rp", ";": "rp", "'": "rp", "/": "rp",
  " ": "th",
};

// The physical rows of letter/number keys.
export const ROWS: string[][] = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
];

// Shifted characters that share a base key, so we can highlight the base.
const SHIFT_MAP: Record<string, string> = {
  "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6",
  "&": "7", "*": "8", "(": "9", ")": "0", _: "-", "+": "=",
  "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",",
  ">": ".", "?": "/", "~": "`",
};

export interface KeyHint {
  base: string;        // physical key to press
  finger: Finger;      // finger that presses it
  needsShift: boolean; // whether Shift is also required
}

/** Resolve the physical key + finger needed to produce a character. */
export function hintFor(ch: string): KeyHint | null {
  if (!ch) return null;
  const upper = ch >= "A" && ch <= "Z";
  if (upper) {
    const base = ch.toLowerCase();
    return { base, finger: KEY_FINGER[base], needsShift: true };
  }
  if (ch in SHIFT_MAP) {
    const base = SHIFT_MAP[ch];
    return { base, finger: KEY_FINGER[base], needsShift: true };
  }
  const finger = KEY_FINGER[ch];
  if (!finger) return null;
  return { base: ch, finger, needsShift: false };
}

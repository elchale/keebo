// Short passages for tests and races. Kept punctuation-light for fair typing.
export interface Quote {
  text: string;
  source: string;
}

export const QUOTES: Quote[] = [
  {
    text: "The keyboard is a tool, and like any tool it rewards the patient hand. Speed is a side effect of accuracy, never a substitute for it.",
    source: "Ribbon Handbook",
  },
  {
    text: "Keep your fingers resting on the home row and let each one return there after it strikes. The hand that wanders is the hand that slows.",
    source: "Ribbon Handbook",
  },
  {
    text: "It is not enough to be busy, so are the ants. The question is what are we busy about, and whether the work is done with care.",
    source: "Henry David Thoreau",
  },
  {
    text: "The quick brown fox jumps over the lazy dog while a calm river flows past the old stone bridge under a wide and quiet sky.",
    source: "Typing Drill",
  },
  {
    text: "Practice does not make perfect. Only perfect practice makes perfect, so slow down until the motion is clean and then let it grow.",
    source: "Vince Lombardi",
  },
  {
    text: "A smooth sea never made a skilled sailor, and an easy passage never built a steady hand. Welcome the words that fight back.",
    source: "Franklin Roosevelt",
  },
  {
    text: "Words are, in my not so humble opinion, our most inexhaustible source of magic, capable of both inflicting injury and remedying it.",
    source: "J. K. Rowling",
  },
  {
    text: "The future depends on what you do today, one small habit at a time, repeated until the difficult becomes ordinary and then easy.",
    source: "Mahatma Gandhi",
  },
  {
    text: "Type as if every letter matters, because it does. The reader never sees your speed, only the clean sentence you left behind.",
    source: "Ribbon Handbook",
  },
  {
    text: "Look at the screen, not your hands. Trust the map your fingers have learned, and the keys will rise to meet them every time.",
    source: "Ribbon Handbook",
  },
  {
    text: "Great things are not done by impulse, but by a series of small things brought together with patience and a quiet, steady focus.",
    source: "Vincent van Gogh",
  },
  {
    text: "We are what we repeatedly do. Excellence, then, is not an act but a habit formed in the long, plain hours of honest practice.",
    source: "Will Durant",
  },
];

export function randomQuote(exclude?: string): Quote {
  const pool = exclude ? QUOTES.filter((q) => q.text !== exclude) : QUOTES;
  return pool[Math.floor(Math.random() * pool.length)];
}

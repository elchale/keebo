export type Mood = "idle" | "happy" | "oops" | "cheer";

interface Props {
  mood?: Mood;
  size?: number;
}

/** Keebo — the friendly keycap mascot. Its face reacts to how you type. */
export function Keebo({ mood = "idle", size = 112 }: Props) {
  const showCheeks = mood === "happy" || mood === "cheer";
  const animClass =
    mood === "cheer" ? "keebo cheer" : mood === "oops" ? "keebo oops" : "keebo";

  return (
    <svg
      className={animClass}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Keebo looking ${mood}`}
    >
      {/* keycap body */}
      <rect x="18" y="30" width="84" height="78" rx="24" fill="var(--coral-dark)" />
      <rect x="18" y="22" width="84" height="78" rx="24" fill="var(--coral)" />
      {/* shine */}
      <ellipse cx="42" cy="42" rx="16" ry="10" fill="#fff" opacity="0.28" />

      {/* cheeks */}
      {showCheeks && (
        <>
          <circle cx="34" cy="74" r="7" fill="var(--pink)" opacity="0.85" />
          <circle cx="86" cy="74" r="7" fill="var(--pink)" opacity="0.85" />
        </>
      )}

      {/* eyes */}
      {mood === "cheer" ? (
        <>
          <path d="M34 60 q9 -12 18 0" stroke="#3a2f3a" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M68 60 q9 -12 18 0" stroke="#3a2f3a" strokeWidth="5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "oops" ? (
        <>
          <circle cx="45" cy="58" r="12" fill="#fff" />
          <circle cx="75" cy="58" r="12" fill="#fff" />
          <circle cx="45" cy="60" r="4" fill="#3a2f3a" />
          <circle cx="75" cy="60" r="4" fill="#3a2f3a" />
        </>
      ) : (
        <>
          <circle cx="45" cy="58" r="9.5" fill="#fff" />
          <circle cx="75" cy="58" r="9.5" fill="#fff" />
          <circle cx={mood === "happy" ? 46 : 45} cy={mood === "happy" ? 56 : 59} r="5" fill="#3a2f3a" />
          <circle cx={mood === "happy" ? 76 : 75} cy={mood === "happy" ? 56 : 59} r="5" fill="#3a2f3a" />
          <circle cx="48" cy="54" r="1.8" fill="#fff" />
          <circle cx="78" cy="54" r="1.8" fill="#fff" />
        </>
      )}

      {/* mouth */}
      {mood === "cheer" ? (
        <path d="M44 74 q16 22 32 0 z" fill="#3a2f3a" />
      ) : mood === "oops" ? (
        <ellipse cx="60" cy="80" rx="7" ry="8" fill="#3a2f3a" />
      ) : mood === "happy" ? (
        <path d="M44 76 q16 16 32 0" stroke="#3a2f3a" strokeWidth="5" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M48 76 q12 9 24 0" stroke="#3a2f3a" strokeWidth="5" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}

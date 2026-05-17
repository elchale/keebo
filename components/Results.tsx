import type { TypingResult } from "@/lib/useTyping";
import { Keebo } from "./Keebo";

function verdict(wpm: number, acc: number): string {
  if (acc < 88) return "Slow it down — clean keys win!";
  if (wpm < 22) return "Nice start. Keep those hands home.";
  if (wpm < 38) return "You're finding your rhythm!";
  if (wpm < 55) return "Smooth and steady — great hands!";
  if (wpm < 75) return "Wow, fast AND tidy!";
  if (wpm < 95) return "Keebo can barely keep up!";
  return "Absolutely electric typing!";
}

interface Props {
  result: TypingResult;
  isBest?: boolean;
}

/** Shared celebratory results panel. */
export function Results({ result, isBest }: Props) {
  return (
    <div className="result">
      <Keebo mood="cheer" size={104} />
      {isBest && <div className="best-banner">⭐ New personal best!</div>}
      <div className="result-big">
        {result.wpm}
        <small> wpm</small>
      </div>
      <div className="result-verdict">
        {verdict(result.wpm, result.accuracy)}
      </div>
      <div className="result-stats">
        <div className="rstat">
          <div className="rstat-num" style={{ color: "var(--mint-dark)" }}>
            {result.accuracy}%
          </div>
          <div className="rstat-label">Accuracy</div>
        </div>
        <div className="rstat">
          <div className="rstat-num" style={{ color: "var(--sky-dark)" }}>
            {result.rawWpm}
          </div>
          <div className="rstat-label">Raw speed</div>
        </div>
        <div className="rstat">
          <div className="rstat-num">{result.timeSec}s</div>
          <div className="rstat-label">Time</div>
        </div>
        <div className="rstat">
          <div className="rstat-num" style={{ color: "var(--miss)" }}>
            {result.misses}
          </div>
          <div className="rstat-label">Wrong keys</div>
        </div>
      </div>
    </div>
  );
}

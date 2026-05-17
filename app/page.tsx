import Link from "next/link";
import { Keebo } from "@/components/Keebo";

const MODES = [
  {
    cls: "c1",
    href: "/practice",
    emoji: "🐾",
    title: "The Trail",
    body: "Friendly stops that teach the keyboard one finger at a time, with a glowing on-screen guide.",
    go: "Start walking",
  },
  {
    cls: "c2",
    href: "/test",
    emoji: "⏱️",
    title: "Sprint",
    body: "A quick burst against the clock. See how many clean keys you can land before time runs out.",
    go: "Beat the clock",
  },
  {
    cls: "c3",
    href: "/race",
    emoji: "🚩",
    title: "Showdown",
    body: "Line up against Keebo's rival typists and dash across the finish line — accuracy decides it.",
    go: "Race a rival",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Hello, happy hands 👋</span>
          <h1 className="hero-title">
            Learn to type, <em>one key</em> at a time.
          </h1>
          <svg className="squiggle" viewBox="0 0 190 14" fill="none">
            <path
              d="M2 8C20 2 30 12 48 8s28-10 46-4 30 10 48 4 28-8 44-2"
              stroke="var(--sun)"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <p className="hero-sub">
            Keebo is a playground for your fingers. It only moves you forward
            when you press the <strong>correct</strong> key — so you can never
            practise a mistake.
          </p>
          <div className="hero-cta">
            <Link href="/practice" className="btn btn-coral btn-big">
              Start the trail
            </Link>
            <Link href="/test" className="btn btn-big">
              Quick sprint
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <Keebo mood="happy" size={210} />
        </div>
      </section>

      <div className="mode-grid">
        {MODES.map((m) => (
          <Link key={m.href} href={m.href} className={`mode-card ${m.cls}`}>
            <div className="mode-emoji">{m.emoji}</div>
            <h3>{m.title}</h3>
            <p>{m.body}</p>
            <div className="go">{m.go} →</div>
          </Link>
        ))}
      </div>

      <div className="card mt-lg" style={{ padding: "1.7rem 1.9rem" }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
          Why one key at a time?
        </h2>
        <p style={{ margin: 0, color: "var(--ink-soft)", maxWidth: "66ch" }}>
          Most typing apps let you race ahead and fix mistakes later. Keebo
          doesn&apos;t. The wrong key simply won&apos;t go in — it wobbles, Keebo
          looks surprised, and you try again. That means every keystroke your
          fingers actually learn is a correct one. Good habits, built in.
        </p>
      </div>
    </>
  );
}

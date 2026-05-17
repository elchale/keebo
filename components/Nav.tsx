"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/practice", label: "Trail" },
  { href: "/test", label: "Sprint" },
  { href: "/race", label: "Showdown" },
  { href: "/progress", label: "Stats" },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="app-nav">
      <div className="nav-inner">
        <Link href="/" className="brand">
          <span className="brand-chip">⌨</span>
          Keebo
        </Link>
        <div className="nav-links">
          {LINKS.map((l) => {
            const active = path === l.href || path.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`nav-link${active ? " active" : ""}`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

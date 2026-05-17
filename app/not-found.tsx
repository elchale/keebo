import Link from "next/link";
import { Keebo } from "@/components/Keebo";

export default function NotFound() {
  return (
    <div className="empty" style={{ marginTop: "2rem" }}>
      <Keebo mood="oops" size={120} />
      <h2 style={{ marginTop: "0.6rem" }}>Hmm, that page wandered off.</h2>
      <p className="muted" style={{ marginBottom: "1.2rem" }}>
        Keebo looked everywhere and couldn&apos;t find it.
      </p>
      <Link href="/" className="btn btn-coral">
        Back to the playground
      </Link>
    </div>
  );
}

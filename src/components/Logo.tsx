import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="SoulNode home">
      <svg viewBox="0 0 20 20" aria-hidden="true" width={20} height={20}>
        <circle cx="10" cy="10" r="8" fill="none" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="10" cy="10" r="2.6" fill="var(--accent)" />
      </svg>
      SoulNode
    </Link>
  );
}

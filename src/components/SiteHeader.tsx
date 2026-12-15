import Link from "next/link";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { WalletConnect } from "./WalletConnect";

const NAV = [
  { href: "/explorer", label: "Explorer" },
  { href: "/polls", label: "Polls" },
  { href: "/issuers", label: "Issuers" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Logo />
        <nav aria-label="Main" className="nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <WalletConnect />
        </div>
      </div>
    </header>
  );
}

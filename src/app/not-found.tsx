import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <EmptyState
          title="No soul here"
          action={
            <Link href="/explorer" className="ghost" style={{ marginTop: 12 }}>
              Open the explorer
            </Link>
          }
        >
          <p>This address has not minted a soul, or the link is wrong.</p>
        </EmptyState>
      </div>
    </section>
  );
}

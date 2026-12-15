import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = { title: "Issuers" };

export default function Issuers() {
  return (
    <section className="section">
      <div className="wrap">
        <header className="page-head">
          <h1>Issuers</h1>
          <p className="lead">
            Issuers sign attestations. At launch these are the SoulNode oracle, which reads public on-chain records, and a
            small invited group of organisations.
          </p>
        </header>
        <EmptyState title="The issuer console is not open yet">
          <p>Invited issuers will sign attestations here and anchor each batch to Cardano in one transaction.</p>
        </EmptyState>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";

export const metadata: Metadata = { title: "Polls" };

export default function Polls() {
  return (
    <section className="section">
      <div className="wrap">
        <header className="page-head">
          <h1>Polls</h1>
          <p className="lead">Every poll is counted twice: once by Soul Points and once by ADA stake.</p>
        </header>
        <EmptyState title="No polls yet">
          <p>
            When polls open, you will see both results side by side, so anyone can tell when the people doing the work
            and the people holding the stake disagree.
          </p>
        </EmptyState>
      </div>
    </section>
  );
}

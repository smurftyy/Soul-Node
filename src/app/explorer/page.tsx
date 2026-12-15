import type { Metadata } from "next";
import Link from "next/link";
import { SoulSeal } from "@/components/SoulSeal";
import { SAMPLE_SOULS, sampleScore } from "@/fixtures/souls";

export const metadata: Metadata = { title: "Explorer" };

export default function Explorer() {
  const ranked = SAMPLE_SOULS.map((soul) => ({ soul, score: sampleScore(soul) })).sort(
    (a, b) => b.score.soulPoints - a.score.soulPoints,
  );
  return (
    <section className="section">
      <div className="wrap">
        <header className="page-head">
          <h1>Explorer</h1>
          <p className="lead">Souls ranked by Soul Points. These four are samples until the indexer goes live.</p>
        </header>
        <ul className="soul-list">
          {ranked.map(({ soul, score }) => (
            <li key={soul.handle}>
              <Link href={`/soul/${soul.handle}`}>
                <SoulSeal byCategory={score.byCategory} size={48} />
                <span>
                  {soul.handle}
                  <small>{soul.note}</small>
                </span>
                <span className="num">
                  {score.soulPoints.toFixed(1)}
                  <small>Soul Points</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

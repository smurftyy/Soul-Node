import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORY_NAMES, CategoryBars } from "@/components/CategoryBars";
import { SoulSeal } from "@/components/SoulSeal";
import { ACTIVITY_LABELS, ISSUERS, SAMPLE_NOW, SAMPLE_SOULS, findSample, sampleScore } from "@/fixtures/souls";

type Props = { params: Promise<{ handle: string }> };

export function generateStaticParams() {
  return SAMPLE_SOULS.map((s) => ({ handle: s.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { title: handle };
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function SoulPage({ params }: Props) {
  const { handle } = await params;
  const soul = findSample(handle);
  if (!soul) notFound();
  const s = sampleScore(soul);
  const recent = [...s.contributions].reverse();

  return (
    <section className="section">
      <div className="wrap">
        <p className="sample-note">
          <b>Sample</b>
          <span>This soul is made-up data, scored by the real formula as of {dateFormat.format(SAMPLE_NOW)}.</span>
        </p>
        <div className="profile">
          <div className="profile-seal reveal">
            <SoulSeal byCategory={s.byCategory} total={s.soulPoints} label="Soul Points" />
            <div>
              <h1 style={{ fontSize: 28, marginBottom: 4 }}>{soul.handle}</h1>
              <p className="muted">{soul.note}</p>
            </div>
            <dl className="stats">
              <div>
                <dt>Soul Points</dt>
                <dd>{s.soulPoints.toFixed(1)}</dd>
              </div>
              <div>
                <dt>Voting weight</dt>
                <dd>{s.votingWeight.toFixed(2)}</dd>
              </div>
            </dl>
            <CategoryBars byCategory={s.byCategory} />
            {s.breadth > 1 && (
              <p className="muted">
                Active in {s.breadth} categories, so points are multiplied by {s.breadthMultiplier.toFixed(1)}.
              </p>
            )}
          </div>

          <div className="reveal reveal-2">
            <h2>Attestations</h2>
            <p className="muted">Each line shows base × trust × decay × repeat factor.</p>
            <ol className="timeline">
              {recent.map((c) => (
                <li key={c.attestation.id}>
                  <span className="what">{ACTIVITY_LABELS[c.attestation.kind] ?? c.attestation.kind}</span>
                  <span className="meta">
                    {CATEGORY_NAMES[c.attestation.category]} · {ISSUERS[c.attestation.issuer.id]?.name ?? "Verified soul"} ·{" "}
                    {dateFormat.format(new Date(c.attestation.issuedAt))}
                  </span>
                  <span className="pts">
                    <b>+{c.points.toFixed(2)}</b>
                    <small>
                      {c.attestation.base}×{c.attestation.issuer.trust}×{c.decay.toFixed(2)}
                      {c.repetition < 1 ? `×${c.repetition}` : ""}
                    </small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

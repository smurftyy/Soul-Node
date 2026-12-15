import Link from "next/link";
import { SoulSeal } from "@/components/SoulSeal";
import { SAMPLE_SOULS, sampleScore } from "@/fixtures/souls";

export default function Home() {
  const kemi = sampleScore(SAMPLE_SOULS[0]!);
  const whale = sampleScore(SAMPLE_SOULS[3]!);
  return (
    <>
      <section className="section">
        <div className="wrap hero">
          <div className="reveal">
            <p className="eyebrow">Reputation for Cardano</p>
            <h1>Earn a say by taking part, not by holding stake.</h1>
            <p className="lead">
              Every vote cast, pull request merged and workshop run becomes a signed attestation. Attestations add up to
              Soul Points, and Soul Points carry weight in community polls.
            </p>
            <div className="actions">
              <Link href="/join" className="btn">
                Create your soul
              </Link>
              <Link href={`/soul/${SAMPLE_SOULS[0]!.handle}`} className="ghost">
                See a sample soul
              </Link>
            </div>
          </div>
          <div className="hero-seal reveal reveal-2">
            <SoulSeal byCategory={kemi.byCategory} total={kemi.soulPoints} label="Soul Points" />
            <span className="muted">Sample: a builder who also runs workshops</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="rules">
            <div>
              <h3>Points fade unless you keep showing up</h3>
              <p>Each category has a half-life, from 12 months for governance to 24 for building.</p>
            </div>
            <div>
              <h3>Breadth beats repetition</h3>
              <p>Repeats from one issuer within 90 days count half. Activity in several categories earns a bonus.</p>
            </div>
            <div>
              <h3>One person, one soul</h3>
              <p>Three verified souls vouch for you, and lose points if they vouch for a fake.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>How a vote is weighted</h2>
          <p className="lead">Voting weight grows with the square root of Soul Points, so no one can buy their way to the top.</p>
          <div className="formula" aria-label="Formulas">
            points = base × issuer trust × decay × repeat factor
            <br />
            Soul Points = sum of points × breadth bonus
            <br />
            voting weight = √ Soul Points <span>(verified souls only)</span>
          </div>
          <p className="muted">
            A wallet that only delegates scores {whale.soulPoints.toFixed(1)} Soul Points, whatever its stake. The sample
            builder above scores {kemi.soulPoints.toFixed(1)}.
          </p>
        </div>
      </section>
    </>
  );
}

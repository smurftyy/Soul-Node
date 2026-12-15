import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create your soul" };

export default function Join() {
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 720 }}>
        <header className="page-head">
          <h1>Create your soul</h1>
          <p className="lead">A soul is a token tied to your wallet that cannot be sold or sent to anyone else.</p>
        </header>
        <ol className="steps">
          <li>
            <div>
              <h3>Connect a Cardano wallet</h3>
              <p>Use the button at the top of the page. SoulNode only reads your address until you sign something.</p>
            </div>
          </li>
          <li>
            <div>
              <h3>Get three vouches</h3>
              <p>
                Ask three verified souls to vouch that you are one real person. They put some of their own points at risk
                when they do.
              </p>
            </div>
          </li>
          <li>
            <div>
              <h3>Mint your soul</h3>
              <p>
                You sign one transaction and pay its network fee, plus the small ADA deposit that every Cardano token
                needs. The deposit comes back if you ever burn your soul.
              </p>
            </div>
          </li>
        </ol>
        <p className="muted" style={{ marginTop: 24 }}>
          Minting opens on the preprod test network first. Nothing here spends real ADA yet.
        </p>
      </div>
    </section>
  );
}

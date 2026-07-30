import { AssistantWorkspace } from "@/components/assistant-workspace";
import {
  ArrowUpRightIcon,
  HomeIcon,
  LockIcon,
} from "@/components/icons";

export default function Home() {
  return (
    <div className="site-shell">
      <header className="app-header">
        <a className="brand" href="#top" aria-label="HOMIE home">
          <span className="brand-mark" aria-hidden="true">
            <HomeIcon />
          </span>
          <span>HOMIE</span>
        </a>

        <div className="header-actions">
          <span className="privacy-chip">
            <LockIcon />
            Local &amp; private
          </span>
          <a className="text-link" href="#about">
            How it works
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              Singapore housing policy, made clearer
            </div>
            <h1 id="hero-title">
              Understand which housing rules{" "}
              <span className="accent-underline">may apply.</span>
            </h1>
            <p className="hero-lede">
              Describe your situation. HOMIE checks a local policy vault,
              identifies relevant restrictions, and explains the answer with
              official sources you can verify.
            </p>
            <div className="hero-points" aria-label="Product qualities">
              <span>Evidence first</span>
              <span>Plain language</span>
              <span>No cloud AI</span>
            </div>
          </div>

          <aside className="hero-note" aria-label="Important scope">
            <div className="note-number">01</div>
            <div>
              <p className="note-label">A useful starting point</p>
              <p>
                HOMIE surfaces rules and missing details. HDB&apos;s formal
                assessment and the cited official sources remain authoritative.
              </p>
              <a
                href="https://www.hdb.gov.sg/buying-a-flat/flat-grant-and-loan-eligibility/application-for-an-hdb-flat-eligibility-hfe-letter"
                target="_blank"
                rel="noreferrer"
              >
                Learn about the HFE letter
                <ArrowUpRightIcon />
              </a>
            </div>
          </aside>
        </section>

        <section className="scope-notice" aria-label="Scope notice">
          <span className="scope-icon" aria-hidden="true">
            i
          </span>
          <p>
            <strong>Preliminary educational guidance.</strong> Not an HDB
            eligibility decision, legal, financial, tax, conveyancing, or estate
            advice. Avoid entering NRICs, addresses, or account details.
          </p>
        </section>

        <AssistantWorkspace />

        <section id="about" className="about-section" aria-labelledby="about-title">
          <div>
            <p className="section-kicker">Why HOMIE</p>
            <h2 id="about-title">An answer you can inspect, not just accept.</h2>
          </div>
          <div className="about-grid">
            <article>
              <span>01</span>
              <h3>Local by design</h3>
              <p>
                Your scenario stays on this machine. Retrieval and model
                inference run inside the local Docker stack.
              </p>
            </article>
            <article>
              <span>02</span>
              <h3>Dated policy evidence</h3>
              <p>
                Each policy note records its official source, effective context,
                and last verification date.
              </p>
            </article>
            <article>
              <span>03</span>
              <h3>Reviewed claims</h3>
              <p>
                A final reviewer checks that material claims point back to
                evidence retrieved for this question.
              </p>
            </article>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <div className="footer-brand">
          <span className="brand-mark small" aria-hidden="true">
            <HomeIcon />
          </span>
          <span>
            <strong>HOMIE</strong>
            <small>Home Ownership Decision Assistant</small>
          </span>
        </div>
        <p>
          Each result shows its policy-note verification date. Always check the
          linked official source before acting.
        </p>
      </footer>
    </div>
  );
}

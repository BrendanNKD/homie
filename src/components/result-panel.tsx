import type {
  AssessmentOutcome,
  AssessmentResponse,
  ReviewStatus,
  TraceEntry,
} from "@/lib/contracts/assessment";

import {
  AlertIcon,
  ArrowUpRightIcon,
  BookIcon,
  MessageIcon,
  RefreshIcon,
  ReviewIcon,
  RulesIcon,
  SearchIcon,
} from "./icons";

const outcomeCopy: Record<
  AssessmentOutcome,
  { label: string; tone: string; marker: string }
> = {
  may_qualify: {
    label: "May qualify",
    tone: "positive",
    marker: "i",
  },
  restrictions_apply: {
    label: "Restrictions may apply",
    tone: "warning",
    marker: "!",
  },
  cannot_determine: {
    label: "Cannot determine",
    tone: "neutral",
    marker: "?",
  },
  needs_review: {
    label: "Needs review",
    tone: "danger",
    marker: "!",
  },
};

const reviewCopy: Record<
  ReviewStatus,
  { title: string; detail: string; tone: string }
> = {
  supported: {
    title: "Supported",
    detail: "All material claims have retrieved vault evidence.",
    tone: "positive",
  },
  partially_supported: {
    title: "Partially supported",
    detail: "Some parts of this answer still need confirmation.",
    tone: "warning",
  },
  needs_review: {
    title: "Needs review",
    detail: "Evidence is missing, conflicting, or needs case-specific review.",
    tone: "danger",
  },
  unavailable: {
    title: "Review unavailable",
    detail: "The local model reviewer was unavailable for this result.",
    tone: "neutral",
  },
};

const tracePresentation: Record<
  TraceEntry["stage"],
  { title: string; icon: typeof SearchIcon }
> = {
  retrieval: { title: "Search policy vault", icon: SearchIcon },
  domain: { title: "Identify applicable rules", icon: RulesIcon },
  explanation: { title: "Draft plain-language answer", icon: MessageIcon },
  reviewer: { title: "Review claims and evidence", icon: ReviewIcon },
};

function CitationLinks({
  citationIds,
  citations,
}: {
  citationIds: AssessmentResponse["restrictions"][number]["citationIds"];
  citations: AssessmentResponse["citations"];
}) {
  return (
    <span className="citation-links" aria-label="Supporting citations">
      {citationIds.map((citationId) => {
        const evidenceIndex =
          citations.findIndex((citation) => citation.id === citationId) + 1;
        return (
          <a key={citationId} href={`#citation-${citationId}`}>
            {evidenceIndex}
          </a>
        );
      })}
    </span>
  );
}

export function LoadingPanel({ activeStep }: { activeStep: number }) {
  const stages = Object.entries(tracePresentation) as Array<
    [TraceEntry["stage"], (typeof tracePresentation)[TraceEntry["stage"]]]
  >;

  return (
    <section className="loading-panel" aria-live="polite" aria-busy="true">
      <div className="loading-heading">
        <div className="orb-loader" aria-hidden="true">
          <span />
        </div>
        <div>
          <p className="section-kicker">Working locally</p>
          <h2>Checking your situation against the policy vault</h2>
          <p>
            Local inference can take a little longer on CPU. Keep this page open.
          </p>
        </div>
      </div>
      <ol className="loading-steps">
        {stages.map(([stage, presentation], index) => {
          const Icon = presentation.icon;
          const state =
            index < activeStep
              ? "complete"
              : index === activeStep
                ? "active"
                : "pending";
          return (
            <li
              key={stage}
              className={state}
              aria-current={state === "active" ? "step" : undefined}
            >
              <span className="trace-icon">
                <Icon />
              </span>
              <span>
                <strong>{presentation.title}</strong>
                <small>
                  {state === "complete"
                    ? "Complete"
                    : state === "active"
                      ? "In progress"
                      : "Waiting"}
                </small>
              </span>
              <span className="step-state" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function ResultPanel({
  result,
  onRetry,
}: {
  result: AssessmentResponse;
  onRetry: () => void;
}) {
  const outcome = outcomeCopy[result.outcome];
  const review = reviewCopy[result.review];
  const evidenceOnly = result.runtime.mode === "evidence_only";

  return (
    <section className="results-section" aria-labelledby="result-title">
      {evidenceOnly ? (
        <div className="degraded-banner" role="status">
          <AlertIcon />
          <div>
            <strong>Evidence-only mode</strong>
            <span>
              HOMIE could not verify a fully supported conclusion, so it is
              showing retrieved policy sources only.
            </span>
          </div>
          <button type="button" onClick={onRetry}>
            <RefreshIcon />
            Retry
          </button>
        </div>
      ) : null}

      <div className="results-grid">
        <div className="results-main">
          <article className={`outcome-card tone-${outcome.tone}`}>
            <div className="outcome-topline">
              <p className="section-kicker">Preliminary outcome</p>
              <span className={`outcome-status ${outcome.tone}`}>
                <span aria-hidden="true">{outcome.marker}</span>
                {outcome.label}
              </span>
            </div>
            <h2 id="result-title">{result.headline}</h2>
            <p className="outcome-summary">{result.summary}</p>
            {result.answerCitationIds.length > 0 ? (
              <div className="answer-citations">
                <span>Answer evidence</span>
                <CitationLinks
                  citationIds={result.answerCitationIds}
                  citations={result.citations}
                />
              </div>
            ) : null}
            <div className="outcome-meta">
              <span>
                Policy notes verified through{" "}
                <strong>{formatDate(result.runtime.vaultLastVerified)}</strong>
              </span>
              <span>
                <BookIcon />
                {result.citations.length} official{" "}
                {result.citations.length === 1 ? "source" : "sources"}
              </span>
            </div>
          </article>

          {result.missingFacts.length > 0 ? (
            <section className="result-block missing-block">
              <div className="result-block-heading">
                <span className="block-icon">?</span>
                <div>
                  <p className="section-kicker">What is still needed</p>
                  <h3>Missing information</h3>
                </div>
              </div>
              <p>
                These details can materially change which rule or exception
                applies. They have not been assumed in your favour.
              </p>
              <ul className="missing-list">
                {result.missingFacts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="result-block restrictions-block">
            <div className="result-block-heading">
              <span className="block-icon">
                <RulesIcon />
              </span>
              <div>
                <p className="section-kicker">Why this result</p>
                <h3>Rules that may affect you</h3>
              </div>
            </div>

            {result.restrictions.length > 0 ? (
              <div className="restriction-list">
                {result.restrictions.map((restriction, index) => (
                  <article className="restriction-card" key={restriction.id}>
                    <span className="restriction-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="restriction-title">
                        <h4>{restriction.title}</h4>
                        <CitationLinks
                          citationIds={restriction.citationIds}
                          citations={result.citations}
                        />
                      </div>
                      <p>{restriction.explanation}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-result-copy">
                No personalised restriction could be supported from the details
                and evidence available.
              </p>
            )}
          </section>

          <section className="result-block evidence-block">
            <div className="result-block-heading">
              <span className="block-icon">
                <BookIcon />
              </span>
              <div>
                <p className="section-kicker">Verify the answer</p>
                <h3>Official evidence</h3>
              </div>
            </div>
            <p>
              Excerpts come from the local, dated policy notes. Follow each link
              to read the latest official source.
            </p>

            <div className="evidence-list">
              {result.citations.map((citation, index) => (
                <article
                  id={`citation-${citation.id}`}
                  className="evidence-card"
                  key={citation.id}
                >
                  <div className="evidence-index">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="evidence-content">
                    <div className="evidence-labels">
                      <span>{citation.sourceAgency}</span>
                      <span>Official source</span>
                    </div>
                    <h4>{citation.noteTitle}</h4>
                    <p className="evidence-section">{citation.section}</p>
                    <blockquote>{citation.excerpt}</blockquote>
                    <div className="evidence-meta">
                      <span>
                        Effective context: {formatDate(citation.effectiveAsOf)}
                      </span>
                      <span>
                        Last checked: {formatDate(citation.lastVerified)}
                      </span>
                    </div>
                    <a
                      href={citation.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read {citation.sourceTitle}
                      <ArrowUpRightIcon />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="result-disclaimer">
            <AlertIcon />
            <p>{result.disclaimer}</p>
          </div>
        </div>

        <aside className="result-rail" aria-label="Review and pipeline details">
          <section className={`review-card tone-${review.tone}`}>
            <div className="rail-heading">
              <span className="rail-icon">
                <ReviewIcon />
              </span>
              <span>
                <small>Reviewer status</small>
                <strong>{review.title}</strong>
              </span>
            </div>
            <p>{review.detail}</p>
          </section>

          <section className="trace-card">
            <div className="rail-heading">
              <span className="rail-icon dark">
                <span className="local-dot" />
              </span>
              <span>
                <small>Local RAG trace</small>
                <strong>How this answer was made</strong>
              </span>
            </div>
            <ol className="trace-list">
              {result.trace.map((entry, index) => {
                const presentation = tracePresentation[entry.stage];
                const Icon = presentation.icon;
                return (
                  <li key={entry.stage}>
                    <span className={`trace-icon ${entry.status}`}>
                      <Icon />
                    </span>
                    <div>
                      <div className="trace-title">
                        <strong>{presentation.title}</strong>
                        <small>{entry.durationMs}ms</small>
                      </div>
                      <p>{entry.summary}</p>
                    </div>
                    {index < result.trace.length - 1 ? (
                      <span className="trace-line" aria-hidden="true" />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="runtime-card">
            <p className="section-kicker">Runtime</p>
            <dl>
              <div>
                <dt>Mode</dt>
                <dd>
                  {result.runtime.mode === "local_model"
                    ? "Local model"
                    : "Evidence only"}
                </dd>
              </div>
              <div>
                <dt>Retrieval</dt>
                <dd>
                  {result.runtime.retrievalMode === "hybrid"
                    ? "Keyword + semantic"
                    : "Keyword"}
                </dd>
              </div>
              <div>
                <dt>Chat model</dt>
                <dd>{result.runtime.chatModel}</dd>
              </div>
              <div>
                <dt>Embedding</dt>
                <dd>{result.runtime.embeddingModel}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00+08:00`));
}

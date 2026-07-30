import type { FormEvent } from "react";

import type { Situation } from "@/lib/contracts/assessment";

import { ArrowRightIcon, ChevronIcon, LockIcon } from "./icons";

const examples = [
  "Can I apply for a BTO?",
  "Can I own an HDB flat and private property?",
  "What happens if I inherit an HDB flat?",
  "Which rules could affect my application?",
] as const;

type SituationFormProps = {
  question: string;
  situation: Situation;
  error: string | null;
  isLoading: boolean;
  onQuestionChange: (question: string) => void;
  onSituationChange: (patch: Partial<Situation>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

function nullableNumber(value: string) {
  return value === "" ? null : Number(value);
}

export function SituationForm({
  question,
  situation,
  error,
  isLoading,
  onQuestionChange,
  onSituationChange,
  onSubmit,
}: SituationFormProps) {
  return (
    <form className="question-card" onSubmit={onSubmit}>
      <div className="question-card-heading">
        <div>
          <p className="section-kicker">Your situation</p>
          <h2>What would you like to understand?</h2>
        </div>
        <span className="private-label">
          <LockIcon />
          Stays on this device
        </span>
      </div>

      <div className="question-field">
        <label htmlFor="housing-question">
          Tell us about your housing situation
        </label>
        <textarea
          id="housing-question"
          name="question"
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          placeholder="For example: I’m 31, a Singapore Citizen applying with my spouse, and we currently own no property. Can we apply for a BTO?"
          required
          minLength={10}
          maxLength={800}
          rows={5}
          aria-describedby={`question-help${error ? " question-error" : ""}`}
          aria-invalid={Boolean(error)}
          disabled={isLoading}
        />
        <div className="field-meta">
          <span id="question-help">
            Include the details you know. “Not sure” is a valid answer.
          </span>
          <span>{question.length}/800</span>
        </div>
        {error ? (
          <p id="question-error" className="field-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="example-block">
        <span>Try an example</span>
        <div className="example-list">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => onQuestionChange(example)}
              disabled={isLoading}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <details className="detail-disclosure">
        <summary>
          <span>
            <span className="summary-plus" aria-hidden="true">
              +
            </span>
            Add situation details
            <small>Improves which rules can be matched</small>
          </span>
          <ChevronIcon />
        </summary>

        <div className="details-content">
          <p className="details-intro">
            Choose “Not sure” wherever a fact is unclear. HOMIE will show why
            missing facts matter.
          </p>
          <div className="form-grid">
            <label className="input-group">
              <span>Housing option</span>
              <select
                value={situation.housingOption}
                onChange={(event) =>
                  onSituationChange({
                    housingOption: event.target
                      .value as Situation["housingOption"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="bto">New HDB flat / BTO</option>
                <option value="resale_hdb">Resale HDB flat</option>
                <option value="private_property">Private property</option>
                <option value="inherit_hdb">Inherit or retain an HDB</option>
              </select>
            </label>

            <label className="input-group">
              <span>Application group</span>
              <select
                value={situation.householdType}
                onChange={(event) =>
                  onSituationChange({
                    householdType: event.target
                      .value as Situation["householdType"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="single">Applying as a single</option>
                <option value="couple">Applying as a couple</option>
                <option value="family">Applying with family</option>
                <option value="multi_generation">Multi-generation family</option>
              </select>
            </label>

            <label className="input-group">
              <span>Applicant citizenship</span>
              <select
                value={situation.applicantCitizenship}
                onChange={(event) =>
                  onSituationChange({
                    applicantCitizenship: event.target
                      .value as Situation["applicantCitizenship"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="sc">Singapore Citizen</option>
                <option value="spr">Singapore Permanent Resident</option>
                <option value="other">Other citizenship</option>
              </select>
            </label>

            <label className="input-group">
              <span>Co-applicant citizenship</span>
              <select
                value={situation.coApplicantCitizenship}
                onChange={(event) =>
                  onSituationChange({
                    coApplicantCitizenship: event.target
                      .value as Situation["coApplicantCitizenship"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure / not applicable</option>
                <option value="sc">Singapore Citizen</option>
                <option value="spr">Singapore Permanent Resident</option>
                <option value="other">Other citizenship</option>
              </select>
            </label>

            <label className="input-group">
              <span>Primary applicant age</span>
              <div className="input-with-suffix">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={130}
                  value={situation.age ?? ""}
                  onChange={(event) =>
                    onSituationChange({
                      age: nullableNumber(event.target.value),
                    })
                  }
                  placeholder="Not sure"
                  disabled={isLoading}
                />
                <span>years</span>
              </div>
            </label>

            <label className="input-group">
              <span>Monthly household income</span>
              <div className="input-with-prefix">
                <span>S$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={10_000_000}
                  value={situation.monthlyHouseholdIncome ?? ""}
                  onChange={(event) =>
                    onSituationChange({
                      monthlyHouseholdIncome: nullableNumber(event.target.value),
                    })
                  }
                  placeholder="Not sure"
                  disabled={isLoading}
                />
              </div>
            </label>

            <label className="input-group">
              <span>Currently own an HDB flat?</span>
              <select
                value={situation.ownsHdb}
                onChange={(event) =>
                  onSituationChange({
                    ownsHdb: event.target.value as Situation["ownsHdb"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </label>

            <label className="input-group">
              <span>HDB minimum occupation period</span>
              <select
                value={situation.hdbMopStatus}
                onChange={(event) =>
                  onSituationChange({
                    hdbMopStatus: event.target
                      .value as Situation["hdbMopStatus"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="met">Met</option>
                <option value="not_met">Not met</option>
                <option value="not_applicable">Not applicable</option>
              </select>
            </label>

            <label className="input-group">
              <span>Private residential-property history</span>
              <select
                value={situation.privatePropertyStatus}
                onChange={(event) => {
                  const privatePropertyStatus = event.target
                    .value as Situation["privatePropertyStatus"];
                  onSituationChange({
                    privatePropertyStatus,
                    disposedPrivatePropertyMonthsAgo:
                      privatePropertyStatus === "disposed"
                        ? situation.disposedPrivatePropertyMonthsAgo
                        : null,
                  });
                }}
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="never_owned">Never owned one</option>
                <option value="currently_owns">
                  Currently own — local or overseas
                </option>
                <option value="disposed">Owned one and disposed of it</option>
              </select>
            </label>

            {situation.privatePropertyStatus === "disposed" ? (
              <label className="input-group">
                <span>Months since private property disposal</span>
                <div className="input-with-suffix">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={1_200}
                    value={situation.disposedPrivatePropertyMonthsAgo ?? ""}
                    onChange={(event) =>
                      onSituationChange({
                        disposedPrivatePropertyMonthsAgo: nullableNumber(
                          event.target.value,
                        ),
                      })
                    }
                    placeholder="Not sure"
                    disabled={isLoading}
                  />
                  <span>months</span>
                </div>
              </label>
            ) : null}

            <label className="input-group">
              <span>Does this involve an inherited HDB?</span>
              <select
                value={situation.inheritedHdb}
                onChange={(event) =>
                  onSituationChange({
                    inheritedHdb: event.target.value as Situation["inheritedHdb"],
                  })
                }
                disabled={isLoading}
              >
                <option value="not_sure">Not sure</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </label>
          </div>
        </div>
      </details>

      <div className="submit-row">
        <p>
          No account, no saved history.
          <br />
          Results depend on the details provided.
        </p>
        <button className="primary-button" type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="button-spinner" aria-hidden="true" />
              Checking policies…
            </>
          ) : (
            <>
              Check my situation
              <ArrowRightIcon />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";

import type {
  AssessmentRequest,
  AssessmentResponse,
  Situation,
} from "@/lib/contracts/assessment";

import { MessageIcon, ReviewIcon, RulesIcon, SearchIcon } from "./icons";
import { LoadingPanel, ResultPanel } from "./result-panel";
import { SituationForm } from "./situation-form";

const EMPTY_SITUATION: Situation = {
  housingOption: "not_sure",
  householdType: "not_sure",
  applicantCitizenship: "not_sure",
  coApplicantCitizenship: "not_sure",
  age: null,
  monthlyHouseholdIncome: null,
  ownsHdb: "not_sure",
  hdbMopStatus: "not_sure",
  privatePropertyStatus: "not_sure",
  disposedPrivatePropertyMonthsAgo: null,
  inheritedHdb: "not_sure",
};

type WorkspaceState = "idle" | "loading" | "complete" | "error";

export function AssistantWorkspace() {
  const [question, setQuestion] = useState("");
  const [situation, setSituation] = useState<Situation>(EMPTY_SITUATION);
  const [workspaceState, setWorkspaceState] =
    useState<WorkspaceState>("idle");
  const [result, setResult] = useState<AssessmentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (workspaceState !== "loading") {
      return;
    }

    const interval = window.setInterval(() => {
      setLoadingStep((current) => Math.min(current + 1, 3));
    }, 1_700);

    return () => window.clearInterval(interval);
  }, [workspaceState]);

  async function submitAssessment(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const normalizedQuestion = question.trim();

    if (normalizedQuestion.length < 10) {
      setError(
        "Please add a little more detail so HOMIE can find the right policy rules.",
      );
      document.getElementById("housing-question")?.focus();
      return;
    }

    setError(null);
    setLoadingStep(0);
    setWorkspaceState("loading");
    setResult(null);

    const payload: AssessmentRequest = {
      question: normalizedQuestion,
      situation,
    };

    const controller = new AbortController();
    // First-run CPU inference can include corpus embedding plus three reviewed
    // generation calls. Keep the browser budget above the bounded server path.
    const timeout = window.setTimeout(() => controller.abort(), 240_000);

    try {
      const response = await fetch("/api/assess", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: controller.signal,
      });

      const body = (await response.json()) as
        | AssessmentResponse
        | { error?: { message?: string } };

      if (!response.ok) {
        throw new Error(
          "error" in body && body.error?.message
            ? body.error.message
            : "We couldn’t complete this check. Please review your details and try again.",
        );
      }

      setResult(body as AssessmentResponse);
      setWorkspaceState("complete");
      window.setTimeout(() => {
        document
          .getElementById("result-title")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (caught) {
      const message =
        caught instanceof DOMException && caught.name === "AbortError"
          ? "The local model took too long to respond. Your details are still here — please retry."
          : caught instanceof Error
            ? caught.message
            : "We couldn’t complete this check. Please try again.";
      setError(message);
      setWorkspaceState("error");
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function updateQuestion(value: string) {
    setQuestion(value);
    if (error) {
      setError(null);
    }
  }

  return (
    <section className="workspace" aria-label="Housing decision workspace">
      <SituationForm
        question={question}
        situation={situation}
        error={error}
        isLoading={workspaceState === "loading"}
        onQuestionChange={updateQuestion}
        onSituationChange={(patch) =>
          setSituation((current) => ({ ...current, ...patch }))
        }
        onSubmit={submitAssessment}
      />

      {workspaceState === "loading" ? (
        <LoadingPanel activeStep={loadingStep} />
      ) : result && workspaceState === "complete" ? (
        <ResultPanel
          result={result}
          onRetry={() => void submitAssessment()}
        />
      ) : (
        <HowItWorks />
      )}
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: SearchIcon,
      number: "01",
      title: "Search policy vault",
      text: "Find relevant, dated notes from official Singapore sources.",
    },
    {
      icon: RulesIcon,
      number: "02",
      title: "Identify restrictions",
      text: "Match your known facts to conditions, exceptions, and missing details.",
    },
    {
      icon: MessageIcon,
      number: "03",
      title: "Explain simply",
      text: "Turn the applicable rules into measured, plain-language guidance.",
    },
    {
      icon: ReviewIcon,
      number: "04",
      title: "Review the evidence",
      text: "Check that every material claim is supported by retrieved sources.",
    },
  ];

  return (
    <section className="how-panel" aria-labelledby="how-title">
      <div className="how-heading">
        <p className="section-kicker">Behind each answer</p>
        <h2 id="how-title">Four focused agents. One inspectable result.</h2>
        <p>
          HOMIE keeps retrieval, policy reasoning, explanation, and review
          separate so unsupported claims are easier to catch.
        </p>
      </div>
      <ol className="how-grid">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <li key={step.number}>
              <div className="how-icon">
                <Icon />
              </div>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

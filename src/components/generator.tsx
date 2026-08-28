"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { clientErrorMessage } from "@/lib/errors";
import { validateCause } from "@/lib/input";
import { landingCopyForRound, rotatingPlaceholder } from "@/lib/landing-copy";
import { buildLoadingSequence } from "@/lib/loading-copy";
import type {
  ApiErrorResponse,
  GenerateRequest,
  PublicGeneration,
} from "@/lib/schemas";

type View = "landing" | "loading" | "result" | "error";
type ClientError = ApiErrorResponse["error"];

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (!value || typeof value !== "object" || !("error" in value)) return false;
  const error = (value as { error?: unknown }).error;
  return Boolean(
    error &&
      typeof error === "object" &&
      "message" in error &&
      typeof (error as { message?: unknown }).message === "string",
  );
}

export function Generator() {
  const [view, setView] = useState<View>("landing");
  const [causeInput, setCauseInput] = useState("");
  const [cause, setCause] = useState("");
  const [inputError, setInputError] = useState("");
  const [result, setResult] = useState<PublicGeneration | null>(null);
  const [error, setError] = useState<ClientError | null>(null);
  const [sessionAcronyms, setSessionAcronyms] = useState<string[]>([]);
  const [lastRequest, setLastRequest] = useState<GenerateRequest | null>(null);
  const [loadingSequence, setLoadingSequence] = useState<string[]>([]);
  const [loadingLineIndex, setLoadingLineIndex] = useState(0);
  const [suggestionRound, setSuggestionRound] = useState(0);
  const [placeholderRound, setPlaceholderRound] = useState(0);
  const requestController = useRef<AbortController | null>(null);
  const inFlight = useRef(false);
  const requestSerial = useRef(0);
  const reducedMotion = useReducedMotion();
  const landingCopy = landingCopyForRound(suggestionRound);
  const placeholder = rotatingPlaceholder(placeholderRound + suggestionRound);

  useEffect(() => {
    if (view !== "loading" || reducedMotion || loadingSequence.length <= 1) return;
    const interval = window.setInterval(() => {
      setLoadingLineIndex((index) => {
        if (index >= loadingSequence.length - 1) {
          window.clearInterval(interval);
          return index;
        }
        return index + 1;
      });
    }, 1_100);
    return () => window.clearInterval(interval);
  }, [loadingSequence, reducedMotion, view]);

  useEffect(() => () => requestController.current?.abort(), []);

  useEffect(() => {
    if (view !== "landing" || causeInput || reducedMotion) return;
    const interval = window.setInterval(
      () => setPlaceholderRound((round) => round + 1),
      4_200,
    );
    return () => window.clearInterval(interval);
  }, [causeInput, reducedMotion, view]);

  async function performGeneration(request: GenerateRequest) {
    if (inFlight.current) return;
    inFlight.current = true;

    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const serial = ++requestSerial.current;
    let timedOut = false;
    const clientTimeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 50_000);

    setCause(request.cause);
    setLastRequest(request);
    setError(null);
    setLoadingSequence(
      buildLoadingSequence({
        absurdityLevel: request.absurdityLevel,
      }),
    );
    setLoadingLineIndex(0);
    setView("loading");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
      const payload: unknown = await response.json().catch(() => null);
      if (serial !== requestSerial.current) return;

      if (!response.ok) {
        const nextError: ClientError = isApiErrorResponse(payload)
          ? payload.error
          : {
              code: "UNAVAILABLE",
              message:
                "We were unable to establish measurable outcomes. This has never stopped us before.",
              retryable: true,
            };
        setError(nextError);
        setView("error");
        return;
      }

      const data = (payload as { data?: PublicGeneration } | null)?.data;
      if (!data?.identity?.acronym) {
        setError({
          code: "MALFORMED_RESPONSE",
          message: "The acronym did not survive stakeholder review.",
          retryable: true,
        });
        setView("error");
        return;
      }

      setResult(data);
      setCause(data.cause);
      setSessionAcronyms((current) =>
        Array.from(new Set([...current, data.identity.acronym])).slice(-12),
      );
      setView("result");
    } catch (caught) {
      if (serial !== requestSerial.current) return;
      if (caught instanceof DOMException && caught.name === "AbortError" && !timedOut) return;
      setError({
        code: timedOut ? "TIMEOUT" : "UNAVAILABLE",
        message: timedOut
          ? "The steering committee is taking longer than expected."
          : clientErrorMessage(caught),
        retryable: true,
      });
      setView("error");
    } finally {
      window.clearTimeout(clientTimeout);
      if (requestController.current === controller) {
        requestController.current = null;
        inFlight.current = false;
      }
    }
  }

  function submitCause(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCause(causeInput);
    if (!validation.success) {
      setInputError(validation.message);
      return;
    }
    setInputError("");
    setCauseInput(validation.cause);
    void performGeneration({
      cause: validation.cause,
      absurdityLevel: 3,
      previousAcronyms: sessionAcronyms,
    });
  }

  function retry() {
    if (lastRequest) void performGeneration(lastRequest);
  }

  function reset() {
    requestSerial.current += 1;
    requestController.current?.abort();
    requestController.current = null;
    inFlight.current = false;
    setView("landing");
    setCauseInput("");
    setCause("");
    setInputError("");
    setResult(null);
    setError(null);
    setLastRequest(null);
    setLoadingSequence([]);
    setSuggestionRound((round) => round + 1);
  }

  return (
    <div className="site-shell">
      <header className="masthead">
        <a
          className="wordmark"
          href="#top"
          aria-label="The Nonprofit Acronym Generator — home"
          onClick={reset}
        >
          <span className="wordmark-visual" aria-hidden="true">
            <span className="wordmark-word">
              <span>N</span><span className="wordmark-reveal">onprofit</span><span className="wordmark-dot">.</span>
            </span>
            <span className="wordmark-word">
              <span>A</span><span className="wordmark-reveal">cronym</span><span className="wordmark-dot">.</span>
            </span>
            <span className="wordmark-word">
              <span>G</span><span className="wordmark-reveal">enerator</span><span className="wordmark-dot">.</span>
            </span>
          </span>
        </a>
        <a
          className="masthead-mark"
          href="https://www.mutinyforgood.com"
          target="_blank"
          rel="noreferrer"
        >
          A Mutiny initiative ↗
        </a>
      </header>

      <main id="top" className="main-content">
        {view === "landing" && (
          <section className="landing" aria-labelledby="landing-title">
            <div className="hero-copy">
              <h1 id="landing-title">{landingCopy.question}</h1>
            </div>

            <form className="cause-form" onSubmit={submitCause} noValidate>
              <div className="field-heading">
                <label htmlFor="cause">Your cause</label>
                <span>{causeInput.length}/120</span>
              </div>
              <div className={`input-action ${inputError ? "has-error" : ""}`}>
                <input
                  id="cause"
                  name="cause"
                  type="text"
                  value={causeInput}
                  onChange={(event) => {
                    setCauseInput(event.target.value);
                    if (inputError) setInputError("");
                  }}
                  placeholder={placeholder}
                  maxLength={120}
                  aria-invalid={Boolean(inputError)}
                  aria-describedby={inputError ? "cause-error" : undefined}
                  autoComplete="off"
                />
                <button type="submit" className="primary-button">
                  Fund This <span aria-hidden="true">↗</span>
                </button>
              </div>
              {inputError && <p id="cause-error" className="field-error">{inputError}</p>}
            </form>
          </section>
        )}

        {view === "loading" && (
          <section className="loading-panel" aria-labelledby="loading-title">
            <p className="kicker">Strategic synthesis in progress</p>
            <h1 id="loading-title">Building an initiative for {cause}.</h1>
            <div className="loading-rule" aria-hidden="true"><span /></div>
            <div className="loading-log" role="status" aria-live="polite" aria-atomic="true">
              {loadingSequence.length > 0 && (
                <p
                  className="loading-line"
                  key={loadingSequence[reducedMotion ? 0 : loadingLineIndex]}
                >
                  <span aria-hidden="true">
                    {String((reducedMotion ? 0 : loadingLineIndex) + 1).padStart(2, "0")}
                  </span>
                  <span>{loadingSequence[reducedMotion ? 0 : loadingLineIndex]}</span>
                </p>
              )}
            </div>
            <button className="text-button" type="button" onClick={reset}>
              Withdraw the proposal
            </button>
          </section>
        )}

        {view === "result" && result && (
          <section className="result-wrap" aria-labelledby="result-acronym" aria-live="polite">
            <article className="result-card">
              <p className="confirmation">Congratulations. You founded a nonprofit.</p>
              <h1 id="result-acronym">{result.identity.acronym}</h1>
              <p className="expanded-name">{result.identity.expandedName}</p>
              <div className="mission-block">
                <p className="section-label">Our mission</p>
                <p className="mission">{result.identity.missionStatement}</p>
              </div>
              <div className="flourish-block">
                <p className="section-label">{result.identity.flourish.label}</p>
                <p>{result.identity.flourish.value}</p>
              </div>
            </article>
            <div className="result-actions">
              <button type="button" className="primary-button" onClick={reset}>
                Launch Another Nonprofit <span aria-hidden="true">↗</span>
              </button>
            </div>
          </section>
        )}

        {view === "error" && error && (
          <section className="error-panel" role="alert" aria-labelledby="error-title">
            <p className="kicker">Findings inconclusive</p>
            <h1 id="error-title">{error.message}</h1>
            <p>
              The cause remains urgent. The framework remains revisitable. The pre-read remains unread.
            </p>
            <div className="result-actions">
              {error.retryable && (
                <button type="button" className="primary-button" onClick={retry}>
                  Revisit the strategic framework <span aria-hidden="true">↗</span>
                </button>
              )}
              <button type="button" className="secondary-button" onClick={reset}>
                Launch Another Nonprofit
              </button>
            </div>
          </section>
        )}
      </main>

    </div>
  );
}

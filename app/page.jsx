"use client";

import { useState, useCallback, useEffect } from "react";
import PromptInput from "./components/PromptInput";
import OutputCard from "./components/OutputCard";
import TemplateSelector from "./components/TemplateSelector";

// ─── Constants ──────────────────────────────────────────────────────────────

const LABELS = ["Prompt A", "Prompt B", "Prompt C", "Prompt D", "Prompt E"];

function makeVariation(index, prompt = "") {
  return { id: crypto.randomUUID(), label: LABELS[index] ?? `Prompt ${index + 1}`, prompt };
}

// ─── Skeleton loader ─────────────────────────────────────────────────────────

function OutputSkeleton() {
  return (
    <div className="rounded-xl border border-lab-border bg-lab-surface overflow-hidden animate-pulse">
      <div className="px-5 pt-4 pb-3 border-b border-lab-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 rounded-full shimmer" />
            <div className="h-4 w-10 rounded shimmer" />
          </div>
          <div className="w-12 h-12 rounded-full shimmer" />
        </div>
        <div className="mt-2 h-3 w-3/4 rounded shimmer" />
      </div>
      <div className="px-5 py-4 space-y-2">
        <div className="h-3 w-full rounded shimmer" />
        <div className="h-3 w-5/6 rounded shimmer" />
        <div className="h-3 w-4/5 rounded shimmer" />
        <div className="h-3 w-3/4 rounded shimmer" />
        <div className="h-3 w-2/3 rounded shimmer" />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PromptLabPage() {
  // State
  const [systemPrompt, setSystemPrompt] = useState("");
  const [variations, setVariations] = useState([makeVariation(0), makeVariation(1)]);
  const [outputs, setOutputs] = useState([]);
  const [bestId, setBestId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [aiEvalEnabled, setAiEvalEnabled] = useState(false);
  const [systemOpen, setSystemOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("promptlab_state");
      if (saved) {
        const { variations: v, systemPrompt: s } = JSON.parse(saved);
        if (v) setVariations(v);
        if (s) setSystemPrompt(s);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "promptlab_state",
        JSON.stringify({ variations, systemPrompt })
      );
    } catch {}
  }, [variations, systemPrompt]);

  // ─── Variation management ─────────────────────────────────────────────────

  const addVariation = useCallback(() => {
    if (variations.length >= 5) return;
    setVariations((prev) => [...prev, makeVariation(prev.length)]);
  }, [variations.length]);

  const removeVariation = useCallback((id) => {
    setVariations((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const updateVariation = useCallback((updated) => {
    setVariations((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  }, []);

  // ─── Template loading ─────────────────────────────────────────────────────

  const loadTemplate = useCallback((template) => {
    setSystemPrompt(template.system);
    if (template.system) setSystemOpen(true);
    const newVariations = template.variations
      .filter((p) => p)
      .slice(0, 5)
      .map((prompt, i) => makeVariation(i, prompt));
    setVariations(newVariations.length >= 2 ? newVariations : [makeVariation(0), makeVariation(1)]);
    setOutputs([]);
    setBestId(null);
  }, []);

  // ─── Generate ─────────────────────────────────────────────────────────────

  const handleGenerate = async () => {
    const filled = variations.filter((v) => v.prompt.trim());
    if (filled.length === 0) {
      setError("Please enter at least one prompt variation.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setOutputs([]);
    setBestId(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variations: filled,
          systemPrompt,
          aiEvalEnabled,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Request failed.");
      }

      setOutputs(data.outputs ?? []);
      setBestId(data.bestId ?? null);
    } catch (err) {
      setError(err.message ?? "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Retry individual ─────────────────────────────────────────────────────

  const handleRetry = async (id) => {
    const variation = variations.find((v) => v.id === id);
    if (!variation) return;

    setOutputs((prev) =>
      prev.map((o) => (o.id === id ? { ...o, isRetrying: true, error: null } : o))
    );

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variations: [variation],
          systemPrompt,
          aiEvalEnabled,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const newOutput = data.outputs?.[0];
      if (newOutput) {
        setOutputs((prev) => prev.map((o) => (o.id === id ? newOutput : o)));
      }
    } catch (err) {
      setOutputs((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, isRetrying: false, error: err.message } : o
        )
      );
    }
  };

  const filledCount = variations.filter((v) => v.prompt.trim()).length;

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen relative z-10">
      {/* ── Header ── */}
      <header className="border-b border-lab-border bg-lab-bg/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lab-accent/20 to-lab-purple/20 border border-lab-accent/20 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .03 2.7-1.407 2.7H4.205c-1.436 0-2.407-1.7-1.407-2.7L4.2 15.3" />
              </svg>
            </div>
            <div>
              <h1 className="font-display font-bold text-base text-lab-text tracking-tight">
                PromptLab <span className="text-lab-accent">AI</span>
              </h1>
              <p className="text-xs text-lab-muted hidden sm:block">
                Prompt Engineering & Evaluation Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* AI Eval toggle */}
            <label className="flex items-center gap-2 cursor-pointer group">
              <span className="text-xs text-lab-muted group-hover:text-lab-text-dim transition-colors hidden sm:block">
                AI Eval
              </span>
              <div
                className={`
                  relative w-10 h-5 rounded-full transition-colors duration-200 cursor-pointer
                  ${aiEvalEnabled ? "bg-lab-purple/60" : "bg-lab-border"}
                `}
                onClick={() => setAiEvalEnabled((p) => !p)}
              >
                <div
                  className={`
                    absolute top-0.5 w-4 h-4 rounded-full transition-transform duration-200
                    ${aiEvalEnabled ? "translate-x-5 bg-lab-purple" : "translate-x-0.5 bg-lab-muted"}
                  `}
                />
              </div>
            </label>

            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-lab-muted hover:text-lab-accent transition-colors hidden sm:block"
            >
              Get API key →
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Templates ── */}
        <section>
          <TemplateSelector onSelect={loadTemplate} />
        </section>

        {/* ── System Prompt ── */}
        <section className="rounded-xl border border-lab-border bg-lab-surface/40">
          <button
            onClick={() => setSystemOpen((p) => !p)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-sm text-lab-text-dim hover:text-lab-text transition-colors"
          >
            <div className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path strokeLinecap="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
              </svg>
              <span className="font-mono text-xs uppercase tracking-wider">System Prompt</span>
              {systemPrompt.trim() && (
                <span className="w-1.5 h-1.5 rounded-full bg-lab-accent" />
              )}
            </div>
            <svg
              width="14"
              height="14"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              className={`transition-transform duration-200 ${systemOpen ? "rotate-180" : ""}`}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {systemOpen && (
            <div className="px-5 pb-4 border-t border-lab-border animate-fade-in">
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Optional: Define how the model should behave. E.g. 'You are a concise technical writer.'"
                rows={3}
                className="
                  w-full mt-3 bg-lab-bg/50 border border-lab-border rounded-lg
                  px-4 py-3 text-sm font-mono text-lab-text placeholder:text-lab-muted/50
                  focus:border-white/15 transition-colors leading-relaxed
                "
              />
            </div>
          )}
        </section>

        {/* ── Prompt Variations ── */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lab-text text-sm uppercase tracking-widest">
              Prompt Variations
            </h2>
            <span className="text-xs text-lab-muted font-mono">
              {variations.length}/5
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {variations.map((variation, index) => (
              <PromptInput
                key={variation.id}
                variation={variation}
                index={index}
                onUpdate={updateVariation}
                onRemove={() => removeVariation(variation.id)}
                canRemove={variations.length > 1}
              />
            ))}
          </div>
        </section>

        {/* ── Controls ── */}
        <section className="flex flex-wrap items-center gap-3">
          {variations.length < 5 && (
            <button
              onClick={addVariation}
              className="
                inline-flex items-center gap-2 px-4 py-2.5 rounded-lg
                text-sm font-medium text-lab-text-dim
                border border-lab-border bg-lab-surface/50
                hover:border-white/15 hover:text-lab-text hover:bg-lab-surface
                transition-all duration-150
              "
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add Variation
            </button>
          )}

          <button
            onClick={handleGenerate}
            disabled={isLoading || filledCount === 0}
            className={`
              inline-flex items-center gap-2 px-6 py-2.5 rounded-lg
              text-sm font-semibold transition-all duration-200
              ${
                isLoading || filledCount === 0
                  ? "opacity-50 cursor-not-allowed bg-lab-surface border border-lab-border text-lab-muted"
                  : "bg-lab-accent/15 border border-lab-accent/30 text-lab-accent hover:bg-lab-accent/25 hover:border-lab-accent/50 glow-accent"
              }
            `}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin" width="14" height="14" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating…
              </>
            ) : (
              <>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate Outputs
                {filledCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded text-xs bg-lab-accent/20 font-mono">
                    {filledCount}
                  </span>
                )}
              </>
            )}
          </button>

          {outputs.length > 0 && !isLoading && (
            <button
              onClick={() => { setOutputs([]); setBestId(null); }}
              className="text-xs text-lab-muted hover:text-lab-red transition-colors"
            >
              Clear results
            </button>
          )}

          {aiEvalEnabled && (
            <span className="text-xs text-lab-purple font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-lab-purple animate-pulse-slow" />
              AI evaluation on
            </span>
          )}
        </section>

        {/* ── Error ── */}
        {error && (
          <div className="rounded-xl border border-lab-red/20 bg-lab-red/5 px-5 py-4 flex items-start gap-3 animate-fade-in">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#f87171" strokeWidth={2} className="mt-0.5 shrink-0">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm text-lab-red font-medium">Error</p>
              <p className="text-sm text-lab-red/70 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* ── Output Grid ── */}
        {(isLoading || outputs.length > 0) && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-lab-text text-sm uppercase tracking-widest">
                Output Comparison
              </h2>
              {bestId && !isLoading && (
                <span className="text-xs text-lab-accent font-mono flex items-center gap-1.5">
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="#6ee7b7">
                    <path d="M8 1l1.93 3.9L14 5.73l-3 2.92.7 4.12L8 10.77l-3.7 1.96L5 8.65 2 5.73l4.07-.83L8 1z" />
                  </svg>
                  Best prompt identified
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {isLoading
                ? variations
                    .filter((v) => v.prompt.trim())
                    .map((v) => <OutputSkeleton key={v.id} />)
                : outputs.map((output, index) => (
                    <OutputCard
                      key={output.id}
                      output={output}
                      index={index}
                      isBest={output.id === bestId}
                      onRetry={handleRetry}
                    />
                  ))}
            </div>
          </section>
        )}

        {/* ── Empty state ── */}
        {!isLoading && outputs.length === 0 && !error && (
          <div className="text-center py-20 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-lab-surface border border-lab-border flex items-center justify-center mx-auto">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .03 2.7-1.407 2.7H4.205c-1.436 0-2.407-1.7-1.407-2.7L4.2 15.3" />
              </svg>
            </div>
            <p className="text-lab-muted text-sm">
              Enter prompt variations above and click{" "}
              <span className="text-lab-accent font-medium">Generate Outputs</span>
            </p>
            <p className="text-lab-muted/60 text-xs">
              Or load a template to get started quickly
            </p>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-lab-border mt-16 py-6 text-center">
        <p className="text-xs text-lab-muted/50 font-mono">
          PromptLab AI — Powered by Free AI Models via OpenRouter API
        </p>
      </footer>
    </div>
  );
}

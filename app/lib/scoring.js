/**
 * scoring.js — Rule-based heuristic scoring for AI responses.
 *
 * Each dimension returns a value 0–10. The composite score
 * is a weighted average of all dimensions.
 */

// ---------------------------------------------------------------------------
// Individual scoring dimensions
// ---------------------------------------------------------------------------

/**
 * Length adequacy: penalizes very short or unreasonably long responses.
 * Sweet spot: 80–600 words.
 */
export function scoreLengthAdequacy(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 10) return 1;
  if (words < 30) return 3;
  if (words < 80) return 6;
  if (words <= 600) return 10;
  if (words <= 900) return 8;
  return 6; // Too verbose
}

/**
 * Structure score: rewards bullet points, numbered lists, headers,
 * code blocks, and paragraph breaks.
 */
export function scoreStructure(text) {
  let score = 5; // baseline

  const hasBullets = /^[\s]*[-*•]\s+/m.test(text);
  const hasNumbered = /^\d+\.\s+/m.test(text);
  const hasHeaders = /^#{1,3}\s+/m.test(text) || /^[A-Z][^.!?]+:\n/m.test(text);
  const hasCodeBlock = /```[\s\S]*?```/.test(text);
  const paragraphCount = text.split(/\n\n+/).filter((p) => p.trim().length > 20).length;

  if (hasBullets || hasNumbered) score += 2;
  if (hasHeaders) score += 1;
  if (hasCodeBlock) score += 1;
  if (paragraphCount >= 2) score += 1;

  return Math.min(10, score);
}

/**
 * Clarity score: heuristics for clear, direct writing.
 * Penalizes filler phrases, excessive hedging, and repetition.
 */
export function scoreClarity(text) {
  let score = 8; // start optimistic

  const fillerPhrases = [
    /certainly[,!]/gi,
    /of course[,!]/gi,
    /absolutely[,!]/gi,
    /great question/gi,
    /as an ai/gi,
    /i cannot/gi,
    /i'm unable to/gi,
  ];

  fillerPhrases.forEach((pattern) => {
    if (pattern.test(text)) score -= 0.5;
  });

  // Penalize repetitive sentence starters
  const sentences = text.split(/[.!?]+/).map((s) => s.trim().toLowerCase());
  const starters = sentences.map((s) => s.split(" ")[0]).filter(Boolean);
  const starterCounts = starters.reduce((acc, s) => {
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const maxRepeat = Math.max(...Object.values(starterCounts));
  if (maxRepeat > 3) score -= 1;

  // Reward concise sentences (avg < 25 words)
  const avgWords =
    sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) /
    Math.max(sentences.length, 1);
  if (avgWords < 20) score += 1;

  return Math.max(1, Math.min(10, score));
}

/**
 * Relevance heuristic: checks if the response seems on-topic
 * by measuring vocabulary overlap between prompt and response.
 */
export function scoreRelevance(prompt, response) {
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "is", "are", "was", "were", "be", "been", "have", "has",
    "that", "this", "it", "its", "you", "i", "we", "they", "he", "she",
    "do", "did", "will", "can", "could", "would", "should", "may", "might",
  ]);

  const tokenize = (text) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w));

  const promptTokens = new Set(tokenize(prompt));
  const responseTokens = tokenize(response);

  if (promptTokens.size === 0) return 7;

  const overlap = responseTokens.filter((t) => promptTokens.has(t)).length;
  const ratio = overlap / promptTokens.size;

  if (ratio >= 1.5) return 10;
  if (ratio >= 1.0) return 9;
  if (ratio >= 0.7) return 8;
  if (ratio >= 0.4) return 7;
  if (ratio >= 0.2) return 5;
  return 3;
}

// ---------------------------------------------------------------------------
// Composite rule-based score
// ---------------------------------------------------------------------------

const WEIGHTS = {
  length: 0.25,
  structure: 0.25,
  clarity: 0.25,
  relevance: 0.25,
};

/**
 * Compute a composite rule-based score for a response.
 * @param {string} prompt   - The prompt that generated this response
 * @param {string} response - The AI-generated response
 * @returns {{ composite: number, breakdown: object }}
 */
export function computeRuleBasedScore(prompt, response) {
  const breakdown = {
    length: scoreLengthAdequacy(response),
    structure: scoreStructure(response),
    clarity: scoreClarity(response),
    relevance: scoreRelevance(prompt, response),
  };

  const composite =
    Math.round(
      (breakdown.length * WEIGHTS.length +
        breakdown.structure * WEIGHTS.structure +
        breakdown.clarity * WEIGHTS.clarity +
        breakdown.relevance * WEIGHTS.relevance) *
        10
    ) / 10;

  return { composite, breakdown };
}

// ---------------------------------------------------------------------------
// Hallucination / quality flags (basic heuristics)
// ---------------------------------------------------------------------------

/**
 * Returns an array of warning flags for potentially problematic responses.
 */
export function detectFlags(response) {
  const flags = [];

  if (response.trim().split(/\s+/).length < 15) {
    flags.push({ type: "warning", label: "Very short response" });
  }

  if (/I don't know|I'm not sure|I cannot/i.test(response)) {
    flags.push({ type: "info", label: "Model expressed uncertainty" });
  }

  if (
    /\b(always|never|every|all|none|100%|guaranteed)\b/i.test(response) &&
    !/\b(almost|nearly|typically|usually|often)\b/i.test(response)
  ) {
    flags.push({ type: "warning", label: "Absolute claims detected" });
  }

  const sentences = response.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const uniqueSentences = new Set(sentences.map((s) => s.trim().toLowerCase()));
  if (sentences.length > 3 && uniqueSentences.size < sentences.length * 0.7) {
    flags.push({ type: "warning", label: "Repetitive content detected" });
  }

  return flags;
}

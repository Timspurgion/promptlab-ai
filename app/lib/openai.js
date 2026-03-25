import OpenAI from "openai";

// Singleton client — reused across requests in the same serverless instance
let client = null;

export function getOpenAIClient() {
  if (!client) {
    if (!process.env.OPENROUTER_API_KEY) {
      throw new Error(
        "OPENROUTER_API_KEY is not set. Add it to your .env.local file."
      );
    }
    client = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "PromptLab AI",
      },
    });
  }
  return client;
}

/**
 * Generate a completion for a single prompt variation.
 * @param {string} systemPrompt - Optional system prompt
 * @param {string} userPrompt   - The user prompt variation
 * @param {string} model        - Model to use (default: gpt-4o-mini)
 * @returns {Promise<string>}   - The AI response text
 */
export async function generateCompletion(
  systemPrompt,
  userPrompt,
  model = "openrouter/free"
) {
  const openai = getOpenAIClient();

  const messages = [];
  if (systemPrompt && systemPrompt.trim()) {
    messages.push({ role: "system", content: systemPrompt.trim() });
  }
  messages.push({ role: "user", content: userPrompt.trim() });

  const completion = await openai.chat.completions.create({
    model,
    messages,
    max_tokens: 1000,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content ?? "";
}

/**
 * Ask the LLM to evaluate a response from 1–10.
 * @param {string} prompt   - The original prompt
 * @param {string} response - The AI response to evaluate
 * @returns {Promise<{score: number, reasoning: string}>}
 */
export async function evaluateWithAI(prompt, response) {
  const openai = getOpenAIClient();

  const evalPrompt = `You are an objective evaluator of AI responses.

Original prompt: "${prompt}"

AI response to evaluate:
"""
${response}
"""

Rate this response from 1–10 based on:
- Clarity (is it easy to understand?)
- Relevance (does it directly address the prompt?)
- Completeness (does it fully answer the prompt?)
- Structure (is it well-organized?)

Respond ONLY with valid JSON in this format (no extra text):
{"score": <number 1-10>, "reasoning": "<one concise sentence>"}`;

  const completion = await openai.chat.completions.create({
    model: "openrouter/free",
    messages: [{ role: "user", content: evalPrompt }],
    max_tokens: 150,
    temperature: 0.3,
  });

  const text = completion.choices[0]?.message?.content ?? '{"score": 5, "reasoning": "Unable to evaluate."}';

  try {
    // Strip markdown fences if present
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    // Fallback: try to extract a number
    const match = text.match(/\d+/);
    return {
      score: match ? Math.min(10, Math.max(1, parseInt(match[0]))) : 5,
      reasoning: "Evaluation parsing failed.",
    };
  }
}

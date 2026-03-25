import { NextResponse } from "next/server";
import { generateCompletion, evaluateWithAI } from "../../lib/openai";
import { computeRuleBasedScore, detectFlags } from "../../lib/scoring";

export async function POST(request) {
  try {
    const body = await request.json();
    const { variations, systemPrompt, aiEvalEnabled } = body;

    if (!variations || !Array.isArray(variations) || variations.length === 0) {
      return NextResponse.json(
        { error: "No prompt variations provided." },
        { status: 400 }
      );
    }

    // Validate that at least one variation has content
    const validVariations = variations.filter((v) => v.prompt?.trim());
    if (validVariations.length === 0) {
      return NextResponse.json(
        { error: "All prompt variations are empty." },
        { status: 400 }
      );
    }

    // Run all variations in parallel
    const results = await Promise.allSettled(
      validVariations.map(async (variation) => {
        const startTime = Date.now();

        // Generate the main response
        const responseText = await generateCompletion(
          systemPrompt || "",
          variation.prompt,
          "openrouter/free"
        );

        const latencyMs = Date.now() - startTime;

        // Rule-based scoring (always run)
        const { composite: ruleScore, breakdown } = computeRuleBasedScore(
          variation.prompt,
          responseText
        );

        // Hallucination / quality flags
        const flags = detectFlags(responseText);

        // Optional AI-based evaluation
        let aiEval = null;
        if (aiEvalEnabled) {
          try {
            aiEval = await evaluateWithAI(variation.prompt, responseText);
          } catch (err) {
            aiEval = { score: null, reasoning: "AI eval failed." };
          }
        }

        // Final composite score: blend rule + AI if available
        const finalScore = aiEval?.score
          ? Math.round((ruleScore * 0.5 + aiEval.score * 0.5) * 10) / 10
          : ruleScore;

        return {
          id: variation.id,
          label: variation.label,
          prompt: variation.prompt,
          response: responseText,
          latencyMs,
          scores: {
            composite: finalScore,
            ruleScore,
            breakdown,
            aiScore: aiEval?.score ?? null,
            aiReasoning: aiEval?.reasoning ?? null,
          },
          flags,
        };
      })
    );

    // Unwrap settled results
    const outputs = results.map((result, index) => {
      if (result.status === "fulfilled") {
        return result.value;
      } else {
        return {
          id: validVariations[index].id,
          label: validVariations[index].label,
          prompt: validVariations[index].prompt,
          response: null,
          error: result.reason?.message ?? "Unknown error occurred.",
          scores: null,
          flags: [],
          latencyMs: null,
        };
      }
    });

    // Find best output by composite score
    const scoredOutputs = outputs.filter((o) => o.scores?.composite != null);
    const bestScore = Math.max(...scoredOutputs.map((o) => o.scores.composite));
    const bestId = scoredOutputs.find((o) => o.scores.composite === bestScore)?.id;

    return NextResponse.json({ outputs, bestId });
  } catch (error) {
    console.error("[/api/generate] Error:", error);

    // Handle missing API key specifically
    if (error.message?.includes("OPENROUTER_API_KEY") || error.message?.includes("OPENAI_API_KEY")) {
      return NextResponse.json(
        {
          error:
            "OpenRouter API key is not configured. Add OPENROUTER_API_KEY to your .env.local file.",
        },
        { status: 500 }
      );
    }

    // Handle OpenRouter quota/auth errors
    if (error.status === 401) {
      return NextResponse.json(
        { error: "Invalid OpenRouter API key. Check your OPENROUTER_API_KEY." },
        { status: 401 }
      );
    }

    if (error.status === 429) {
      return NextResponse.json(
        { error: "OpenRouter rate limit reached. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate outputs. Please try again." },
      { status: 500 }
    );
  }
}

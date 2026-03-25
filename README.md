# PromptLab AI 🧪

A production-ready prompt engineering and evaluation platform. Test multiple prompt variations side-by-side, score outputs with rule-based and AI-powered heuristics, and identify your best-performing prompt.

---

## Features

- **Multi-variation testing** — Write up to 5 prompt variations (A–E) and run them in parallel
- **System prompt support** — Set model behavior globally across all variations
- **Rule-based scoring** — Automatic evaluation across 4 dimensions: length, structure, clarity, relevance
- **AI-powered evaluation** — Toggle optional LLM scoring with reasoning (costs 1 extra API call per variation)
- **Best prompt highlighting** — Visually identifies the top-performing output
- **Hallucination flags** — Basic heuristic warnings for suspicious responses
- **Score breakdown** — Expandable per-dimension bars on every output card
- **Prompt templates** — Summarization, reasoning, code generation, creative writing presets
- **LocalStorage persistence** — Prompts auto-save between sessions
- **Retry button** — Re-run individual failed variations
- **Latency display** — See how long each call took

---

## Tech Stack

| Layer       | Tech                  |
|-------------|-----------------------|
| Framework   | Next.js 14 (App Router) |
| Styling     | Tailwind CSS          |
| API         | Next.js Route Handlers (serverless) |
| AI          | OpenAI API (gpt-4o-mini) |
| State       | React hooks (useState, useCallback) |
| Deployment  | Vercel-ready          |

---

## Quick Start

### 1. Clone or download the project

```bash
git clone <your-repo-url>
cd promptlab-ai
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-key-here
```

Get a key at: https://platform.openai.com/api-keys

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push code to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add `OPENAI_API_KEY` in **Project Settings → Environment Variables**
4. Deploy — Vercel handles everything else

---

## File Structure

```
/app
  /api
    /generate
      route.js          ← Serverless API: generates completions + scoring
  /components
    PromptInput.jsx     ← Single editable variation card
    OutputCard.jsx      ← Result card with score breakdown
    ScoreBadge.jsx      ← Animated circular score ring
    TemplateSelector.jsx← Template quick-load buttons
  /lib
    openai.js           ← OpenAI client, generateCompletion(), evaluateWithAI()
    scoring.js          ← Rule-based scoring (length, structure, clarity, relevance)
    templates.js        ← Prompt template presets
  globals.css           ← Tailwind base + custom animations
  layout.jsx            ← Root layout with metadata
  page.jsx              ← Main page / app shell
```

---

## Scoring System

### Rule-based (always on)

Each output is scored across 4 dimensions (0–10 each), then averaged:

| Dimension   | What it measures |
|-------------|-----------------|
| Length      | Word count adequacy (sweet spot: 80–600 words) |
| Structure   | Bullet points, headers, numbered lists, code blocks |
| Clarity     | Absence of filler phrases, sentence variety |
| Relevance   | Vocabulary overlap between prompt and response |

### AI Evaluation (optional toggle)

When enabled, an additional call to `gpt-4o-mini` rates each response 1–10 with a one-sentence reasoning. The final score blends rule (50%) and AI (50%).

### Flags

Basic heuristic warnings added to each card:
- **Very short response** — fewer than 15 words
- **Model expressed uncertainty** — contains "I don't know", etc.
- **Absolute claims detected** — "always", "never", "100%"
- **Repetitive content** — sentence-level duplicate detection

---

## Assumptions & Decisions

- **gpt-4o-mini** is used for both generation and AI evaluation (cheap, fast, capable)
- **Max 5 variations** to keep parallel requests manageable and costs predictable
- **No database** — prompts are saved to localStorage only (MVP scope)
- **No auth** — single-user local tool; add Clerk/NextAuth for multi-user
- **max_tokens: 1000** per completion — enough for rich responses without excessive cost
- AI evaluation is opt-in since it doubles API call costs

---

## Cost Estimate

| Action                       | Approx cost |
|------------------------------|-------------|
| Generate 3 variations        | ~$0.001     |
| Generate + AI eval (3 vars)  | ~$0.002     |
| 100 generation runs/day      | ~$0.10–0.20 |

---

## License

MIT

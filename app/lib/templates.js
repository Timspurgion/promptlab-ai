export const PROMPT_TEMPLATES = [
  {
    id: "summarization",
    label: "Summarization",
    icon: "📄",
    system: "You are an expert summarizer. Be concise and capture only the most important points.",
    variations: [
      "Summarize the following text in 3 bullet points:\n\n[INSERT TEXT HERE]",
      "Provide a one-paragraph executive summary of the following:\n\n[INSERT TEXT HERE]",
      "Extract the 5 key takeaways from this content:\n\n[INSERT TEXT HERE]",
    ],
  },
  {
    id: "reasoning",
    label: "Reasoning",
    icon: "🧠",
    system: "You are a logical and methodical thinker. Show your reasoning step by step.",
    variations: [
      "Think step by step: Should a company adopt remote work permanently?",
      "Analyze the pros and cons of remote work, then give a reasoned recommendation.",
      "Use first-principles thinking to evaluate whether permanent remote work is beneficial for companies.",
    ],
  },
  {
    id: "code",
    label: "Code Generation",
    icon: "💻",
    system: "You are a senior software engineer. Write clean, well-commented code.",
    variations: [
      "Write a JavaScript function that debounces API calls with a 300ms delay.",
      "Create a reusable React hook for debouncing API calls. Include TypeScript types.",
      "Implement a debounce utility in JavaScript. Explain each line with comments.",
    ],
  },
  {
    id: "creative",
    label: "Creative Writing",
    icon: "✍️",
    system: "You are a creative writer with a vivid imagination and unique voice.",
    variations: [
      "Write a short story opening (3 sentences) set in a futuristic city.",
      "Begin a compelling sci-fi story in a future megacity. Use sensory details.",
      "Write an opening scene for a cyberpunk thriller. Make the reader want more.",
    ],
  },
  {
    id: "blank",
    label: "Blank Canvas",
    icon: "⬜",
    system: "",
    variations: ["", ""],
  },
];

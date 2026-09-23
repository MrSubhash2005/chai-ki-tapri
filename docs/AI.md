# 🤖 AI Song Analysis & Classification System

## AI Architecture

The AI module resides in `lib/ai/` and provides:
1. **Google Gemini Provider** (`lib/ai/gemini.ts`): Uses `@google/generative-ai` with structured JSON mode.
2. **OpenAI Provider** (`lib/ai/openai.ts`): Uses `openai` with JSON mode.
3. **Resilient Heuristic Fallback** (`lib/ai/classifier.ts`): If no API key is provided or if network fails, the system applies musicological keyword heuristics so the admin flow never halts.

---

## AI Prompt Contract

The AI returns strict structured JSON:
```json
{
  "moods": [
    { "name": "romantic", "confidence": 0.95 },
    { "name": "yadein", "confidence": 0.88 }
  ],
  "language": "Hindi",
  "era": "90s",
  "energy": "low",
  "recommendedScene": "main-tapri",
  "tags": ["kishore", "sukoon", "classic"],
  "shayariSuggestion": "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।"
}
```

---

## Human-in-the-Loop Rule
- AI **never** automatically publishes a song.
- AI presents recommendations to the administrator in an editable review form.
- The admin approves or modifies fields before saving to MongoDB.

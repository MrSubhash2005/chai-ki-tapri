# 🧪 Testing Guide

CHAI KI TAPRI includes a comprehensive test suite powered by **Vitest**.

---

## Running Automated Tests

Run the test suite with:

```bash
npm run test
```

Or run Vitest in watch mode:

```bash
npx vitest
```

---

## Covered Test Suites (`tests/musicSources.test.ts`)

1. **YouTube Source Adapter**:
   - Tests standard watch URL validation and video ID extraction.
   - Tests short `youtu.be/` URL validation.
   - Verifies embed URL generation.

2. **Spotify Source Adapter**:
   - Tests track URL validation.
   - Tests track ID parsing.

3. **Adapter Registry (`detectAndGetAdapter`)**:
   - Verifies dynamic platform identification.
   - Verifies rejection of unsupported domains with descriptive error messages.

4. **AI Song Classifier & Heuristic Fallback**:
   - Verifies keyword mapping (e.g. "Rimjhim" / "Baarish" maps to Baarish scene and mood).
   - Verifies romantic and late-night 2 AM sukoon mapping.
   - Verifies confidence scores and tag outputs.

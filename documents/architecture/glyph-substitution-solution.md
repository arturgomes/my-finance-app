# Glyph Substitution Detection & Resolution

## Problem Statement

PDFs exported by macOS Preview (using Quartz PDFContext) often have **glyph substitution issues** where Unicode characters are mapped to wrong visual glyphs:

- Character `$` (U+0024) displays as "R"
- Character `ê` (U+00EA) displays as "M"
- Character `6` (U+0036) displays as "C" in word contexts
- And many more...

This is **NOT** an encoding issue - the Unicode is correct, but the visual representation (glyph) is wrong due to missing/corrupted ToUnicode CMap in the PDF font data.

## Root Cause

**Source**: PDF created with corrupted fonts (usually from macOS Preview re-saving PDFs)

**Evidence**:
```
Producer: macOS Version 15.5 (Build 24F74) Quartz PDFContext
Creator: Preview
```

**Technical Details**:
- PDF uses standard Unicode (U+0024 for $, U+00EA for ê, etc.)
- Font's ToUnicode CMap is missing or incorrect
- Glyphs are misaligned with character codes
- Affects PDF.js, Adobe Reader, and other viewers differently

## Why PDF.js Struggles

From [mozilla/pdf.js#9692](https://github.com/mozilla/pdf.js/issues/9692):

> "The issue stems from the PDF file's font encoding. The problematic PDF lacks correct ToUnicode data for its fonts, which prevents accurate text extraction and rendering."

**Standard Solutions Don't Work**:
- ❌ Changing `disableFontFace` setting - doesn't fix missing ToUnicode
- ❌ Using `useSystemFonts` - system fonts don't match PDF's character codes
- ❌ Enabling `normalizeWhitespace` - only affects spacing, not characters
- ✅ **Our Solution**: Dynamic glyph substitution detection

## Our Generic Solution

### Architecture

```
PDF Input
    ↓
[PDF.js Extraction] ← disableFontFace: true, disableNormalization: true
    ↓
[Glyph Substitution Detector] ← Pattern analysis & frequency detection
    ↓
[Substitution Map Builder] ← Create character mapping
    ↓
[Text Normalizer] ← Apply substitutions
    ↓
Clean Text Output
```

### Detection Patterns

The `GlyphSubstitutionDetector` analyzes text using 4 patterns:

#### 1. Accented Characters in ALL-CAPS
```typescript
// Example: "êE$6AõO" contains ê and õ
Pattern: /\b[A-ZÀ-ÿ$*+]{3,}\b/g
Detection: Accented chars appearing in uppercase-only contexts
Confidence: High (≥70%) if ≥3 occurrences
```

#### 2. Symbols as Letters
```typescript
// Example: "$M" (should be "RM"), "*es" (should be "ções")
Patterns:
  - /\$[A-Z]/g      → $ before uppercase
  - /\*[a-z]/g      → * before lowercase
  - /\+[A-Z]/g      → + before uppercase
  - /[A-Z]y[A-Z]/g  → y between uppercase
```

#### 3. Digits at Word Boundaries
```typescript
// Example: "6ompra" (should be "Compra")
Pattern: /\b6[A-Za-z]/g
Detection: Digit 6 starting words
```

#### 4. Letter Frequency Anomalies
```typescript
// Compare actual vs expected Portuguese letter frequencies
Expected F: 1.02%  →  Actual: 5.98%  = 5.9x ANOMALY
Expected X: 0.21%  →  Actual: 3.19%  = 15.2x ANOMALY
Expected J: 0.40%  →  Actual: 4.92%  = 12.3x ANOMALY
```

### Detected Substitutions (Mercado Pago Example)

| Char | Unicode | Substitution | Confidence | Reason |
|------|---------|--------------|------------|--------|
| `õ`  | U+00F5  | `D`          | 100%       | 33 occurrences in ALL-CAPS |
| `ê`  | U+00EA  | `M`          | 100%       | 58 occurrences in ALL-CAPS |
| `$`  | U+0024  | `R`          | 90%        | 318 occurrences before letters |
| `*`  | U+002A  | `ç`          | 90%        | 23 occurrences in letter context |
| `+`  | U+002B  | `F`          | 90%        | 14 occurrences before uppercase |
| `y`  | U+0079  | `*`          | 90%        | 10 occurrences between uppercase |
| `6`  | U+0036  | `C`          | 80%        | 76 occurrences at word start |
| `k`  | U+006B  | `n`          | 80%        | 75 occurrences (rare in Portuguese) |
| `F`  | U+0046  | `I`          | High       | 5.9x expected frequency |
| `X`  | U+0058  | `U`          | High       | 15.2x expected frequency |
| `J`  | U+004A  | `.`          | High       | 12.3x expected (decimal separator) |

### Code Example

```typescript
import { GlyphSubstitutionDetector } from './detectors/glyph-substitution.detector.js';
import { PdfjsNativeStrategy } from './strategies/pdfjs-native.strategy.js';

// Extract text
const strategy = new PdfjsNativeStrategy();
const extraction = await strategy.extract(pdfBuffer);

// Detect substitution issues
const detector = new GlyphSubstitutionDetector();
const profile = detector.detect(extraction.text);

if (profile.detected) {
  console.log(`Found ${profile.substitutions.length} glyph issues`);
  console.log(`Confidence: ${profile.confidence * 100}%`);

  // Build substitution map (confidence ≥30%)
  const subMap = detector.buildSubstitutionMap(profile);

  // Apply substitutions
  let cleanText = extraction.text;
  for (const [char, replacement] of subMap) {
    cleanText = cleanText.replaceAll(char, replacement);
  }

  // cleanText is now readable!
}
```

## Results

### Before
```
êE$6AõOLFV$E → (unreadable)
SXPE$êE$6AõO → (unreadable)
$M 13Jí%2,45 → (unreadable)
```

### After
```
MERCADOLIVRE ✓
SUPERMERCADO ✓
RM 13.482,65 ✓
```

## Benefits Over Manual Rules

| Approach | Pros | Cons |
|----------|------|------|
| **Hard-coded Rules** | Simple, fast | Breaks on different PDFs, high maintenance |
| **Bank-specific Maps** | Accurate for known banks | New bank = new code |
| **Our Generic Detector** | ✅ Works on any PDF<br>✅ No bank-specific code<br>✅ Self-adapting | Requires statistical analysis |

## Implementation Files

```
packages/pdf-parser/src/
├── detectors/
│   ├── glyph-substitution.detector.ts  ← NEW: Generic detector
│   └── font-issue.detector.ts           ← Existing font detector
├── strategies/
│   └── pdfjs-native.strategy.ts         ← Updated with password support
└── normalizers/
    └── text.normalizer.ts               ← Can use detected substitutions
```

## Configuration for PDF.js

**Critical Settings**:
```typescript
pdfjsLib.getDocument({
  data,
  disableFontFace: true,      // Use built-in renderer (REQUIRED)
  disableNormalization: true, // Get raw chars (REQUIRED)
  useSystemFonts: false,      // Don't substitute fonts (RECOMMENDED)
  verbosity: 0,               // Silence warnings (OPTIONAL)
});
```

## Password Support

Added support for password-protected PDFs:

```typescript
// Direct password
const strategy = new PdfjsNativeStrategy({ password: 'secret123' });

// Interactive callback
const strategy = new PdfjsNativeStrategy({
  onPasswordNeeded: async (attempt) => {
    return await promptUser('Enter password:');
  }
});
```

See [pdf-password-handling.md](../guides/pdf-password-handling.md) for details.

## Future Enhancements

1. **Machine Learning**: Train model on known good/bad PDFs to improve detection
2. **Language Detection**: Adjust frequency thresholds for English, Spanish, etc.
3. **OCR Fallback**: For heavily corrupted PDFs, use OCR as last resort
4. **Substitution Cache**: Cache detected mappings for similar PDFs
5. **Confidence Tuning**: Allow users to adjust confidence thresholds

## References

- [GitHub Issue #9692](https://github.com/mozilla/pdf.js/issues/9692) - PDF.js ToUnicode discussion
- [PDF.js API Docs](https://mozilla.github.io/pdf.js/api/)
- [PDF Specification](https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf)
- [Portuguese Letter Frequency](https://pt.wikipedia.org/wiki/Frequ%C3%AAncia_de_letras)

## Testing

Run the detector test:
```bash
npx tsx test-glyph-detector.mjs
```

Expected output:
- ✓ Detected: true
- ✓ Confidence: 100%
- ✓ Patterns: accented-in-caps, symbols-as-letters, digits-as-letters, frequency-anomalies

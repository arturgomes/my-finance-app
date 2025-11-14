# Product Requirements Document
## Intelligent PDF Text Extraction System for Invoice Processing

**Version:** 1.0  
**Date:** October 20, 2025  
**Status:** Draft  
**Owner:** Engineering Team

---

## 1. Executive Summary

### 1.1 Overview
Build a robust, intelligent PDF text extraction system capable of handling Brazilian banking invoices with broken character encodings. The system must extract accurate text from PDFs with custom fonts, incorrect glyph mappings, and encoding issues, particularly for Portuguese language content.

### 1.2 Problem Statement
Current PDF text extraction using `pdfjs-dist` fails when PDFs use custom embedded fonts with broken glyph-to-Unicode mappings. This results in:
- Incorrect character extraction (e.g., "R$" → "$M", "Mercado" → "êercado")
- Unparseable invoice data
- Poor user experience requiring manual data entry

**Affected Banks:** Mercado Pago (confirmed), potentially others

### 1.3 Business Impact
- **Current State:** ~X% of invoice uploads fail due to text extraction issues
- **Target State:** <2% failure rate with automated fallback mechanisms
- **Value:** Reduced manual data entry, improved user satisfaction, scalable invoice processing

---

## 2. Goals & Success Metrics

### 2.1 Primary Goals
1. **Accuracy:** Extract text with >98% character accuracy from PDFs with standard encodings
2. **Resilience:** Handle broken font encodings with >90% accuracy using intelligent fallback
3. **Performance:** Process PDFs in <5 seconds for documents up to 10 pages
4. **Maintainability:** Create extensible architecture for adding bank-specific normalizations

### 2.2 Success Metrics

| Metric | Baseline | Target | Measurement |
|--------|----------|--------|-------------|
| Text Extraction Accuracy | 75% | 98% | Character-level comparison |
| Processing Time (p95) | 8s | 5s | End-to-end extraction time |
| Error Rate | 15% | <2% | Failed extractions / total |
| Manual Intervention Rate | 25% | <5% | Requires human review |
| Bank Coverage | 1 | 5+ | Supported bank parsers |

### 2.3 Non-Goals
- OCR for scanned documents (Phase 2)
- Real-time streaming PDF processing
- PDF generation or modification
- Support for non-invoice PDFs

---

## 3. Technical Architecture

### 3.1 System Design Principles
- **Strategy Pattern:** Multiple extraction strategies with intelligent fallback
- **Chain of Responsibility:** Sequential processing pipeline
- **Factory Pattern:** Bank-specific parser instantiation
- **Single Responsibility:** Separate concerns (extraction, normalization, parsing)
- **DRY:** Reusable normalization rules and detection logic
- **Open/Closed:** Extensible for new banks without modifying core

### 3.2 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   PDF Upload Service                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Text Extraction Orchestrator               │
│  - Strategy Selection                                   │
│  - Fallback Management                                  │
│  - Error Handling                                       │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
   ┌────────┐  ┌──────────┐  ┌─────────┐
   │Primary │  │Secondary │  │Tertiary │
   │Strategy│  │Strategy  │  │Strategy │
   └────┬───┘  └─────┬────┘  └────┬────┘
        │            │             │
        ▼            ▼             ▼
   ┌─────────────────────────────────┐
   │  Scribe.js    pdfjs-dist + OCR  │
   │  (Native      Normalization     │
   │  + OCR)                          │
   └────────────┬────────────────────┘
                │
                ▼
   ┌─────────────────────────────────┐
   │     Font Issue Detector         │
   │  - Pattern Recognition          │
   │  - Confidence Scoring           │
   └────────────┬────────────────────┘
                │
                ▼
   ┌─────────────────────────────────┐
   │     Text Normalizer             │
   │  - Bank-Specific Rules          │
   │  - Character Mapping            │
   │  - Validation                   │
   └────────────┬────────────────────┘
                │
                ▼
   ┌─────────────────────────────────┐
   │     Bank Parser Factory         │
   │  - Parser Selection             │
   │  - Data Extraction              │
   └────────────┬────────────────────┘
                │
                ▼
   ┌─────────────────────────────────┐
   │     Structured Invoice Data     │
   └─────────────────────────────────┘
```

### 3.3 Technology Stack

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| Primary Extraction | Scribe.js | Native PDF text + OCR, high accuracy |
| Fallback Extraction | pdfjs-dist | Proven reliability, manual control |
| OCR Engine | Tesseract.js (via Scribe) | 100+ languages, Portuguese support |
| Normalization | Custom TypeScript | Bank-specific logic, maintainable |
| Testing | Jest + pdf-lib | Unit & integration testing |

---

## 4. Functional Requirements

### 4.1 Core Features

#### FR-1: Multi-Strategy Text Extraction
**Priority:** P0  
**Description:** Implement three extraction strategies with automatic fallback

**Acceptance Criteria:**
- System attempts Primary Strategy (Scribe.js native extraction)
- Falls back to Secondary Strategy (Scribe.js OCR) if confidence < 80%
- Falls back to Tertiary Strategy (pdfjs-dist + normalization) if OCR fails
- Logs strategy used and confidence score for each extraction
- Returns best result based on validation rules

**Technical Details:**
```typescript
interface ExtractionStrategy {
  name: string;
  extract(pdf: Buffer): Promise<ExtractionResult>;
  canHandle(pdf: Buffer): Promise<boolean>;
  priority: number;
}

interface ExtractionResult {
  text: string;
  confidence: number;
  strategy: string;
  metadata: ExtractionMetadata;
}
```

#### FR-2: Font Issue Detection
**Priority:** P0  
**Description:** Detect PDFs with broken font encodings before normalization

**Acceptance Criteria:**
- Analyzes extracted text for known problematic patterns
- Identifies custom fonts (e.g., `g_d0_f*` naming)
- Scores confidence level (0-1) for font issues
- Returns detected issue profile (e.g., "mercadopago-custom-font")
- Supports pattern extension for new banks

**Detection Patterns:**
- Currency symbol substitution: `$M` → `R$`
- Character transposition: `ê[A-Z]` → `M[A-Z]`
- Numeric corruption: `\d[A-Zí%]+\d`
- Extra spacing in accented words

#### FR-3: Bank-Specific Normalization
**Priority:** P0  
**Description:** Apply targeted text normalization based on detected font issues

**Acceptance Criteria:**
- Maintains normalization rule registry by bank/profile
- Applies rules in correct order (broad → specific)
- Preserves original text for comparison
- Logs which rules were applied
- Returns normalized text with confidence score

**Normalization Profiles:**
- `mercadopago-custom-font`: 12 rules
- `generic-latin-fix`: Common Portuguese character fixes
- `none`: Pass-through for clean PDFs

#### FR-4: Bank Parser Factory
**Priority:** P0  
**Description:** Route extracted text to appropriate bank-specific parser

**Acceptance Criteria:**
- Detects bank from PDF content/metadata
- Instantiates correct parser implementation
- Handles unknown banks gracefully
- Returns structured invoice data
- Validates required fields are present

#### FR-5: Extraction Quality Validation
**Priority:** P1  
**Description:** Validate extracted text quality before parsing

**Acceptance Criteria:**
- Checks for minimum text length
- Validates expected patterns (dates, amounts, bank names)
- Detects gibberish (high ratio of non-alphanumeric)
- Returns validation score (0-1)
- Triggers fallback if score < threshold

### 4.2 Error Handling

#### FR-6: Graceful Degradation
**Priority:** P0  
**Description:** Handle extraction failures without crashing system

**Acceptance Criteria:**
- Never throws unhandled errors to caller
- Returns structured error with fallback suggestions
- Logs detailed error information for debugging
- Provides user-friendly error messages
- Suggests manual review when all strategies fail

#### FR-7: Observability
**Priority:** P1  
**Description:** Comprehensive logging and monitoring

**Acceptance Criteria:**
- Logs extraction strategy attempts and results
- Tracks processing time per strategy
- Records confidence scores
- Emits metrics for monitoring dashboard
- Supports distributed tracing

---

## 5. Non-Functional Requirements

### 5.1 Performance

| Requirement | Target | Measurement |
|------------|--------|-------------|
| Text Extraction (p50) | < 2s | 1-5 page PDFs |
| Text Extraction (p95) | < 5s | 1-10 page PDFs |
| OCR Fallback (p95) | < 15s | 1-10 page PDFs |
| Memory Usage | < 256MB | Per extraction |
| Concurrent Extractions | 10+ | Per instance |

### 5.2 Scalability
- Horizontal scaling via stateless design
- No shared state between extractions
- Support for queue-based processing
- Configurable resource limits (memory, timeout)

### 5.3 Reliability
- 99.9% uptime for extraction service
- Automatic retry with exponential backoff
- Circuit breaker for external dependencies
- Health checks for each extraction strategy

### 5.4 Maintainability
- TypeScript strict mode enabled
- 100% type coverage
- Comprehensive unit test coverage (>85%)
- Integration tests for each bank
- Documentation for adding new banks
- Clear separation of concerns

### 5.5 Security
- No PDF content stored permanently
- Sanitize extracted text before storage
- Validate PDF file size and structure
- Rate limiting on extraction API
- Audit logging for compliance

---

## 6. Implementation Plan

### 6.1 Phase 1: Foundation (Sprint 1-2)
**Goal:** Core extraction architecture with single strategy

**Deliverables:**
- [ ] Install and configure Scribe.js
- [ ] Implement `ExtractionStrategy` interface
- [ ] Create `ScribeNativeStrategy` (primary)
- [ ] Build `TextExtractor` orchestrator with single strategy
- [ ] Add basic error handling and logging
- [ ] Unit tests for core components

**Success Criteria:** Can extract text from clean PDFs with Scribe.js

### 6.2 Phase 2: Font Issue Detection (Sprint 3)
**Goal:** Detect and classify problematic PDFs

**Deliverables:**
- [ ] Implement `FontIssueDetector` class
- [ ] Add Mercado Pago detection patterns
- [ ] Create confidence scoring algorithm
- [ ] Build pattern registry for extensibility
- [ ] Integration tests with sample PDFs

**Success Criteria:** Correctly identifies Mercado Pago PDFs with 95% accuracy

### 6.3 Phase 3: Normalization Engine (Sprint 4)
**Goal:** Fix broken character encodings

**Deliverables:**
- [ ] Implement `TextNormalizer` class
- [ ] Port Mercado Pago normalization rules from document
- [ ] Create normalization profile registry
- [ ] Add before/after comparison logging
- [ ] Validation that normalization improves parseability

**Success Criteria:** Mercado Pago PDFs parse correctly after normalization

### 6.4 Phase 4: Multi-Strategy Fallback (Sprint 5-6)
**Goal:** Resilient extraction with multiple strategies

**Deliverables:**
- [ ] Implement `ScribeOCRStrategy` (secondary)
- [ ] Implement `PdfjsNormalizationStrategy` (tertiary)
- [ ] Add strategy selection logic to orchestrator
- [ ] Implement confidence-based fallback
- [ ] Performance benchmarking

**Success Criteria:** <2% failure rate across test corpus

### 6.5 Phase 5: Bank Parser Integration (Sprint 7)
**Goal:** End-to-end invoice parsing

**Deliverables:**
- [ ] Create `BankParserFactory`
- [ ] Integrate with existing Mercado Pago parser
- [ ] Add bank detection logic
- [ ] Structured data validation
- [ ] E2E tests with real invoices

**Success Criteria:** Successfully parse invoices from supported banks

### 6.6 Phase 6: Production Hardening (Sprint 8)
**Goal:** Production-ready system

**Deliverables:**
- [ ] Add comprehensive error handling
- [ ] Implement retry logic with backoff
- [ ] Add monitoring and alerting
- [ ] Performance optimization
- [ ] Load testing
- [ ] Documentation and runbooks

**Success Criteria:** Passes production readiness review

---

## 7. Data Models

### 7.1 Core Types

```typescript
// Extraction Result
interface ExtractionResult {
  text: string;
  normalizedText?: string;
  confidence: number;
  strategy: ExtractionStrategyName;
  fontIssueProfile: FontIssueProfile;
  metadata: ExtractionMetadata;
  appliedRules?: string[];
}

// Extraction Metadata
interface ExtractionMetadata {
  pageCount: number;
  fonts: string[];
  processingTimeMs: number;
  detectedBank?: BankType;
  extractionDate: Date;
}

// Font Issue Detection
interface FontIssueDetectionResult {
  profile: FontIssueProfile;
  confidence: number;
  detectedFonts: string[];
  detectedPatterns: string[];
}

type FontIssueProfile = 
  | 'mercadopago-custom-font'
  | 'generic-latin-fix'
  | 'none';

// Normalization Rule
interface NormalizationRule {
  id: string;
  pattern: RegExp;
  replacement: string;
  description: string;
  enabled: boolean;
}

// Strategy Configuration
interface StrategyConfig {
  enabled: boolean;
  timeout: number;
  priority: number;
  minConfidence: number;
}
```

---

## 8. Testing Strategy

### 8.1 Test Pyramid

```
           ┌─────────────┐
           │   E2E (5%)  │
           │  Real PDFs  │
           └─────────────┘
         ┌───────────────────┐
         │Integration (25%)  │
         │ Strategy Pipeline │
         └───────────────────┘
     ┌─────────────────────────────┐
     │   Unit Tests (70%)          │
     │ Components & Rules          │
     └─────────────────────────────┘
```

### 8.2 Test Cases

#### Unit Tests
- Each normalization rule individually
- Font issue detection patterns
- Confidence score calculation
- Strategy selection logic
- Error handling paths

#### Integration Tests
- Multi-strategy fallback flow
- Normalization pipeline
- Bank-specific parsers
- Real PDF samples (anonymized)

#### E2E Tests
- Upload → Extract → Parse → Validate
- Performance under load
- Error scenarios
- Concurrent processing

### 8.3 Test Data
- **Clean PDFs:** 20+ samples from various banks
- **Broken PDFs:** 15+ samples with known encoding issues
- **Edge Cases:** 10+ samples (encrypted, corrupted, etc.)
- **Performance:** 5+ large multi-page PDFs

---

## 9. Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Scribe.js incompatibility with Node.js environment | High | Low | Test in target environment early, have pdfjs fallback |
| New bank with unique encoding issues | Medium | High | Extensible architecture, pattern learning |
| OCR processing too slow | High | Medium | Async processing, queue-based architecture |
| Memory leaks with large PDFs | High | Low | Resource limits, monitoring, cleanup |
| False positives in font detection | Medium | Medium | Confidence thresholds, manual review queue |
| Normalization corrupts valid text | High | Low | Extensive testing, preserve original text |

---

## 10. Open Questions

1. **Q:** Should we support OCR for scanned PDFs in Phase 1?  
   **A:** No, Phase 2 feature. Start with text-native PDFs only.

2. **Q:** How do we handle PDFs with mixed encoding (good + bad pages)?  
   **A:** Per-page detection and normalization, merge results.

3. **Q:** What's the fallback if all strategies fail?  
   **A:** Queue for manual review, notify user, store raw PDF.

4. **Q:** Should normalization rules be configurable at runtime?  
   **A:** Yes, store in database for hot-reloading without deployment.

5. **Q:** How do we validate extraction accuracy without ground truth?  
   **A:** Compare multiple strategies, flag low-confidence results for review.

---

## 11. Appendix

### 11.1 References
- [PDF Specification ISO 32000-2](https://www.iso.org/standard/75839.html)
- [Scribe.js Documentation](https://github.com/scribeocr/scribe.js)
- [PDF.js Documentation](https://mozilla.github.io/pdf.js/)
- [Character Encoding Issues in PDFs](https://www.glyphandcog.com/textext.html)

### 11.2 Glossary
- **CMap:** Character Map - mapping from character codes to glyphs
- **ToUnicode:** PDF table mapping glyph IDs to Unicode
- **Font Subset:** Embedded font with only used glyphs
- **Type3 Font:** Font defined as PDF graphics (no character info)
- **OCR:** Optical Character Recognition

### 11.3 Related Documents
- Technical Architecture Document (TAD)
- API Specification
- Database Schema
- Deployment Guide
- Runbook

---

**Document History:**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-10-20 | Engineering | Initial draft |

---

**Approval:**

- [ ] Engineering Lead
- [ ] Product Manager
- [ ] Tech Lead
- [ ] QA Lead
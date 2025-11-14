# Claude Code Guidelines - Senior Engineering Standards

## Implementation Best Practices

### 0 — Purpose  

These rules ensure maintainability, safety, and developer velocity. **MUST** rules are enforced by CI; **SHOULD** rules are strongly recommended.

---

### 1 — Before Coding

- **BP-1 (MUST)** Ask clarifying questions before implementation.
- **BP-2 (SHOULD)** Draft and confirm approach for complex work.  
- **BP-3 (SHOULD)** For ≥2 approaches, list clear pros/cons with specific examples.
- **BP-4 (MUST)** Identify and reuse existing patterns before creating new abstractions.

---

### 2 — While Coding

#### Core Principles

- **C-1 (MUST)** Follow TDD: scaffold stub → write failing test → implement → refactor.
- **C-2 (MUST)** Use existing domain vocabulary for consistency.  
- **C-3 (MUST)** Prefer pure functions over classes unless polymorphism is required.
- **C-4 (MUST)** Write composable, testable functions with single responsibility.

#### TypeScript Standards

- **C-5 (MUST)** Use branded types for IDs to prevent mixing

- **C-7 (MUST)** Default to `type`; use `interface` only for:
  - Interface merging requirements
  - Extending multiple types with better readability
  
- **C-8 (SHOULD NOT)** Add comments except for:
  - Non-obvious business rules
  - Performance optimizations
  - Security considerations
  - Known bugs/limitations with ticket references

#### Control Flow & Complexity

- **C-9 (MUST)** Use early returns to reduce nesting

- **C-10 (MUST)** Extract guard clauses for complex validations

- **C-11 (MUST)** Limit cyclomatic complexity to ≤10 per function.

- **C-12 (SHOULD)** Use lookup objects/maps instead of switch/if-else chains:

#### DRY Principles

- **C-13 (MUST)** Extract repeated logic into named functions

- **C-14 (SHOULD NOT)** Extract functions unless:
  - Logic is reused in ≥2 places
  - Extraction enables isolated unit testing
  - Function becomes dramatically more readable (>50 lines → <20 lines)

#### Null Safety

- **C-15 (MUST)** Use nullish coalescing and optional chaining

- **C-16 (SHOULD)** Prefer explicit null checks for important branching logic

---

### 3 — Testing

#### Test Organization

- **T-1 (MUST)** Colocate unit tests: `module.ts` → `module.spec.ts` in same directory.

- **T-2 (MUST)** Separate test types:
  - Unit tests: Pure logic, no I/O, in `*.spec.ts`
  - Integration tests: DB/API tests in `packages/api/test/*.spec.ts`

- **T-3 (MUST)** For API changes, add/extend integration tests.

- **T-4 (SHOULD)** Prefer integration tests over heavy mocking.

#### Test Quality

- **T-5 (MUST)** Parameterize inputs; no magic numbers
- **T-6 (MUST)** Test descriptions must match assertions

- **T-7 (SHOULD)** Test structure in single assertion when possible
- **T-8 (MUST)** Use strong assertions over weak ones
- **T-9 (SHOULD NOT)** Test conditions caught by TypeScript

- **T-10 (MUST)** Every test must verify behavior that can fail for real defects.

#### Property-Based Testing

- **T-11 (SHOULD)** Use `fast-check` for testing invariants

- **T-12 (SHOULD)** Test edge cases, boundaries, and unexpected inputs

---

### 4 — Database

- **D-1 (MUST)** Type DB helpers for both transactions and connections

- **D-3 (MUST)** Use transactions for multi-step operations

---

### 5 — Code Organization

- **O-1 (MUST)** Place code in `packages/shared` only if used by ≥2 packages.

- **O-2 (SHOULD)** Organize by feature, not by type:
  ```
  // ✅ Good - Feature-based
  packages/api/src/
    users/
      users.service.ts
      users.controller.ts
      users.types.ts
      users.spec.ts
    posts/
      posts.service.ts
      posts.controller.ts
  
  // ❌ Bad - Type-based
  packages/api/src/
    services/
      users.service.ts
      posts.service.ts
    controllers/
      users.controller.ts
      posts.controller.ts
  ```

- **O-3 (MUST)** Keep barrel exports minimal; prefer direct imports.

---

### 6 — Tooling & Linting

- **G-1 (MUST)** Use Biome for linting and formatting

- **G-2 (MUST)** All checks pass before commit:
  - `biome check --apply .`
  - `turbo typecheck lint`
  - `turbo test`

---

### 7 — Git & Commits

- **GH-1 (MUST)** Use Conventional Commits format:
  ```
  feat(auth): add OAuth2 login support
  
  - Implement Google OAuth2 flow
  - Add refresh token rotation
  - Update user session management
  
  BREAKING CHANGE: Auth endpoints now require OAuth2
  ```

- **GH-2 (SHOULD NOT)** Reference AI tools in commit messages.

- **GH-3 (SHOULD)** Keep commits atomic; one logical change per commit.

---

## Function Quality Checklist

Before considering a function "done", verify:

### Readability
1. ✅ Can I honestly follow the logic without mental gymnastics?
2. ✅ Are variable names descriptive and consistent with codebase conventions?
3. ✅ Is the function doing one thing well (Single Responsibility)?

### Complexity
4. ✅ Cyclomatic complexity ≤10? (Count independent paths)
5. ✅ Nesting depth ≤3 levels?
6. ✅ Used early returns to flatten structure?

### Design
7. ✅ Used appropriate data structures? (Map vs Array, Set vs Array)
8. ✅ Can this be pure/side-effect-free?
9. ✅ Are all parameters necessary? Any unused ones?

### Type Safety
10. ✅ No unnecessary type casts? (Move casts to function signature)
11. ✅ Using branded types for IDs and domain concepts?
12. ✅ Return types explicit and correct?

### Testability
13. ✅ Easily testable without mocking core features?
14. ✅ If not unit-testable, is there an integration test?
15. ✅ Hidden dependencies factored out into parameters?

### DRY
16. ✅ No duplicated logic that should be extracted?
17. ✅ If extracted, is it actually reused ≥2 places?

### Naming
18. ✅ Function name clearly states what it does?
19. ✅ Considered 3 alternative names; current one is best?
20. ✅ Name consistent with rest of codebase?

---

## Test Quality Checklist

Before considering tests "done", verify:

### Test Structure
1. ✅ Tests grouped under `describe(functionName, …)`?
2. ✅ Each test has one clear purpose?
3. ✅ Test name exactly matches what it verifies?

### Test Quality
4. ✅ All inputs parameterized with named constants?
5. ✅ No magic numbers or strings (e.g., `42`, `"foo"`)?
6. ✅ Test can fail for real defects (not trivial assertions)?
7. ✅ Using strongest appropriate assertion?
8. ✅ Expected values computed independently (not reusing function output)?

### Coverage
9. ✅ Edge cases tested (empty, null, undefined, zero, max)?
10. ✅ Boundary values tested?
11. ✅ Unexpected inputs tested?
12. ✅ Error conditions tested?

### Property Testing
13. ✅ Considered property-based tests for invariants?
14. ✅ Using `expect.any(...)` for non-deterministic values?

### Integration
15. ✅ Not testing TypeScript-enforced constraints?
16. ✅ Follows same lint/type rules as prod code?

---

## Code Review Shortcuts

### QNEW
```
Understand all BEST PRACTICES in CLAUDE.md.
Your code MUST follow these standards.
```

### QPLAN
```
Analyze similar codebase patterns and ensure your plan:
- Is consistent with existing code
- Introduces minimal changes
- Reuses existing utilities
- Follows DRY principles
- Uses early returns and flat structure
```

### QCODE
```
Implement your plan with these requirements:
- Write tests first (TDD)
- Run tests: ensure all pass
- Run `biome check --apply .`
- Run `turbo typecheck lint`
- Verify no TypeScript errors
```

### QCHECK
```
You are a SKEPTICAL senior software engineer.
For EVERY major change:
1. Run Function Quality Checklist
2. Run Test Quality Checklist  
3. Verify Implementation Best Practices
4. Check for DRY violations
5. Check for unnecessary nesting
6. Verify early returns used appropriately
```

### QCHECKF
```
You are a SKEPTICAL senior software engineer.
For EVERY major function added/edited:
1. Run complete Function Quality Checklist
2. Verify cyclomatic complexity ≤10
3. Check nesting depth ≤3
4. Ensure early returns flatten structure
```

### QCHECKT
```
You are a SKEPTICAL senior software engineer.
For EVERY major test added/edited:
1. Run complete Test Quality Checklist
2. Verify strong assertions used
3. Check parameterization
4. Ensure test can fail for real defects
```

### QUX
```
You are a human QA engineer.
Output comprehensive test scenarios, sorted by priority:
- Happy path flows
- Edge cases
- Error conditions
- Performance scenarios
- Security considerations
```

### QGIT
```
Stage changes, commit, and push with:
- Conventional Commits format
- Clear, descriptive message
- No AI tool references
- Atomic, logical changes
```
### QPO

```
You are a PRODUCT OWNER defining a feature request.

Generate comprehensive product artifacts in this exact order:

1. FEATURE OVERVIEW
   - Feature name and one-line description
   - Business value and key metrics
   - Target user personas
   - Priority level (P0/P1/P2)

2. USER STORIES
   - Primary user stories (As a [user], I want [goal], so that [benefit])
   - Edge case user stories
   - Each story must be independently deliverable

3. ACCEPTANCE CRITERIA
   - Testable, specific conditions for "done"
   - Format: "Given [context], When [action], Then [outcome]"
   - Cover happy path, edge cases, and error states
   - Include performance requirements if applicable

4. DEPENDENCIES & CONSTRAINTS
   - Technical dependencies (APIs, packages, infrastructure)
   - Feature dependencies (what must exist first)
   - Known limitations or constraints
   - Security/compliance requirements

5. OUT OF SCOPE
   - Explicitly list what this feature will NOT do
   - Deferred items for future iterations

6. SUCCESS METRICS
   - How will we measure success?
   - Quantifiable KPIs
   - User behavior changes expected

7. TECHNICAL CONSIDERATIONS
   - Affected packages/modules (api, web, shared)
   - Database schema changes needed
   - API contracts required
   - Third-party integrations

8. UI/UX REQUIREMENTS (if applicable)
   - Key user flows
   - Mobile vs desktop considerations
   - Accessibility requirements

Output format: Clear markdown artifact suitable for:
- Feeding into QPLAN for technical planning
- Feeding into QUX for test scenario generation
- Handoff to engineering team
- Stakeholder review

Be concise but comprehensive. No vague statements.
````

## Project Structure

```
packages/
├── api/                    # Fastify API server
│   ├── src/
│   │   ├── publisher/      # Social media platform integrations
│   │   └── ...
│   └── test/               # Integration tests
├── web/                    # Next.js 15 (App Router)
├── shared/                 # Shared utilities (≥2 packages)
│   ├── social.ts           # Social media validations
│   └── db-types.override.ts
└── api-schema/             # TypeBox API contracts
```

# 1. Define the feature as Product Owner
> QPO: "Add LinkedIn post scheduling"

# 2. Review and iterate on product spec
> [Review artifact, ask clarifying questions]

# 3. Generate test scenarios as QA
> QUX: "Test scenarios for the LinkedIn scheduling feature defined above"

# 4. Plan technical implementation
> QPLAN: "Plan implementation for LinkedIn scheduling using the product spec and test scenarios above"

# 5. Implement with tests
> QCODE: "Implement the plan with TDD"

# 6. Verify quality
> QCHECK: "Review all changes against standards"

# 7. Commit changes
> QGIT: "Commit the LinkedIn scheduling feature"

## Anti-Patterns to Avoid

### ❌ Deep Nesting

### ✅ Early Returns
### ❌ Repeated Logic

### ❌ Boolean Flags

### ✅ Type-Safe Options
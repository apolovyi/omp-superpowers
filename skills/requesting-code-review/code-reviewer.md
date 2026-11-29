# Code Reviewer Prompt Template

Use one fresh reviewer for the integrated change, in either execution path. Apply review-policy.md (`skill://requesting-code-review/review-policy.md`); the reviewer's candidates do not authorize fixes.

On OMP use this dispatch shape; the agent reads this rubric and the shared policy itself. Its structured output schema governs the result. On other harnesses give a fresh reviewer the same inputs and result fields.

```json
{
  "context": "Read-only review of the integrated change; no inherited author history",
  "tasks": [{
    "name": "ReviewChange",
    "agent": "sdd-reviewer",
    "solutionSpace": "Inspect the supplied change and consuming contracts against the binding requirements",
    "task": "Checkout: [CHECKOUT]. Range: [BASE_SHA]..[HEAD_SHA]. Read the complete review package [PACKAGE_FILE], requirements [PLAN_OR_REQUIREMENTS], implementation/check evidence [REPORT_FILE] and relevant decisions [DECISION_RECORD]. Review focus: [REVIEW_FOCUS]. Check ALL changes and integration seams, not only previously unreviewed tasks. Return every candidate including requirements and verification gaps, with separate severity/confidence. Never fix or dispatch agents. Report missing inputs or incomplete scope explicitly."
  }]
}
```

## What to Check

- **Plan alignment:** required behavior present, no unrequested scope, justified deviations. A defect mandated by the plan is still a candidate.
- **Code quality:** correctness, error handling, type safety, clear responsibilities, edge cases and maintainability without premature abstraction.
- **Consuming contracts:** trace changed interfaces, values and formats to their callers; inspect integration seams and named security/concurrency/migration risks.
- **Test usefulness:** assess tests alongside the implementation, not just passing counts or coverage. Trace expected outcomes to requirements or consuming contracts independently of the code under test; look for shared assumptions, production helpers used as their own oracle and assertions that could stay green after a realistic defect. Check that tests exercise the real component: boundary fakes can be useful when the component's observable behavior and required interactions remain asserted; replacing the component itself or checking only configured mock behavior is not protection. Compare added tests' distinct defect-detection value with duplication, brittleness and maintenance cost; preserve useful contrasting cases rather than minimizing test count. Ground each finding in the behavior a test misses or the concrete redundant protection/cost, using the shared severity policy. Existing results must apply to the reviewed revision; missing proof of a concrete property is a verification candidate, not automatically a defect or a clean verdict.
- **Production readiness:** required migration/recovery behavior, compatibility and documentation for the changed interface.

The spec is a vision document, not an enumeration of every possible input. Where silent, judge the effect on a reasonable person using the software. A crash, data loss or boundary failure cannot be set aside merely because its trigger was omitted from the plan. Behaviors you decline to judge become identified candidates with the reason and missing evidence.

## Focused Test Review

Use this same reviewer capability for a focused test review when a substantial test rewrite or a demonstrated blind spot creates a named risk. Supply the relevant implementation, requirements, consumers and tests together. This is not a new agent or automatic stage; ordinary integrated review already owns test usefulness. Follow the shared conditional-review and attempt rules.

## Candidate Output

Return `status` (complete/incomplete), exact `reviewed_range`, `coverage`, `findings` and `reason`. Every finding has a stable ID, category (defect/requirement/verification), location, claim, evidence, effect, severity (low/medium/high) and separate confidence (low/medium/high). Use the shared policy's definitions, not a second severity rubric. Include low observations; the independent triager decides their disposition. A complete clean review explicitly has no findings and no unresolved gaps. Missing or truncated evidence never becomes a clean verdict.

## Read-Only Boundary

Read the complete supplied package with explicit page ranges. Inspect source and call sites in the named checkout, never a different worktree. Do not change files, index, HEAD or branch state, and do not dispatch subagents. On OMP the reviewer has no Bash; ask for a focused missing check rather than claiming to run it. Extension/MCP tools are not a way around the read-only contract. The controller checks scope and semantics even when the engine reports schema-valid output.

## Independent Triage Dispatch

Use a fresh `sdd-triager`, never a continuation of reviewer/implementer. Pass [CHECKOUT], [BASE_SHA]..[HEAD_SHA], [PACKAGE_FILE], [PLAN_OR_REQUIREMENTS], [REPORT_FILE] and the COMPLETE candidate list with stable IDs. Ask it to read the shared policy, inspect support independently, and return one judgment, severity, confidence, reason/evidence, action and focused verification per ID. An empty triage call is unnecessary only after a complete clean review. For all other results follow review-policy.md (`skill://requesting-code-review/review-policy.md`), including its repair and attempt caps.

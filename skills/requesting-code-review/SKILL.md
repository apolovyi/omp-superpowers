---
name: requesting-code-review
description: Use when completing tasks, implementing major features, or before merging to verify work meets requirements
---

# Requesting Code Review

Review the integrated change in a fresh context, then independently triage its candidates. Read review-policy.md (`skill://requesting-code-review/review-policy.md`) for the shared evidence, severity, action, decision-record and bounded-follow-up rules. Inline and delegated implementation use the same policy.

## When to Request Review

- Every completed integrated change needs review before completion/merge, including tasks that received no earlier review.
- Earlier task review is optional feedback when the plan identifies task risk or a concrete risk justifies it. It never replaces integrated review.
- Reuse the reviewer after a fix only for a named risk left unanswered by focused verification, not as a mandatory round.

## Dispatch and Decide

1. Record immutable base/head SHAs and the exact checkout. Use the whole change's base, not `HEAD~1` for a multi-commit change.
2. Generate the existing `subagent-driven-development/scripts/review-package` by its absolute path from the working tree; pass the printed package path, requirements/spec, check evidence, relevant decisions and review focus to a fresh reviewer using code-reviewer.md (`skill://requesting-code-review/code-reviewer.md`).
3. On OMP dispatch `sdd-reviewer`; the agent type carries its model and structured result contract. Read the full result at `agent://<id>` when previewed. Validate complete scope and range, required fields and evidence, not just schema validity. An incomplete/malformed review gets one repair/retry, then stops completion.
4. An explicit complete clean review needs no empty triage call. Otherwise send every candidate to a fresh `sdd-triager` with the same source/requirements and complete candidate list. Never filter by the reviewer's severity, or resume the reviewer as triager. Another model family is not required.
5. Validate one grounded decision per candidate ID. Unsupported → dismiss; low → record with no automatic fix; medium/high → gather evidence, then fix confirmed problems and verify with focused checks. Serious uncertainty calls for evidence, not a lower severity. Follow the policy's attempt cap and surface unresolved medium/high items rather than claiming clean.
6. Keep the compact per-finding decision record with actual verification outcomes. Report low, dismissed and unresolved outcomes without turning observations into a backlog.

When the harness has no subagent capability, use separate review and triage passes, record both as self-review/self-triage, and disclose that independence is unavailable. Never represent an author-only pass as an independent review; human acceptance is needed before merge.

## Common Rationalizations

| Excuse | Reality |
| --- | --- |
| "The reviewer called it low, so skip it" | Every candidate is independently triaged; severity can be understated. |
| "It says high, fix it now" | Labels do not establish support. Investigate and confirm before editing. |
| "It might be serious, but confidence is low" | Consequence and confidence are separate; gather the missing evidence. |
| "Just one more review round" | Follow-up needs a named unresolved risk and shares the policy's attempt budget. |
| "Schema valid means clean" | Scope, ID coverage, evidence and action consistency still need checking. |

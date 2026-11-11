# Severity-gated review policy

Use this policy for inline and delegated work: implement → review the integrated change → independently triage candidates → investigate medium/high → fix confirmed problems → focused verification. Agent types are capabilities, not a mandatory ladder of review rounds. This is an instruction-driven method, not an engine-enforced gate.

## Review coverage and evidence

One fresh reviewer checks the complete integrated base..head change against requirements, consuming call sites, tests and integration seams. Earlier task reviews are optional risk-driven feedback, not substitutes for integrated coverage. Pass the immutable review package, exact checkout/range, requirements, implementation report and relevant decisions; never pass the author's session history or conclusions to adopt.

Report every candidate, including low-severity observations, requirement/spec conflicts, missing requirements and verification gaps. Give each a stable ID, category, location, trigger, effect, evidence and separate severity/confidence. A requirement mandated by the plan can still be defective. Spec silence does not make a crash, data loss or other consequential behavior low severity. Check whether tests would fail for a plausible regression; a passing command alone does not establish coverage.

A complete review has read the whole package and checked the stated scope. Inaccessible/truncated packages, missing required inputs, interrupted reviews and malformed results are not clean reviews. Repair the input or result once and dispatch a fresh reviewer; a second failure stops completion and surfaces the gap. Never turn missing findings fields or unreviewed scope into an empty finding list.

A complete review with an explicit empty findings array and no unresolved gaps needs no empty triager call. Otherwise send ALL candidates to one fresh triager, including those the reviewer labeled low and any behavior it declined to judge. Convert a separately reported unresolved gap into an identified verification candidate first. Triage is independent of the implementer and reviewer: a new context with source evidence and the full candidate list, not a continuation of either agent. Another provider/model family is not required.

## Severity and confidence

Severity measures the consequence if the claim is true; confidence measures how well the evidence establishes it. Neither the reviewer's label, fix size, plan authorship nor a deadline determines severity.

| Severity | Effect if true | Examples |
| --- | --- | --- |
| low | Optional polish; no material correctness, safety or required-behavior failure | Extracting a magic string with no behavioral consequence; naming; broader coverage with no concrete missing behavior |
| medium | Bounded wrong behavior, unmet requirement or verification gap that prevents trusting a concrete required behavior | Duplicate items overcharged in a bounded batch; a required export missing; a regression check that never asserts the changed result |
| high | Security boundary failure, loss/corruption of valuable data, serious financial impact, broad outage or irreversible harm | Cross-tenant access; duplicate financial transfers; destructive migration without a recovery contract |

A missing requirement is graded by its effect, not automatically high or low. A verification gap inherits the consequence of the specific behavior left unverified; a generic request for more tests is not automatically medium. Confidence is high, medium or low and is recorded separately. Serious but uncertain claims retain their potential severity and prompt evidence gathering, not silent downgrading.

## Independent triage

For each candidate, inspect the cited source and relevant requirement or check. Record exactly one judgment per ID:

- **supported:** concrete evidence establishes the observation. Assign severity by effect.
- **unsupported:** the allegation is contradicted by inspected evidence, or has no concrete trigger/mechanism and no identified consequential evidence gap. Dismiss with the evidence/reason; no edits.
- **uncertain:** a plausible concrete failure or required property cannot yet be decided. Name the missing evidence and the smallest check that can settle it. Missing evidence is not proof of safety or proof of a defect.

Actions: unsupported → dismiss; supported/uncertain low → record briefly, no automatic fix or follow-up review; supported/uncertain medium/high → investigate. The triager recommends actions but never edits code or directs a clean verdict over unresolved evidence. It checks the reported test findings, not the entire test suite again; its judgment does not establish that the reviewer missed no test problems.

Validate both shape and meaning before acting: matching reviewed range; complete scope; every candidate ID exactly once; valid severity/confidence; reasons grounded in evidence; actions consistent with judgments. A schema-valid result can still contradict its evidence. Repair a malformed/incomplete triage once with a fresh triager; a second failure stops completion. The controller owns these checks; OMP's schema validation alone does not enforce them.

## Investigation, fixes and bounded follow-up

The controller gathers the named evidence for medium/high candidates before authorizing edits. Confirmed problems get focused fixes; disproven claims are dismissed with evidence. Preserve uncertainty explicitly if a focused investigation cannot settle it. In delegated execution, send one batch of confirmed problems to the implementer, not one fixer per finding. Inline execution fixes the same batch itself.

Each fix records task-relevant proof: reproduce the claimed failure, correct it and run the focused check that can falsify the fix. Reuse applicable existing gate results; repository-owned verification policy takes precedence over generic suite instructions. No automatic second review follows a passing focused proof. If a changed contract, integration seam or inconclusive proof leaves a named risk, reuse `sdd-reviewer` in a fresh context with the fix-range package, that risk and the prior candidates. Any new candidates, including low ones, receive independent triage under this same policy.

At most three investigation/fix attempts per change scope: attempts 1–2 use the implementer, attempt 3 uses a fresh escalation implementer (inline may request that capability). An attempt is an evidence-gathering/fix pass plus its focused verification; a justified follow-up review belongs to that attempt, not a reset. New findings and changed wording never reset the budget. Stop earlier when evidence is inaccessible or another attempt would repeat the same unresolved check. At the cap, stop autonomous work and surface unresolved medium/high items, their evidence and the needed decision; do not claim clean/mergeable or silently park a confirmed material defect. Low-only or unsupported results end immediately without consuming fix attempts.

## Compact decision record

Keep one row per candidate in the existing ledger or review record; update it with investigation and verification rather than copying rounds of prose:

`ID / finding → judgment, severity, confidence → evidence/reason → action → verification result (command + outcome, not run, or unresolved)`

Include the reviewed base/head and reviewer/triager identities once per record. Preserve dismissed, low, fixed and unresolved outcomes for the human partner. A clean result requires complete integrated review, valid triage when needed, and no unresolved medium/high candidates or missing required verification. Low findings can remain without describing them as fixed.

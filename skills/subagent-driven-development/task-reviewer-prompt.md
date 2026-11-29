# Early Task Feedback

Use the shared code-reviewer dispatch (`skill://requesting-code-review/code-reviewer.md`) only when a named task risk must be settled before dependent implementation. This is optional early feedback, not a mandatory per-task stage.

Fill the shared template with the task's immutable base/head review package, brief, implementation report, binding global constraints and absolute checkout. Run `bash scripts/review-package PLAN_FILE BASE HEAD` by its absolute path from the plan checkout; for an unmerged wave task use its branch tip SHA as head and its worktree as checkout. Read the full package with explicit page ranges.

Dispatch `sdd-reviewer` with the named risk as review focus. It uses the same candidate schema and review policy (`skill://requesting-code-review/review-policy.md`) as integrated review. Send ALL candidates to a fresh `sdd-triager`; low labels, requirement issues and verification gaps are not exemptions. Validate scope, range, ID coverage and semantic consistency before acting. Missing inputs or malformed results never mean clean.

Record the compact decisions in the existing ledger. Unsupported and low observations do not trigger edits. Investigate medium/high, fix confirmed problems and verify with focused checks. Reuse the reviewer only when proof leaves a named risk unresolved, within the policy's attempt cap. The whole integrated change still receives review after all tasks merge.

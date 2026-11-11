# Maintained Superpowers for OMP

This fork maintains Superpowers as the engineering method, with inline and delegated execution. Upstream updates are reviewed and promoted with an identified OMP release rather than adopted automatically.

## Baseline and maintained method

- Upstream: [LoneExile/omp-superpowers](https://github.com/LoneExile/omp-superpowers).
- Baseline release: `v7.0.2-omp.3`, commit `fad5b9e7ec578fbac11c7dbe1b251ceb1d7f19a9`.
- The approved severity-gated method replaces the fixed review ladder: one reviewer capability, one independent triager and a shared review policy (`skill://requesting-code-review/review-policy.md`).
- Both paths review the entire integrated change. All candidates, including low labels, requirement issues and verification gaps, are eligible for independent triage. Unsupported → dismiss; low → record; medium/high → investigate and fix confirmed problems with focused proof.
- Reviewer and triager explicitly opt into structured results. Scope, ID coverage, support and action consistency still require controller checks; this is instruction-driven, not an engine-enforced gate or sandbox.
- Dedicated re-review/final-review agents, duplicated routing and mandatory follow-up rounds are removed. Conditional inspection needs a named unresolved risk and shares the bounded investigation/fix budget.

Implementation/escalation, worktree isolation and unrelated skills remain intact. Workstation configuration maps the four capabilities to Sol subscription-only routing without metered fallback. Exact paired source/configuration identities and bounded deployment outcomes belong to the workstation record in [tenzo-mac-config](https://github.com/apolovyi/tenzo-mac-config/tree/main/omp). The separate assessment of model-written tests is not part of this method/deployment change.

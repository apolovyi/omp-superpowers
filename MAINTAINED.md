# Maintained Superpowers for OMP

This fork maintains Superpowers as the engineering method, with inline and delegated execution. Upstream updates are reviewed and promoted with an identified OMP release rather than adopted automatically.

## Baseline and maintained method

- Upstream: [LoneExile/omp-superpowers](https://github.com/LoneExile/omp-superpowers).
- The maintained branch incorporates stable `v7.0.2-omp.4` (`a6c4b113117b463c76b6c89a64d0b56bac46fa87`). The November evidence below was gathered on earlier revisions, not on this release.
- The approved severity-gated method replaces the fixed review ladder: one reviewer capability, one independent triager and a shared review policy (`skill://requesting-code-review/review-policy.md`).
- Both paths review the entire integrated change. All candidates, including low labels, requirement issues and verification gaps, are eligible for independent triage. Unsupported → dismiss; low → record; medium/high → investigate and fix confirmed problems with focused proof.
- Reviewer and triager explicitly opt into structured results. Scope, ID coverage, support and action consistency still require controller checks; this is instruction-driven, not an engine-enforced gate or sandbox.
- Dedicated re-review/final-review agents, duplicated routing and mandatory follow-up rounds are removed. Conditional inspection needs a named unresolved risk and shares the bounded investigation/fix budget.

## Bounded method evidence, 2026-11-11

`tests/review-policy/README.md` owns reproducible live scenarios; `tests/review-policy/evidence.json` retains selected native payloads/routing and explicitly labeled controller summaries, without credential/profile data.

The read-only pre-change baseline at `91d203d` forwarded all five adversarial candidates to one implementer. It demonstrated unwanted complete-list routing, not an actual bad edit. Candidate `874b53a` produced the independently justified decisions in five fresh triager samples; complete native payloads agree with preserved results. Inline and delegated runs obtained integrated review and triage, left style/unsupported findings unchanged, fixed tenant isolation and distinct-ID pricing with focused RED/GREEN evidence, and stopped honestly at an unavailable retry contract. Separate low-only, complete-clean and missing-package scenarios exercised no automatic fixer/follow-up, no empty triager, and the single bounded repair retry. The clean run's first failure was recorder-only; repaired extraction rechecked the same captured run. Later evaluator commits correct nested-dispatch observation and explicit package paths, not method outcomes.

Whole-change review plus independent triage found two medium contract defects. `2011dd9` binds integrated fixes to a fresh worker on the surviving plan checkout and reconciles both execution skills' continuous-execution wording with review-policy stops. A focused two-task live wave at that revision merged both real worktrees, removed their checkouts, then used a fresh integrated worker to fix the confirmed defects on the plan branch; an independent function oracle passed. Unavailable retry evidence still blocked a clean verdict. Four low review observations are recorded rather than automatically edited: additional mechanical sequencing assertions, controller-summary labeling, stale cost-comparison prose and literal README navigation.

Initial native extension checks passed 9/9; package membership passed; authored commits passed their hooks. Follow-up evaluation adds mechanical phase ordering, exact native-object preservation, malformed-result rejection, and native escalation/cap checkpoints after explicitly synthetic failed-attempt history. The workstation record owns the exact target outcomes and source pins. These remain bounded behavioral samples and focused proofs, not statistical effectiveness, semantic engine enforcement, three observed native failure cycles or a full upstream-suite result.

In `tenzo-mac-config`, `components/engineering/omp/config.yml` maps agents to roles and `environments/tenzo/engineering/models.yml` selects each role's model and effort. The existing reviewer now explicitly owns test usefulness: independently justified expectations, real-component behavior and appropriate boundary fakes, realistic defect detection, and distinct protection versus duplication/brittleness/maintenance cost. Focused test review uses the same capability only for a named risk; there is no new agent or mandatory stage. The triager checks reported candidates, not omissions. Bounded before/after samples are recorded separately by the workstation; baseline success is not relabeled as a fixed defect. General test-writing effectiveness remains unproven.

# Maintained Superpowers for OMP

This fork preserves Superpowers as the engineering method, including its inline and delegated execution paths. Upstream updates are reviewed and promoted with an identified OMP release rather than adopted automatically.

## Initial baseline and patch

- Upstream: [LoneExile/omp-superpowers](https://github.com/LoneExile/omp-superpowers).
- Release: `v7.0.2-omp.3`, commit `fad5b9e7ec578fbac11c7dbe1b251ceb1d7f19a9`.
- `sdd-reviewer` and `sdd-rereviewer` explicitly set `structured: true`, activating their existing result schemas even when native OMP's `task.structured` setting is off.
- Punctuation in those two agent prompts satisfies the local Markdown commit gate; the instructions and schema meanings are unchanged.

The workstation config maps all five SDD seats to the available frontier Codex subscription model, with medium effort for implementation and high effort for escalation and review. It does not rely on the upstream Anthropic model defaults or introduce metered fallback.

The exact paired source identities, configuration and compatibility outcome belong to the workstation deployment record in [tenzo-mac-config](https://github.com/apolovyi/tenzo-mac-config/tree/main/omp). Keep the skill method intact; detailed testing-method assessment remains separate from deployment acceptance and repository verification gates.

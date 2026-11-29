# Superpowers for OMP

The managed `omp` launcher loads the skills, agents and extension from the pinned `apolovyi/omp-superpowers` checkout. There is no separate plugin to install or upgrade. To refresh this fork from a stable upstream release, read `UPDATE-FORK.md`.

## Choosing an execution path

- **Inline** (`skills/executing-plans/SKILL.md`): the current session implements the plan in the selected checkout. The GitLab implementation stage uses this path.
- **Delegated** (`skills/subagent-driven-development/SKILL.md`): the parent dispatches implementation to `sdd-implementer` workers and integrates their commits. A confirmed fix belongs to a worker, not the parent. `sdd-escalation-implementer` handles escalations specified by the method.

Both paths review the integrated change. `sdd-reviewer` reports candidate findings; a fresh `sdd-triager` assesses every reported candidate. Neither edits the implementation. The shared policy in `skills/requesting-code-review/review-policy.md` defines which findings need investigation, what counts as proof of a fix and when to stop.

## Where to work

- Edit methods in `skills/`, role definitions in `agents/`, and OMP integration in `.pi/extensions/superpowers.ts`.
- `MAINTAINED.md` records what this fork carries and the limits of its behavioral evidence. `tests/review-policy/README.md` describes how to exercise a changed review path.
- `tenzo-mac-config` owns workstation settings, trust and workflow stage assignments. Do not duplicate model settings in this fork's operating instructions.

## License

MIT; see `LICENSE`. This fork is based on `LoneExile/omp-superpowers`, derived from `obra/superpowers`. It is not affiliated with obra or Prime Radiant.

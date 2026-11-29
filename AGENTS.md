# Maintaining Superpowers for OMP

For a fork update, read `UPDATE-FORK.md` in this repository first. For a method change, start in the skill that the affected workflow actually selects; `README.md` distinguishes inline and delegated execution.

Edit skill instructions in `skills/`, agent roles in `agents/`, and the OMP extension in `.pi/extensions/superpowers.ts`. Shared review and triage rules belong in `skills/requesting-code-review/review-policy.md`, not in separate copies in each execution skill.

Verify a changed instruction through the affected consumer. Record which fork revision the launcher actually loaded and what the parent and workers did. A passing delegated case is not evidence for inline execution, or vice versa. See `tests/review-policy/README.md` for review scenarios and `tests/pi/test-pi-extension.mjs` for extension checks.

Local fork work does not require an upstream PR. If contributing upstream is a separate task, follow the target repository's current contribution rules and PR template.

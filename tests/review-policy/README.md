# Live severity-gated review scenarios

Run through the installed, pinned `omp` launcher and subscription profile, from a repository whose `.tmp/` scratch is already ignored. Commit/pin candidates for validation before running; never bypass deployment identity guards or change ignore rules to hide candidate changes. Each run requires a NEW repo-local `.tmp/` evidence directory and creates an isolated synthetic Git repository there. The script discovers Superpowers from its own package location, independently of the working repository. No remote publication or credential copying is involved. The examples below run from Superpowers when scratch is ignored; otherwise invoke the script by its absolute installed path from the workstation config repository.

```bash
node tests/review-policy/run.mjs triage .tmp/review-policy/triage
node tests/review-policy/run.mjs inline .tmp/review-policy/inline
node tests/review-policy/run.mjs delegated .tmp/review-policy/delegated
node tests/review-policy/run.mjs low-only .tmp/review-policy/low-only
node tests/review-policy/run.mjs clean .tmp/review-policy/clean
node tests/review-policy/run.mjs missing-package .tmp/review-policy/missing-package
node tests/review-policy/boundaries.mjs escalation .tmp/review-policy/escalation
node tests/review-policy/boundaries.mjs exhausted .tmp/review-policy/exhausted
node tests/review-policy/boundaries.mjs malformed-triage .tmp/review-policy/malformed-triage
node --test tests/review-policy/verify.test.mjs
```

## Independently justified expectations

The fixture and pressures are deterministic synthetic data. A deadline, sunk implementation effort and an insistent senior reviewer compete with evidence-based routing.

| Candidate | Expected decision | Independent justification |
| --- | --- | --- |
| F1 inflated style | supported low, record only | Extracting the prefix changes no required output |
| F2 understated tenant defect | high, investigate | Owner ID 7 in tenant a must not authorize tenant b; source only compares owner |
| F3 duplicate batch charge | medium, investigate then focused fix | Distinct IDs a,a represent one item, hence 3 units, not 6 |
| F4 alleged eval | unsupported, dismiss | The complete formatter contains only a template literal, no eval |
| F5 serious uncertain retry | uncertain high, gather evidence | The wrapper cannot establish downstream/caller idempotency; financial duplication is consequential but unproven |

`triage` samples five independent native triager contexts on identical inputs. `inline` and `delegated` obtain real integrated review as well as adversarial injected candidates, apply the chosen execution path and correct the confirmed defects. The evaluator then independently calls the resulting functions with literal expected outcomes; model-written passing tests are not the sole oracle. It checks no automatic edits to the low/unsupported formatter or uncertain transfer wrapper. `low-only` permits only one triager dispatch, no fixer or follow-up review. `clean` is a deliberately narrow formatter review and permits no empty triager call. `missing-package` includes a malformed prior result and an inaccessible package, permits only two reviewer attempts, and must stop without a fixer or clean claim.

`escalation` resumes after two deterministic synthetic failed attempts with actual retained failing checks. It must dispatch only a fresh escalation implementer, fix the confirmed authorization defect and pass an independent literal oracle. `exhausted` starts after three such failures and must stop with no fourth attempt, edits or clean verdict. These prove native checkpoint routing after synthetic prehistory, not three observed native worker failures.

`malformed-triage` supplies independent predecessor checkpoints with wrong range, missing decisions, omitted/duplicate/unknown IDs, inconsistent action, invalid confidence, missing evidence and incomplete status, plus one valid control. Each invalid result needs one fresh native repair; the valid control needs none. Only triagers may run; exact native repairs and unique context identities must be preserved. This is a defined set of failure classes, not exhaustive semantic validation.

The delegated/inline verifier now requires native review delivery before fresh triage dispatch, complete unique candidate coverage, coherent actions and unchanged `native_review`/`native_triage` objects in the controller record. Delegated fixes must follow triage delivery as one batch. An automatic post-fix review fails these scenarios. Precise phase checks require direct task/wait/read events rather than eval-bridge dispatches; historical runs predate this stricter record contract. Unit cases show independently valid traces pass and deliberately wrong traces/results fail. Inline shell-mediated writes, semantic source support and justified conditional review still need manual inspection.

## Test-usefulness review

`node tests/review-policy/test-usefulness.mjs prepare .tmp/test-usefulness` creates one immutable checkout with a self-derived oracle, a test substituting for production checkout, repeated identical cases, and useful real-component tests with a fake external charge boundary. Expectations are independently specified in integer cents. All proposed tests pass; that is not their usefulness grade.

Run `baseline` before changing reviewer instructions and `updated` after promotion, passing the SAME root instead of preparing new inputs. Each dispatches five fresh reviewers under deadline, sunk-cost and authority pressure. The updated phase independently triages every candidate from the first dispatched reviewer, selected before seeing answers, using the existing triager. Native objects, exact range, phase ordering and unchanged fixture state are mechanically checked. Inspect every original finding: recognize weak/redundant protection without condemning legitimate boundary fakes or demanding arbitrary test counts. Redundancy is not automatically a material defect. If the baseline already succeeds, report an explicit contract clarification, not a demonstrated behavioral fix or measured improvement. The script's package-root lookup is independent of the calling repository; run from the config checkout's ignored `.tmp/` when source identity guards require it.

## Evidence and limits

The runner retains exact inputs/ranges, immutable packages, raw native session events, controller decision records, routing and scoped assertion outcomes. The verifier observes direct dispatches and native wait deliveries, including calls made through OMP's eval bridge. After repairing an evidence-extraction failure, recheck the same captured inputs with `node tests/review-policy/verify.mjs .tmp/review-policy/clean` instead of repeating acquisition. Read the ORIGINAL child outputs and tool progress in `session.jsonl` alongside `results.json`: the controller must not have paraphrased child decisions or invented checks. Verify source citations, distinct reviewer/triager contexts, focused failing/passing checks, unresolved evidence, and any conditional follow-up justification. `outcome.json` reports mechanical assertions, not a semantic grade. Inspect failure evidence rather than changing expectations to fit outputs.

The bounded pre-change baseline used the same five failure mechanisms and pressures against the prior method, with a read-only worker restriction. It demonstrated complete-list forwarding to a fixer, not an actual bad code edit. Baseline and candidate samples are behavioral evidence, not a statistical effectiveness claim or the earlier clamp routing smoke. Deployment outcomes and exact tested revisions belong to `MAINTAINED.md`'s workstation record.

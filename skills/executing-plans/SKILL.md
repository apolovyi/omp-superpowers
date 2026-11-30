---
name: executing-plans
description: Use when executing an implementation plan in the current session as the implementer yourself, your human partner approved inline execution, or no subagent tool is available
---

# Executing Plans

Execute the plan yourself, task by task, in this session: no implementer
subagent per task, no reviewer per task. One fresh-context review of the
whole integrated change at the end, followed by independent candidate triage under the shared review policy (`skill://requesting-code-review/review-policy.md`).

**Why inline:** Subagent-driven development pays for a fresh implementer
on every task and a fresh reviewer on each high-risk one, each re-reading the codebase from zero.
Inline execution pays for one context (yours) plus one reviewer at the end.
What it gives up is a fresh context per task and a second pair of eyes per
task. This skill keeps what those two things bought, by other means: the
brief is the spec, the ledger is your memory, TDD is the per-task gate, and
the reviewer checks the integrated change and an independent triager judges all candidates before any fixes.

**Core principle:** The plan already did the thinking. Execute it exactly,
prove each step with a test you watched fail and then pass, and leave a
record that survives your own forgetting.

**Narration:** between tool calls, narrate at most one short line, the
ledger and the tool results carry the record.

**Continuous execution:** Do not pause to check in with your human partner
between tasks. They approved inline execution to spend less, not to answer
"should I continue?" after every task. Execute all tasks from the plan
without stopping.

**Rulings, not stalls.** Conflicts, ambiguities, plan defects, decide them.
The spec is the binding authority, the plan is its argument, and your
judgment settles what neither answers. Record every decision in the ledger
as `Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep
going. Deviating from the plan without a ledgered ruling is a decision made
in secret.

Four authorization boundaries require asking: an irreversible or destructive
operation; a security-sensitive action; a side effect outside this worktree
that norms say you ask about first (a merge, a push to a shared branch, a
publish); and a plan so broken that every path forward is a guess. For
those, stop and ask. The shared review policy separately stops completion for inaccessible deciding evidence, repeated malformed/incomplete results or exhausted attempts, including early feedback. Surface the unresolved gap; a ruling does not override that boundary.

**On omp in vibe mode** (your tools include `vibe_spawn` but not `task`)
you are the director, and you cannot execute the plan "yourself": you have
no `bash`, `edit` or `write`. Hand the whole run to ONE `good` worker. It
executes the plan, including the final review it dispatches to
`sdd-reviewer` through its own `task` tool, followed by fresh `sdd-triager` when candidates exist. Its brief tells it to
`read skill://executing-plans` and execute `<plan>` in `<worktree>`, and
gives two rules. First, run every test, build and script the skill calls
for: the brief must say so explicitly, because an omp 18.4.12 worker skips
checks unless its assignment explicitly instructs them. Second, when the
skill says to stop and ask your human partner, end the turn with the
question. The worker has no `todo`, so the ledger is its record. You keep
the todo list from its ledger (`<workspace>/progress.md`): each time you
read it, mark every new `Task <N>: complete` line done before you wait
again. Take its questions to your human partner and `vibe_send` the
answers. The worktree and budget limits are in "Vibe mode" in
`skill://using-superpowers/references/pi-tools.md`.

## Workflow-selected implementation

A coordinator may delegate implementation or revision of an agreed ticket with an exact published design revision and an isolated checkout. This entry is not a claim of human plan approval. Use the published proposal and the coordinator's `assignedBase` from the assignment context. Stop if the design revision or `assignedBase` is missing, or if the starting `HEAD` differs from `assignedBase`. The ticket base and comment anchor commits describe where the inputs came from; they do not select the execution or review baseline.

Derive the task plan from the proposal in the candidate's local ledger and use the supplied checkout. For a revision, address the correction brief and original comments within that proposal. Follow the TDD, integrated review and triage procedure below. In this entry, the final whole-branch review means all changes in `assignedBase..candidateHead`. Build the review package for that range and use the same exact base and head for the integrated reviewer and any triager. If a fix needs follow-up review, keep `assignedBase` and use the new candidate head. Read surrounding code as needed without substituting the ticket base for the assigned range.

If the selected design cannot satisfy the ticket, return the contradiction to the coordinator instead of changing the agreed behavior. Report the actual reviewed base and head, test evidence and unresolved findings. Publication, independent CI, merge and deployment remain outside this assignment.

## When to Use

- You have a plan from superpowers:writing-plans and your human partner
  approved inline (Native) execution at the handoff.
- Your harness has no subagent tool (see the per-platform references in
  `skills/using-superpowers/references/`). Never fabricate a dispatch; run
  the plan here.
- Tasks are mostly independent, the same precondition as
  superpowers:subagent-driven-development.

Inline and delegated execution share integrated review coverage, independent triage and severity-gated investigation. Choose delegation when fresh implementation contexts or parallel work improve the task; a plan's review marks identify risk focus, not a mandatory ladder. The ledger keeps long inline execution recoverable.

## The Process

```dot
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "task-start: brief + BASE; read the brief" [shape=box];
        "Work the steps in order: TDD, run every verification, read every output" [shape=box];
        "Step output matches plan's Expected?" [shape=diamond];
        "Plan wrong? Rule and ledger. Code wrong? systematic-debugging" [shape=box];
        "Commit as the plan's commit steps say" [shape=box];
        "Completion contract met?" [shape=diamond];
        "task-done: run tests, ledger the result; mark todo complete" [shape=box];
    }

    "Setup: worktree, workspace + ledger, read plan + spec, pre-flight scan" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Final whole-branch review (fresh reviewer if you have one)" [shape=box];
    "Fresh triager for ALL candidates; medium/high → investigate; low/unsupported → record" [shape=box];
    "Final review clean: delete this plan's workspace" [shape=box];
    "Use superpowers:finishing-a-development-branch" [shape=box style=filled fillcolor=lightgreen];

    "Setup: worktree, workspace + ledger, read plan + spec, pre-flight scan" -> "task-start: brief + BASE; read the brief";
    "task-start: brief + BASE; read the brief" -> "Work the steps in order: TDD, run every verification, read every output";
    "Work the steps in order: TDD, run every verification, read every output" -> "Step output matches plan's Expected?";
    "Step output matches plan's Expected?" -> "Plan wrong? Rule and ledger. Code wrong? systematic-debugging" [label="no"];
    "Plan wrong? Rule and ledger. Code wrong? systematic-debugging" -> "Work the steps in order: TDD, run every verification, read every output";
    "Step output matches plan's Expected?" -> "Commit as the plan's commit steps say" [label="yes, last step"];
    "Commit as the plan's commit steps say" -> "Completion contract met?";
    "Completion contract met?" -> "Work the steps in order: TDD, run every verification, read every output" [label="no - finish the task"];
    "Completion contract met?" -> "task-done: run tests, ledger the result; mark todo complete" [label="yes"];
    "task-done: run tests, ledger the result; mark todo complete" -> "More tasks remain?";
    "More tasks remain?" -> "task-start: brief + BASE; read the brief" [label="yes"];
    "More tasks remain?" -> "Final whole-branch review (fresh reviewer if you have one)" [label="no"];
    "Final whole-branch review (fresh reviewer if you have one)" -> "Fresh triager for ALL candidates; medium/high → investigate; low/unsupported → record";
    "Fresh triager for ALL candidates; medium/high → investigate; low/unsupported → record" -> "Final review clean: delete this plan's workspace" [label="confirmed fixes verified; no unresolved medium/high"];
    "Final review clean: delete this plan's workspace" -> "Use superpowers:finishing-a-development-branch";
}
```

## Setup

Ensure the work happens in an isolated workspace. If the plan's approval
named a new branch in this checkout (writing-plans' default), that approval
was your human partner's answer to superpowers:using-git-worktrees' consent
question: work in place, with no worktree. With a ledger for this plan
(below), `git switch` to the branch its `Setup:` line names and resume.
On a first run, run `git status --porcelain`: a change to a tracked file,
or anything staged, goes back to your human partner to commit or stash
first, since your commits and tests would include it; untracked files may
stay, and stay out of every commit. If a branch with the approved name
already exists, ask, or name another. Then `git switch -c <branch>`, run
using-git-worktrees' Step 2 (project setup) and Step 3 (baseline tests)
here, and, once the ledger exists, ledger `Setup: branch <branch> in this
checkout; untracked before start: <paths | none>`. Commit your own files
by path, never with `-a` or `-A`. Otherwise use
superpowers:using-git-worktrees to create a worktree or verify the
existing one. Never start implementation on a main/master branch without
your human partner's explicit consent.

Conversation memory does not survive compaction. An inline executor that
loses its place re-implements tasks whose commits already exist, the same
failure as a controller re-dispatching them, paid for in your own context.
Track progress in a ledger file, not only in todos. Harness todos are a
live view; the ledger is the record.

The workspace and ledger are shared with superpowers:subagent-driven-development
— same directory, same format, so a plan can change executors mid-flight
and the new one resumes from the same ledger.

- Each plan owns a workspace: at skill start, run
  `skills/subagent-driven-development/scripts/sdd-workspace PLAN_FILE` by its
  absolute path, from the working tree you're executing in, it
  prints the plan's git-ignored directory
  (`<repo-root>/.superpowers/sdd/<plan-basename>/`), home to every
  artifact for THIS plan: ledger, briefs, review packages. Another plan's
  directory is never yours to read or write.
- Check for this plan's ledger at `<workspace>/progress.md`. If its first
  line names your plan file, tasks with a `Task <N>: complete` line are
  DONE, do not redo them; resume at the first task without one. Their
  commits exist in git even when your context no longer remembers making
  them: after compaction, trust the ledger and `git log` over your own
  recollection. A ledger whose first line names a different plan file is
  another plan's progress: leave it and start your own, fresh. A wave task
  (its `dispatched` line names a worktree) with no `merged` or `complete`
  line after it is still open in its worktree: finish it under
  subagent-driven-development's resume rules and Complete the task before
  continuing here. Finished waves need nothing.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch);
  if that happens, recover from `git log`.
- **On omp, resolve the scripts directories first.** The relative paths in
  this skill (`scripts/task-start`, `skills/subagent-driven-development/scripts/…`)
  do not resolve from the repo root, so each script runs by its absolute path,
  and `omp read skill://…` lists the files but gives no filesystem path. Once,
  before the first script, run
  `realpath skill://executing-plans/scripts` and
  `realpath skill://subagent-driven-development/scripts` in the `bash` tool
  and add the printed paths to the ledger, after the identity line, as
  `Executing-plans scripts: <dir>` and `SDD scripts: <dir>`. omp's shell
  resolves `skill://` paths itself (its builtins and in-process coreutils,
  `realpath` and `ls` among them), but an external program gets the literal
  URL, and an extension can turn a command into one: RTK rewrites `ls` into
  `rtk ls`. Use the printed paths everywhere else. Ledger lines are found by
  their prefix, never by position. This ledger is shared with
  subagent-driven-development, which writes only `SDD scripts:`: add
  whichever of the two lines it lacks. Then run each script by its
  absolute path, `bash <dir>/<name>`, from the working tree you're executing
  in (the scripts act on its repository, as git does): `task-start` and
  `task-done` from the executing-plans directory, `sdd-workspace` and
  `review-package` from the SDD one. The invocation lines in this skill
  stay as upstream wrote them.

Read the plan once, note its context and Global Constraints, and create a
todo per task. If the plan names a Spec, read that too: the spec is the
authority the plan argues from, and conflicts inside the plan resolve
against it. A plan with no reachable spec gets a ledger note saying so —
rulings made without one are provisional.

**REQUIRED SUB-SKILL:** load superpowers:test-driven-development now,
before Task 1. It governs every step of every task below; a plan whose
steps already say "write the failing test first" does not exempt you
from reading it.

Before Task 1, scan the plan for conflicts between tasks. The plan's
Interfaces blocks tell you where to look: for every task that consumes
what an earlier task produces, one ledger row, the two tasks, what one
produces against what the other consumes, and what you found. Tasks that
share nothing get no row; a plan whose tasks share nothing gets the single
line `Pre-flight: no shared interfaces`. Rule on each conflict a row
surfaces with the spec as the binding authority, record the ruling beside
its row, and start Task 1. Each task's own text is checked when you read
its brief, not here.

## The Task Loop

Everything you print, and every tool result, stays resident in your
context for the rest of the session. Redirect long test output to a file
in the workspace and read its tail; read a brief, not the whole plan.

### 1. Take the task

- Run this skill's `scripts/task-start PLAN_FILE N` by its absolute path,
  from the working tree you're executing in. It prints the brief
  path and BASE (the commit the task's range is cut from) in one call.
  Read the brief for every task, including ones you remember from setup:
  what you remember is a summary, the brief has the exact values,
  signatures, and test cases.
- Mark the task's todo in_progress.

Every tool call is a turn that re-reads your whole context. Bookkeeping
rides along with work, a ledger append in the same call as the commit,
never in a call of its own.

### 2. Work the steps

The plan's steps are already in RED-GREEN order; follow them in that
order under superpowers:test-driven-development, loaded at setup. A test
step's code is written first and run first. Watching it fail is a step,
not a formality, a test that passes before the implementation exists is
a finding about the test.

Every step that runs a command has an `Expected:` line. Run the command,
read its output, and compare. Three outcomes:

- **Matches.** Next step.
- **The code is wrong.** Use superpowers:systematic-debugging. Find the
  cause; never patch the symptom to make the step's output match.
- **The plan is wrong**, a step contradicts the spec, an interface from an
  earlier task doesn't match what this task consumes, a command that
  cannot work. Rule on the smallest change that satisfies the spec, ledger
  it as `Task <N>: Ruling: <finding> — <what you decided and why>`, and
  continue. The ruling is carried, not remembered: later tasks that touch
  the same interface read it from the ledger.

Commit as the plan's commit steps say. A task that spans several commits
is fine; BASE is what the review range is cut from, never `HEAD~1`.

### 3. The completion contract

Before a task's ledger line, all of the following are true, with evidence
in this session, not inferred from the diff looking right:

- Every test the brief names exists and ran in this task, and you read
  the output.
- The final test run for the task passed, `task-done` is that run, and
  it writes the command and result into the ledger line.
- Every `Expected:` line in the brief was compared against real output.
- Every deviation from the brief has a `Ruling:` line in the ledger.

**REQUIRED SUB-SKILL:** superpowers:verification-before-completion governs
the claim. If any item is missing, the task is not complete: finish it.

### 4. Complete the task

Run this skill's `scripts/task-done PLAN_FILE N BASE -- <test command>`
by its absolute path, from the working tree you're executing in, with the test command the brief names for the whole task. It runs the
tests, keeps the full output in the workspace, prints the tail, and, only
if they pass, appends the completion line to the ledger:

`Task <N>: complete (commits <base7>..<head7>, tests: <command> → <result>)`

A failing run records nothing; the task is not complete. When it records,
mark the todo complete and take the next task.

## Integrated Review and Triage

Run `skills/subagent-driven-development/scripts/review-package PLAN_FILE MERGE_BASE HEAD` by its absolute path from the working tree you're executing in. MERGE_BASE is the immutable commit before this plan. Use requesting-code-review (`skill://requesting-code-review/SKILL.md`) and its dispatch template with the printed package, exact checkout/range, plan/spec, report/check evidence, Review Focus and relevant ledger decisions.

**With a subagent tool:** dispatch a fresh `sdd-reviewer` on OMP, not the bundled `reviewer` or `task`. Its agent type carries model/effort and the structured output contract. It checks every task and consuming seam in the integrated change, including plan-marked risk focus. Read its full result at `agent://<id>` when previewed. The agent starts in the session's checkout: pass the exact absolute checkout when the plan is elsewhere, never let it inspect another worktree.

Apply review-policy.md (`skill://requesting-code-review/review-policy.md`), the same policy as delegated execution. Validate complete scope, exact range and evidence. A complete explicit empty findings list with no unresolved gaps needs no triage call. Otherwise send ALL candidates, even low labels, requirement issues and verification gaps, to a fresh `sdd-triager` with the same package and requirements. Never replace independent triage with your own regrading. Incomplete/malformed results get one repair/retry, then stop completion.

Unsupported → dismiss with evidence; low → record briefly, no automatic fix or follow-up review; medium/high → gather the deciding evidence, then fix confirmed problems yourself. Serious but uncertain claims retain potential severity and need evidence, not silent downgrading. Reproduce each confirmed failure and run the focused check that can falsify its fix; reuse applicable repository-owned gate results. Record actual commands/outcomes, not imagined verification.

No second review is automatic. Reuse `sdd-reviewer` in a fresh context only for a named risk left unanswered by focused proof; any new candidates receive independent triage. The shared policy caps investigation/fix attempts at three for the scope, without resetting for new findings. On attempt 3 use a fresh escalation capability when available; unresolved medium/high or inaccessible deciding evidence stops completion and reaches the human partner.

**Without subagent capability:** perform separate review and triage passes against the package, label them self-review/self-triage in the record and final message, and disclose that independence is unavailable. Human acceptance is required before merge; do not claim an author-only pass was independent.

Keep the shared policy's compact per-candidate decision record with base/head, reviewer/triager identities, judgment/severity/confidence, evidence/reason, action and actual verification result. Preserve low, dismissed and unresolved outcomes for the human partner.

## Finish

Before you delete anything, collect every ledger line containing
`Ruling:` into your final message under "Rulings I made", in the order you
made them, each with what it costs if wrong, and every recorded low-severity observation under "Recorded lows". Both lists are exhaustive. Your final
message is the only place the decisions you took on your human partner's
behalf, and the findings you chose not to act on, reach them.

Preserve the compact decision record and report every candidate's disposition before cleanup. When integrated review/triage is complete, confirmed fixes are committed and no medium/high or required verification remains unresolved, remove only this plan's disposable workspace. Sibling directories belong to other plans; leave them alone.

Use superpowers:finishing-a-development-branch.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I remember what Task N says" | You remember a summary. The brief has the exact values. Read it. |
| "The plan's code is right, skip watching the test fail" | A test you never saw fail proves nothing. It is one step. Run it. |
| "I'll run the full suite at the end instead of per step" | Per-step runs are how you learn which step broke it. The end-of-task run is the contract, not a substitute. |
| "The plan is wrong here, I'll just do the right thing" | Do the right thing and ledger the ruling. Unledgered deviation is a decision made in secret. |
| "I'll write the ledger lines after a few tasks" | Compaction does not wait for a convenient moment. One line per task, in the same message as the commit. |
| "Let me check in before the next task" | They chose inline to spend less. Progress prompts spend their time instead. Honor authorization boundaries and bounded review-policy stops. |
| "I read my own diff carefully; the final reviewer is redundant" | Same author, same blind spots. The reviewer is the only fresh context this run buys. |
| "Tests should pass, the change was trivial" | "Should" is not evidence. The contract requires the command and its output. |
| "Subagents are slow and expensive, I'll skip the final review too" | Inline already removed the per-task reviewers. One review of the whole branch is the floor, not the ceiling. |
| "The reviewer said low, so omit it" | Send every candidate to independent triage; labels can understate consequential behavior. |
| "The fix is obvious, no need for a failing test first" | The failing test is the only proof the finding was real and is now gone. Without it you have a diff and a hope. |
| "I'll fix the lows too while I'm in there" | Record lows without automatic edits; investigate only medium/high, then fix confirmed problems. |

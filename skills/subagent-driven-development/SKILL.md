---
name: subagent-driven-development
description: Use when executing implementation plans with independent tasks in the current session
---

# Subagent-Driven Development

Execute a plan with fresh implementers and parallel worktree waves. Review the complete integrated change with one reviewer capability, independently triage all candidates, then investigate medium/high and fix confirmed problems. Read the shared review policy (`skill://requesting-code-review/review-policy.md`); it also governs inline execution.

**Why subagents:** You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history, you construct exactly what they need. This also preserves your own context for coordination work.

**Core principle:** Isolated implementation contexts, integrated review coverage and evidence-based triage; no mandatory review ladder.

**Narration:** between tool calls, narrate at most one short line, the
ledger and the tool results carry the record.

**Continuous execution:** Do not pause to check in with your human partner between tasks. Execute all tasks from the plan without stopping. The only reasons to stop are the four named below, or all tasks complete. "Should I continue?" prompts and progress summaries waste their time, they asked you to execute the plan, so execute it.

**Rulings, not stalls.** A running plan does not wait on a human. Conflicts,
ambiguities, plan defects, a cap you would have asked to exceed, decide
them. The spec is the binding authority, the plan is its argument, and your
judgment settles what neither answers. Record every decision in the ledger as
`Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep
going. A wrong ruling costs rework your human partner can see and undo; a
session parked on a question costs their whole day and buys nothing.

Four things stop you, and only these: an irreversible or destructive
operation; a security-sensitive action; a side effect outside this worktree
that norms say you ask about first (a merge, a push to a shared branch, a
publish); and a plan so broken that every path forward is a guess. For those,
stop and ask. This skill's own wave merges into the plan branch, and the task
worktrees it creates and removes, are not among them. It adds two stops of
its own: a wave task that still will not merge after its rounds (`merge
stuck`), and a wave suite still red after its one fix.

**On omp in vibe mode** (your tools include `vibe_spawn` but not `task`)
you are the director, and this loop cannot run in your session: you have
no `task` or `bash`, and the `fast` and `good` workers are not SDD seats.
Hand the whole run to ONE `good` worker. Its brief tells it to
`read skill://subagent-driven-development` and execute `<plan>` as the
controller in `<worktree>`, and gives two rules. First, run every test,
build and script the skill calls for: the brief must say so explicitly,
because an omp 18.4.12 worker skips checks unless its assignment
explicitly instructs them. Second, when the skill says to stop and ask
your human partner, end the turn with the question. The worker has no
`todo`, so the ledger is its record. It dispatches the `sdd-*` seats
through its own `task` tool. You keep the todo list from its ledger
(`<workspace>/progress.md`): each time you read it, mark every new
`Task <N>: complete` line done before you wait again. Take its questions to
your human partner and `vibe_send` the answers. The worktree and budget
limits are in "Vibe mode" in
`skill://using-superpowers/references/pi-tools.md`.

## When to Use

```dot
digraph when_to_use {
    "Have implementation plan?" [shape=diamond];
    "Tasks mostly independent?" [shape=diamond];
    "Inline approved at the handoff, or no subagent tool?" [shape=diamond];
    "subagent-driven-development" [shape=box];
    "executing-plans" [shape=box];
    "Manual execution or brainstorm first" [shape=box];

    "Have implementation plan?" -> "Tasks mostly independent?" [label="yes"];
    "Have implementation plan?" -> "Manual execution or brainstorm first" [label="no"];
    "Tasks mostly independent?" -> "Inline approved at the handoff, or no subagent tool?" [label="yes"];
    "Tasks mostly independent?" -> "Manual execution or brainstorm first" [label="no - tightly coupled"];
    "Inline approved at the handoff, or no subagent tool?" -> "executing-plans" [label="yes"];
    "Inline approved at the handoff, or no subagent tool?" -> "subagent-driven-development" [label="no"];
}
```

**vs. Executing Plans (inline):**
- Fresh subagent per task (no context pollution) instead of one context doing every task
- Independent tasks run in parallel; inline runs every task in turn
- Both paths review the whole integrated change and independently triage candidates under the same policy
- Delegation adds fresh implementer contexts; optional early task feedback needs a named risk
- Both run in this session, share the same plan workspace and ledger, and never pause between tasks

## The Process

1. Read the plan/spec, resume the ledger and form independent implementation waves.
2. Implement and verify tasks in their assigned checkouts; merge each wave with its integration checks.
3. Review the whole integrated base..head change with `sdd-reviewer`, including every task and seam. Earlier feedback never removes this coverage.
4. Send all candidates to a fresh `sdd-triager`. Unsupported → dismiss; low → record; medium/high → investigate and fix confirmed problems.
5. Verify fixes with focused checks. Reuse the reviewer only for a named unresolved risk. The shared policy bounds repair retries and investigation/fix attempts; unresolved medium/high stops completion.
6. Preserve the decision record, then use superpowers:finishing-a-development-branch.

## Setup

Ensure the work happens in an isolated workspace. If the plan's approval
named a new branch in this checkout (writing-plans' default), that approval
was your human partner's answer to superpowers:using-git-worktrees' consent
question: work in place, with no worktree and no `/move`.

- **A ledger for this plan exists** (below): `git switch` to the branch its
  `Setup:` line names, and resume from the ledger. Run nothing else here.
- **First run:** run `git status --porcelain`. If it lists a change to a
  tracked file, or anything staged, ask your human partner to commit or
  stash it first: a run in place commits from this index and tests this
  working tree, so their uncommitted work would land in task commits and in
  every test result. Untracked files may stay; note them, and they stay out
  of every commit. If a branch with the approved name already exists, ask,
  or name another. Then `git switch -c <branch>`, run
  using-git-worktrees' Step 2 (project setup) and Step 3 (baseline tests)
  here, and, once the ledger exists, ledger `Setup: branch <branch> in this
  checkout; untracked before start: <paths | none>`.

Otherwise use superpowers:using-git-worktrees to create a worktree or
verify the existing one. Never start implementation on a main/master branch
without your human partner's explicit consent.

**On omp, a session worktree needs `/move` before you dispatch.** A
subagent starts in the session's cwd (the `task` tool has no `cwd`
argument), so after `omp worktree add` every SDD subagent still works in the
ORIGINAL checkout until your human partner runs `/move <path>`. Get `/move`
first. If you cannot, put the worktree's absolute path in every dispatch and
tell the subagent to use absolute paths and the `bash` tool's `cwd`
parameter throughout.

Conversation memory does not survive compaction. In real sessions,
controllers that lost their place have re-dispatched entire completed task
sequences, the single most expensive failure observed. Track progress in
a ledger file, not only in todos.

- Each plan owns a workspace: at skill start, run this skill's
  `bash scripts/sdd-workspace PLAN_FILE` by its absolute path, from the
  working tree you're executing in, it prints the plan's git-ignored
  directory (under `<repo-root>/.superpowers/sdd/`), home to
  every artifact for THIS plan: ledger, briefs, reports, review packages.
  Another plan's directory is never yours to read or write.
- **On omp, resolve the scripts directory first.** `bash scripts/<name>`
  fails from the repo root ("No such file or directory"), and `omp read
  skill://…` lists the files but gives no filesystem path. Once, before the
  first script, run `realpath skill://subagent-driven-development/scripts` in
  the `bash` tool and add the printed path to the ledger, after the identity
  line, as `SDD scripts: <dir>`. omp's shell resolves `skill://` paths itself
  (its builtins and in-process coreutils, `realpath` and `ls` among them),
  but an external program gets the literal URL, and an extension can turn a
  command into one: RTK rewrites `ls` into `rtk ls`. Use the printed path
  everywhere else.
  Ledger lines are found by their prefix, never by position: another
  executor sharing this ledger (executing-plans) adds its own `… scripts:`
  line, and each executor adds the one it lacks. Then run every
  `bash scripts/<name>` in this skill as `bash <dir>/<name>`, with the
  working directory at the repo root, the scripts call `git rev-parse`.
  The invocation lines in this skill stay as upstream wrote them.
- Check for this plan's ledger at `<workspace>/progress.md`. If its first
  line names your plan file, first find wave tasks that merged before the
  ledger caught up: for every wave task whose branch still exists and that
  has no `merged` line, whatever its last line, the merge happened when the
  branch has commits past its BASE (`git rev-list --count <BASE>..<branch>`
  is 1 or more) AND its tip is an ancestor of the plan branch (`git
  merge-base --is-ancestor <branch> HEAD`); ledger `merged` for it. A
  branch with no commits past BASE also passes the ancestor test; it is an
  unstarted or lost task, never a merged one. Then take each task by its
  last ledger line:
  - `complete`: DONE, do not re-dispatch it; resume at the first task
    without one.
  - `merged`: clean up its worktree and branch (Complete the task) and
    write its `complete` line.
  - `dispatched` or `re-dispatched`: mid-implementation. Check `git log`
    from its BASE (on its task branch, for a wave task whose line names a
    worktree) and read `agent://<id>` before you dispatch anything.
  - `fix attempt` or `rebased`: read `agent://<id>` first and wait for active work. Resume from the recorded evidence and focused verification, not an automatic review dispatch. Investigation/fix and rebase attempts share the task's three-attempt budget; new findings do not reset it. At the cap, unresolved medium/high or failed integration stops completion.
  - `review at integration — <focus>`: with no `dispatched` line before it, the task has not started; after one, finish its covering checks and integration before whole-change review. Resume any recorded early feedback or triage from its actual decision record, not by restarting review rounds.
  - `merge stuck`: the run is stopped; wait for your human partner.
  - A worktree that exists for a task with no `dispatched` line is reused,
    not added again, and gets the install step and its check again
    (Dispatch the implementer).

  Then check the plan checkout. A merge in progress (`git rev-parse -q
  --verify MERGE_HEAD` prints a commit) was interrupted: run `git merge
  --abort` and redo that task's merge (Complete the task). A wave of two or
  more whose tasks are all complete still needs its suite run, or its fix
  and rerun, before the next wave or the final review unless its last
  `Wave <K>:` line is `suite pass`.

  A ledger whose first line names a different plan file, or a stray
  ledger at the old flat path `.superpowers/sdd/progress.md`, is another
  plan's progress: leave it in place and start your own, fresh.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- The ledger is your recovery map: the commits it names exist in git even
  when your context no longer remembers creating them. After compaction,
  trust the ledger and `git log` over your own recollection.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch); if
  that happens, recover from `git log`.

Read the plan once, note its context and Global Constraints, and create a
todo per task. If the plan names a Spec, read that too: the spec is the
authority the plan argues from, and conflicts inside the plan resolve
against it. A plan with no reachable spec gets a ledger note saying so —
rulings made without one are provisional.

Before dispatching Task 1, scan the plan once for conflicts, writing down
what you checked as you check it:

- tasks that contradict each other or the plan's Global Constraints
- anything the plan explicitly mandates that the review rubric treats as a
  defect (a test that asserts nothing, verbatim duplication of a logic block)

The scan's output is a table, not a verdict. One row for every pair of tasks
that share a file or an interface: the two tasks, what one produces against
what the other consumes, and what you found. One row for every task: whether
its own text agrees with itself, the tests it specifies against the code it
specifies, the files it creates against the files it later touches. "The scan
is clean" without those rows is not a scan you ran.

Write the table to the ledger and resolve each conflict against the binding spec, recording the ruling beside its row. A clean scan needs no commentary. Derive the review focus and waves below from the table before dispatch; implementation can still reveal further conflicts.

**The review coverage list.** Ledger each task's risk class and review focus, including plan marks such as `**Review:** per-task`. These marks identify useful early feedback, not a required review stage. Dispatch early `sdd-reviewer` feedback only for a named risk that must be settled before dependent implementation; triage any candidates under the shared policy. Otherwise ledger `Task <N>: review at integration — <focus>`. The integrated review checks every task, regardless of earlier feedback. DONE_WITH_CONCERNS, BLOCKED or a difficult implementation adds a named focus, not an automatic extra round.

**The waves.** Tasks with no row between them in the scan table (no shared
file, no shared interface), whose `Consumes` all come from earlier waves,
form one wave: take them in plan order, at most three to a wave. A task that
consumes another's interface waits for the wave that produces it. Files
every task tends to touch (a lockfile, a manifest, a CHANGELOG, an index or
barrel file) count as shared, and so does anything the tests hold at run
time (a fixed port, a database, a cache directory). Ledger
`Wave <K>: tasks <N>, <N>, <N>` for each wave, then start Wave 1. A plan that
is one long chain gets one task per wave and runs in sequence, and so does
every plan whose checkout has uncommitted changes to tracked files
(`git status --porcelain --untracked-files=no` not empty): a merge needs
them committed or stashed. Untracked files keep waves on, but git refuses
to start a merge that would overwrite one (Complete the task).

## Agent Selection

Before the first dispatch, read `skill://subagent-driven-development/omp-runtime.md` in full. It owns the four capabilities, model/effort resolution, read-only boundaries, resumable handles and wave checkout setup. Implementation/escalation routing and isolation remain unchanged. Review/triage decisions follow `skill://requesting-code-review/review-policy.md`, not a mandatory seat sequence.

## The Task Loop

**Batch small same-shape work.** When the plan lists several tasks that are
each a small, independent edit of the same kind, the same one-line fix,
constant change, or field addition repeated across files, do not dispatch
one subagent per task. Compose ONE dispatch brief listing every file and
its change, send the whole batch to a single subagent, and review its diff
as one unit. Reserve one-dispatch-per-task for work that needs its own
judgment, its own tests, or its own review surface.

Everything you paste into a dispatch prompt, and everything a subagent
prints back, stays resident in your context for the rest of the session
and is re-read on every later turn. Hand artifacts over as files.

Follow `omp-runtime.md` for bounded waiting and full-result reads; act only after all candidates and incomplete-scope reasons are visible.

### 1. Dispatch the implementer

Record BASE (`git rev-parse HEAD` in the plan checkout) before dispatching —
the review package and fix-round diffs need it. Every task in a wave shares
the wave's BASE.

- **Task brief:** before dispatching an implementer, run this skill's
  `bash scripts/task-brief PLAN_FILE N` by its absolute path, from the
  working tree you're executing in, it extracts the task's full text to a
  uniquely named file and prints the path. Compose the dispatch so the
  brief stays the single source of
  requirements. Your dispatch should contain: (1) one line on where this
  task fits in the project; (2) the brief path, introduced as "read this
  first, it is your requirements, with the exact values to use verbatim";
  (3) interfaces and decisions from earlier tasks that the brief cannot
  know; (4) your resolution of any ambiguity you noticed in the brief;
  (5) the report-file path and report contract. Exact values (numbers,
  magic strings, signatures, test cases) appear only in the brief. Never
  make a subagent read the whole plan file.
- **Report file:** name the implementer's report file after the brief
  (brief `…/task-N-brief.md` → report `…/task-N-report.md`) and put it in
  the dispatch prompt. The implementer writes the full report there and
  returns only status, commits, a one-line test summary, and concerns.
- Pass only this task's brief, consuming interfaces, global constraints and report contract, never accumulated session history. Workers do not dispatch reviewers or other subagents.
- Carry pointers to relevant prior decisions in the area this task touches; unresolved medium/high is not silently parked.
- Record the implementer's agent identity from the dispatch result —
  fix-loop rounds 1-2 resume this agent.
- Dispatch a wave's implementers together: ONE `task` call with one item per
  task. A task runs only in the wave the ledger gave it.
- **Handles and parallel checkouts:** apply the required `omp-runtime.md` reference. Record the exact agent ID and BASE, resume only non-isolated agents, and create one task worktree per independent wave item. Before dispatch, install dependencies and verify code resolves in that worktree. Every dispatch and task command uses its absolute checkout; packaging scripts run from the plan checkout. Do not use OMP isolation for resumable SDD wave tasks.

Template: implementer-prompt.md (`skill://subagent-driven-development/implementer-prompt.md`)

### 2. Handle the report

Implementer subagents report one of four statuses. Handle each appropriately:

**DONE:** For a wave task, first check it worked where it should: its
worktree has commits past BASE (`git -C <worktree> rev-list --count
BASE..HEAD` is 1 or more), its worktree is clean (`git -C <worktree> status
--porcelain` lists nothing beyond what it listed after the install; other
untracked leftovers go back to the implementer), and
your own checkout gained no changes. A task that wrote into your checkout
goes back to its implementer with the paths. Then check the task's line in
the review list.

Run the task's covering check in its checkout and inspect the output; reuse applicable repository-gate evidence for the exact artifact. A brief naming no test gets the smallest applicable check that can falsify its claim, or direct artifact inspection for human prose. Record actual outcomes, not only the implementer's report. A failure returns to the implementer with the output path: attempts 1–2 resume it, attempt 3 uses a fresh `sdd-escalation-implementer`; a further failure stops completion. No automatic review follows each attempt. A named risk needing feedback before dependent work can use step 3; otherwise proceed to integration. Every task still receives whole-change review.

**DONE_WITH_CONCERNS:** The implementer completed the work but flagged doubts. Read the concerns before proceeding. If the concerns are about correctness or scope, gather the deciding evidence and add them to the integrated review focus. Use early feedback only when a named risk blocks dependent work. A wave task that changed a file outside its brief's Files list broke its wave's independence: merge it after its wave's other tasks, and run their covering tests too on the merged tree. If the concerns are observations (e.g., "this file is getting large"), note them and proceed.

**NEEDS_CONTEXT:** The implementer needs information that wasn't provided. Provide the missing context and re-dispatch. On omp, message the idle agent instead (`write agent://<id>`, the id from the ledger's `dispatched` line): it keeps its context and yields again. Only a write error means re-dispatch, with the context carried in the brief.

**BLOCKED:** The implementer cannot complete the task. Assess the blocker:
1. If it's a context problem, provide more context and re-dispatch with the same model
2. If the task requires more reasoning, re-dispatch with a more capable model
3. If the task is too large, break it into smaller pieces
4. If the plan itself is wrong, rule on the correction, ledger it, and re-dispatch with the ruling carried in the dispatch

On omp there is no model parameter, so map items 1 and 2 onto seats. "The
same model" is the same seat: `sdd-implementer`, messaged as under
NEEDS_CONTEXT, or dispatched fresh if that write errors. "A more capable
model" is `sdd-escalation-implementer`, dispatched fresh with the brief path
and the blocker. If the blocked implementer wrote a report, the report file
records what it tried, so this is a takeover: pass its path. If it wrote
none, this is a first implementation: say so in the dispatch (no report file,
no findings, start from the brief).

**Never** ignore an escalation or force the same model to retry without changes. If the implementer said it's stuck, something needs to change.

If the implementer asks questions, before starting or mid-task, answer
clearly and completely, provide additional context if needed, and don't
rush it into implementation.

### 3. Optional early feedback

Early task feedback is a capability for a named risk that must be settled before dependent work, not a stage every task must traverse. Use task-reviewer-prompt.md (`skill://subagent-driven-development/task-reviewer-prompt.md`) with the task brief, report, immutable base/head review package and binding global constraints. For a wave task include its absolute checkout; the scripts still run by absolute path from the plan checkout. Never pre-grade or filter the reviewer's findings.

Apply review-policy.md (`skill://requesting-code-review/review-policy.md`): validate complete scope and range, then send ALL candidates to a fresh `sdd-triager`, including low, requirement and verification candidates. An incomplete or malformed result is not clean; repair/retry once, then stop completion. Record decisions and any confirmed fixes in the existing ledger. Early feedback never exempts a task or its fixes from integrated review.

### 4. Investigation and focused fixes

The shared policy, not the reviewer's severity label, controls action: unsupported → dismiss with evidence; low → record, no automatic fixes; medium/high → investigate, fix only confirmed problems and verify with task-relevant checks. Keep the policy's compact per-candidate record, with actual verification results or explicit unresolved evidence.

Delegate one batch of confirmed fixes to the implementer, carrying the candidates, independent decisions and focused checks. Attempts 1–2 resume the original implementer using its recorded `agent://<id>`; `Delivered` and `Queued` both count as successful resumes. Only a write error requires a fresh `sdd-implementer` with brief and report paths. Isolated agents cannot resume; use a fresh dispatch instead. Attempt 3 uses a fresh `sdd-escalation-implementer`, carrying what was tried and the remaining evidence gap. Preserve existing implementation/escalation routing and never use the bundled `task` agent as a substitute.

Explicitly instruct the worker to reproduce the confirmed failure, apply the focused fix, run the named covering check and append commands/outcomes to its report. Verify the proof against the integrated artifact, reusing applicable repository-owned gates. Do not dispatch another reviewer automatically. A named risk left unanswered by the proof can reuse `sdd-reviewer` with an immutable fix-range package; any returned candidates go through fresh independent triage. The policy caps the whole scope at three investigation/fix attempts, including follow-up inspection; new findings do not reset it. Missing evidence or unresolved medium/high at the cap stops completion and reaches the human partner.

### 5. Complete the task

A task is implementation-complete when its covering checks pass and any early feedback has no unresolved medium/high items. Record `review at integration` until the whole-change review and triage complete; passing task checks alone do not mean reviewed or mergeable.

**A wave task merges first, and its tests run before the merge commits.**
From the plan checkout, as soon as the task is done (wave tasks are
independent, so their order does not matter):

```bash
git merge --no-ff --no-commit "sdd/<plan>/task-<N>"
# run the task's covering tests on the merged tree, output to a workspace file
git commit --no-edit
```

If git refuses to start the merge (`untracked working tree files would be
overwritten`, or local changes to a file the merge touches), no merge is
in progress, so `git merge --abort` has nothing to abort, and the fault is
in your checkout, not the task: move the named untracked file out of the
way (it is yours if setup or a script made it; otherwise ask), or commit or
stash a tracked change of yours, then merge again. That costs the task no
round.

If the merge stops on a conflict, or the covering tests fail on the merged
tree, run `git merge --abort` and send the task back to its implementer
(`write agent://<id>`) with the plan branch's name and, for a failure, the
output file's path: rebase onto the plan branch, fix what the merge
exposed, re-run its covering tests, report again. Each such round counts
toward the task's three rounds, with the fix loop's seats: round 3 is a
fresh `sdd-escalation-implementer` whose dispatch names the plan branch,
the worktree, and the conflict or the failing output file, framed as
"rebase this task's branch onto the plan branch and make its covering
tests pass on the result". Investigation/fix and rebase attempts share the three-attempt task budget; no automatic extra review or fix round resets it. Ledger each round
as `Task <N>: rebased (<conflict | failing test>)`. A task that still
conflicts or fails after its last round is never parked and never merged:
ledger `Task <N>: merge stuck (<conflict | failing test>)`, merge the wave's
other tasks, start no new wave, and stop and ask. A rebase that changes code adds its changed contracts to integrated review focus. Reuse early reviewer feedback only when a named risk must be settled before dependent work; use a new immutable base/head package and triage any candidates under the shared policy, not an automatic extra round. A failure that belongs to a task
already merged, not to this one: abort this merge, get a fix on the plan
checkout (below), then merge this one.

Right after the merge commit, ledger `Task <N>: merged (<sha7>)`, then
remove the task's worktree and branch: `git worktree remove <path>`, then
`git branch -d "sdd/<plan>/task-<N>"`. If the removal refuses, read
`git -C <path> status --short`: use `--force` only when nothing it lists is
missing from the merge; otherwise ledger it and leave it for Finish.

After the last task of a wave of two or more merges, run the full suite once
in the plan checkout, output to a workspace file, and ledger `Wave <K>:
suite pass` or `Wave <K>: suite fail (<failing tests>)`. Implementers ran
only their covering tests, in worktrees without their siblings, so this is
the first full run on the combined tree. Any failure here gets a fix on the
plan checkout before the next wave or the final review, the last wave's
suite runs too.

**A fix on the plan checkout:** write a brief,
`<workspace>/wave-<K>-fix-brief.md`: the failing tests, the output file, the
test command to make pass, and the wave's merge commits; when one merged
task owns the failure, that task's brief and report paths. Dispatch a fresh
`sdd-implementer` with the implementer template, task `Wave <K> fix`,
`Work from:` the plan checkout, that brief, and
`<workspace>/wave-<K>-fix-report.md` as its report file, and ledger `Wave
<K>: fix dispatched (implementer <id>)`. Merge nothing else while it works.
When it reports, run the full suite yourself and ledger `Wave <K>: fix
(<failing tests>; commits <a7>..<b7>)`, then `Wave <K>: suite pass`, or
`Wave <K>: suite fail (after fix: <failing tests>)` and stop and ask.

Then append the completion line to the ledger in the same message as your
other bookkeeping:

- `Task <N>: complete (commits <base7>..<head7>, review at integration — checks: <command/outcome>)`
- Include a pointer to any early review/triage decision record, without claiming it replaces integrated coverage.

Then mark the todo complete. Start the next wave only when every task of
this one is implementation-complete and merged; never start it while an investigated task has unresolved medium/high issues. The shared policy's cap is an escalation boundary, not permission to claim a material defect is clean.

## Integrated Review and Triage

Run `bash scripts/review-package PLAN_FILE MERGE_BASE HEAD` by its absolute path from the working tree you're executing in. MERGE_BASE is the immutable commit before this plan, not `HEAD~1`. Use requesting-code-review (`skill://requesting-code-review/SKILL.md`) and its dispatch template to send `sdd-reviewer` the printed package, exact checkout/range, plan/spec, report/check evidence, risk focus and relevant ledger decisions.

Review ALL tasks and integration seams, including rebases, wave fixes and tasks that had early feedback. Read the full structured result at `agent://<id>` if previewed. Validate status, range, coverage and evidence. A complete explicit empty findings list with no unresolved gaps ends review without an empty triager call. Every other candidate list goes in full to a fresh `sdd-triager`, including low labels, requirement issues and verification gaps. A missing or malformed result is not clean; follow the shared policy's single repair/retry limit.

Apply the shared policy and step 4 to the independent decisions: record unsupported/low without edits; investigate medium/high, delegate confirmed fixes as one batch, and verify them with focused checks. There is no unconditional fix wave or follow-up review. Only a named unresolved risk justifies reusing `sdd-reviewer`; new candidates receive independent triage and share the same attempt budget. Unresolved medium/high prevents a clean/mergeable claim.

The compact decision record includes base/head and reviewer/triager identities plus each finding → judgment/severity/confidence → evidence/reason → action → actual verification outcome. Preserve it for the human partner before deleting scratch state.

## Finish

Before you delete anything, collect every ledger line containing `Ruling:` —
preflight rulings and review/triage decisions, all of them, into
your final message under "Rulings I made", in the order you made them, each
with what it costs if wrong. The list is exhaustive: if the ledger holds a
ruling, the list holds it. That list is the only place the decisions you
took on your human partner's behalf reach them, they read it and rework
whatever you got wrong. A ruling that dies with the workspace was a decision
made in secret.

Check that no wave left anything behind: `git worktree list` shows none of
this plan's task worktrees, and `git branch --list 'sdd/<plan>/*'` is empty.
Remove a leftover as in Complete the task, or name it in your final message
if it holds work the merge does not.

Report every candidate's disposition, including low, dismissed and unresolved items, with the relevant verification evidence. Preserve the compact decision record outside disposable scratch before cleanup. Only when integrated review/triage is complete and no medium/high or required verification remains unresolved, delete this plan's own disposable workspace. Sibling directories belong to other plans; leave them alone.

Use superpowers:finishing-a-development-branch.

## Common Rationalizations

| Excuse | Reality |
| --- | --- |
| "The reviewer said low, so omit it" | Every candidate receives independent triage; labels can understate serious defects. |
| "All final findings go to the fixer" | Unsupported and low observations do not authorize edits. Investigate medium/high first. |
| "The fix passed, dispatch the next review" | Follow-up inspection needs a named risk the focused proof did not settle. |
| "One more round will converge" | The shared policy caps attempts; unresolved medium/high stops completion. |
| "Earlier task feedback covered it" | Integrated review still checks every task, rebase, fix and consuming seam. |
| "These tasks barely touch, same wave" | A shared file or interface means separate waves. |
| "Ledger bookkeeping is overhead" | The record prevents redispatch after compaction and preserves decisions. |
| "The worker spawned its own reviewer" | Workers implement; the controller owns review/triage dispatch. |

## Example Decision Record

After implementation waves merge, `sdd-reviewer` checks the whole integrated change. A fresh `sdd-triager` judges all candidates, including an understated tenant-isolation defect and an inflated style observation:

| ID / finding | Judgment / severity / confidence | Evidence / reason | Action | Verification |
| --- | --- | --- | --- | --- |
| F1 magic string | supported / low / high | No behavioral consequence | record | not run, no change warranted |
| F2 tenant isolation | supported / high / high | Owner-only comparison permits cross-tenant collision | investigate, then confirmed fix | focused collision check failed before and passed after |
| F3 alleged eval | unsupported / low / high | Complete function has no eval | dismiss | not run, no change warranted |

No automatic follow-up review runs after the focused proof. Any named unresolved integration risk can reuse the reviewer within the same bounded attempt budget.

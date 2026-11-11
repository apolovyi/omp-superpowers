# OMP runtime and wave checkouts

Required before the first SDD dispatch. These runtime details preserve model/tool routing, resumable implementation contexts and per-wave checkout isolation. The shared review policy still owns review/triage decisions and attempt limits.

## Agent Selection

On omp the `task` tool has no `model:` field, the agent TYPE carries the
model, the thinking level, and the tool set. This fork ships four SDD
agents (`agents/sdd-*.md`); they appear in the `task` tool's own roster.
**Always dispatch SDD work with one of them.** The bundled `task` and
`reviewer` agents are the wrong seats, and not because of their model, the
SDD seats fall back to `@task` / `@slow` themselves. The SDD agents carry
what the loop depends on: a `tools:` list sized to the seat (no `task` tool,
so they cannot dispatch subagents at all), an `output:` schema the
controller reads field by field, and the report-file and status contract in
the agent's own definition. The bundled `task` agent has no tool limit,
may spawn subagents (`spawns: "*"`), has no output schema, and knows
nothing of the report file or the status line. The bundled `reviewer` has
`bash`, may spawn `scout`, and yields its own schema (`overall_correctness`,
P0-P3 `findings`) that the fix loop cannot read. (History: in a real
157-subagent session both ran on the slowest tier over the widest tool set,
which is where most of the wall-clock went.)

| Role | `agent:` | Shipped default · thinking | Falls back to | Tools |
|---|---|---|---|---|
| Implementer (every task, fix rounds 1-2) | `sdd-implementer` | sonnet-5-5 · medium | `@task` | edit/test set, no subagents |
| Fix round 3, a BLOCKED takeover, or a ruled strongest-seat first implementation | `sdd-escalation-implementer` | opus-5-5 · **max** | `@slow` | same as implementer |
| Integrated review or justified scoped inspection | `sdd-reviewer` | sonnet-5-5 · high | `@task` | `read`, `grep`, `glob`, read-only by instruction |
| Independent candidate triage | `sdd-triager` | sonnet-5-5 · high | `@task` | `read`, `grep`, `glob`, read-only by instruction |

Capabilities do not imply a sequence of review rounds. The reviewer inspects the change; a fresh triager judges every candidate when any exist. Host overrides choose the actual model/effort; neither role requires a different provider/model family. Implementation and escalation retain their existing routing.

Every `task` item also carries a one-line `solutionSpace`: omp's wire schema
requires it (a missing one is tolerated, but the item is malformed). It says
how open the seat's problem is; each template shows one for its seat, adjust
it to the task instead of copying it blindly.

**The fallback entry.** Each agent's `model:` is an ordered list, the pin,
then a role alias, and omp takes the first entry whose provider has
credentials. Measured on omp 18.4.10 with a seat pinned to a provider that
has none: a single-entry list silently ran the seat on the *controller's*
model, while the two-entry list ran it on the host's `modelRoles.task` model
at that role's own level. So the pin wins wherever you have its credentials,
and `@task` / `@slow` (your `modelRoles.task` / `modelRoles.slow`) catch a host
that lacks them. An unset `@task` drops out of the list and the seat behaves
as a single pin; an unset `@slow` expands to omp's built-in strong-model
ranking. The list is also the seat's runtime retry chain: on a retryable
error (a rate or usage limit) omp moves to the next entry, gated by
`retry.modelFallback` (default on); it does not switch on a context overflow.
To see which model a seat actually ran on, read `resolvedModel` in its
transcript (`session_init`) or turn on `task.showResolvedModelBadge` (off by
default).

**Per-host override, no file edits:** `task.agentModelOverrides` in
`~/.omp/agent/config.yml` (or the `/agents` dashboard) beats the agent file's
`model:` line and applies on the next dispatch. A bare model keeps the
agent's `thinkingLevel:`; an explicit `:level` on the override replaces it.
Example, every seat on a flat-rate model, mapped onto that model's own
ladder:

```yaml
task:
  agentModelOverrides:
    sdd-implementer: opencode-go/deepseek-v4.1-flash:high
    sdd-reviewer: opencode-go/deepseek-v4.1-flash:high
    sdd-triager: opencode-go/deepseek-v4.1-flash:high
    sdd-escalation-implementer: opencode-go/deepseek-v4.1-flash:max
```

An override replaces the agent's whole `model:` list, fallback included. To
keep a fallback, append it to the override (comma-separated):
`opencode-go/deepseek-v4.1-flash:high,@task`.

Use the exact catalog id and only levels that model offers (`omp models ls
<provider>`): an unsupported level is silently clamped to the nearest valid
one, which collapses the ladder without an error. Ids get renamed across
catalog refreshes; when a seat's speed or quality shifts overnight, read
`session_init.resolvedModel` in its transcript before blaming the plan.
(Discovery-only ids accept `:level` in config and overrides but not on the
`--model` CLI flag.)

**What the reviewers' `tools:` list enforces (measured, omp 18.4.10).** A
`tools:` list restricts built-in tools only. `sdd-reviewer` (`read`, `grep`,
`glob`) gets no `bash`, `edit`, or file-writing tool, and the device-only
`write` that omp adds to carry `xd://` devices refuses filesystem paths.
Everything else still attaches: every subagent that omp itself has not
restricted (only its internal commit-message, compression, and security
sessions are) also gets the host's extension tools and MCP tools, mounted as
`xd://` devices reached through that same `write`. A memory host's `recall`,
`retain`, and `reflect` (`memory_edit` on mnemopi) are a different case: omp
creates them for such a subagent, but activates only the tools the agent's
`tools:` list names. Measured on a hindsight host: a `read, grep, glob` seat
had no top-level `recall` and no `xd://recall` device, while a seat that
listed `recall` had it top-level (`memory_edit` takes the same path; not run).
A live probe on 18.4.10 had `sdd-reviewer`
run a shell command through `write xd://mcp__context_mode_ctx_execute`. So
"read-only" is enforced by the prompt, not by the harness: the reviewer and triager
agents are told never to call an `xd://` device, or an extension or MCP tool,
that executes code, writes files, or changes external state, nor a memory
tool that writes (`retain`, `memory_edit`) should one ever be present. If a
reviewer's transcript ever shows one, say so in the ledger and re-dispatch
that review.

**Turn count beats token price.** Wall-clock and context cost scale with how
many turns a subagent takes, and the cheapest models routinely take 2-3× the
turns on multi-step work, costing more overall. Keep a mid-tier model as the
floor for the reviewers and for implementers working from prose descriptions.
When a task's plan text contains the complete code to write, the
implementation is transcription plus testing, and a cheaper tier does it; so
does a single-file mechanical fix. Express any of that through
`task.agentModelOverrides`, per seat, onto the model's own ladder (above) —
never by editing an agent file. Watch the ledger: a task whose implementer
needs 100+ turns is a signal to consider the escalation capability. Review and triage both require evidence-based judgment, not a fixed thinking ladder.

**Scale inspection to the diff's risk.** Name risk classes and trouble signals in the integrated review focus. When `task.enableEffort` is on, `effort: "hi"` selects the resolved model's top thinking level, capped by `task.maxEffort`; host routing remains authoritative. Risk focus does not itself add another review round.

**Escalation (fix round 3):** the implementer that got stuck cannot see its
own problem. Dispatch a FRESH `sdd-escalation-implementer` with the
framing below. The shipped seat already runs at its model's top level, so
`effort` adds nothing to it; if a host override lowers the seat,
`effort: "hi"` (only when `task.enableEffort` is on; the accepted values are
`"lo"`, `"med"`, `"hi"`) raises it again.

**Override, never omit.** If a task genuinely needs the strongest tier for
its first implementation (design judgment across many files), say so in
the ledger as a ruling and dispatch `sdd-escalation-implementer` for it,
telling it in the dispatch that this is a first implementation: there is no
report file yet and there are no findings, so it starts from the brief. The
default remains `sdd-implementer`. Never reach for the bundled `task`
agent for an SDD seat, it has none of the seat's tool limits, output
contract, or no-subagent rule.

## Agent handles and wave checkouts

- **On omp, the agent id is the handle and resume is a message.** The
  `<task-result id="X" …>` envelope (inline, or delivered as a notice)
  reports the agent id and says the agent is now idle. Use that id exactly
  as reported: omp qualifies a nested agent (`Parent.Child`), suffixes a name
  that was already taken (`Name-2`), and calls a follow-up turn's job
  `<id>-2`, the job id is not the agent id. Ledger the dispatch the moment
  you have the id, together with BASE, so both survive compaction:
  `Task <N>: dispatched (BASE <base7>, implementer <id>[, worktree <absolute path>])`,
  the worktree part for a wave task only. Fix rounds 1-2
  and the answer to a NEEDS_CONTEXT then go to that agent with
  `write agent://<id>`.
- **The write has two success answers; only an error means "dispatch
  fresh".** An idle agent is parked after `task.agentIdleTtlMs` (default
  420000 ms, 7 minutes), and a long review outlasts that. A write to a live
  agent answers `Delivered to <id>.`; a write to a parked one answers
  `Queued for <id> (was parked; revived).` Both are success: the parked agent
  is rebuilt from its saved transcript (its live session was disposed), so its
  context is back, nothing held only in the live session carries over, and its
  next result arrives as a notice either way. Only an error answer (`Failed:
  …`, or a write error) means dispatch a fresh `sdd-implementer`. That
  dispatch gets a new id, which omp may suffix (`Name-2`) because the old id is
  taken: ledger it, `Task <N>: re-dispatched (implementer <new id>[, worktree <absolute path>])`, and use
  it from then on.
- **A wave of two or more: one git worktree per task, not omp isolation.**
  Implementers sharing one checkout overwrite each other, and
  `task.isolation.enabled` does not fit SDD. Under the default
  `task.isolation.merge: patch` an isolated run's work lands as an applied
  but uncommitted diff, so a review package has no commit range to cut.
  `merge: branch` keeps the commits, but omp cherry-picks them onto the plan
  branch the moment the task ends, before any review, under new commit ids,
  and deletes the task branch. And fix rounds 1-2 resume the implementer,
  which an isolated agent cannot take. Measured on omp 18.11.0: a `write
  agent://<id>` to an isolated agent answers `Delivered`, the agent commits
  its fix in its own copy, and the fix never reaches the plan branch while
  the session runs; after the session ended it sat on a leftover
  `omp/task/<id>` branch that also repeats the already-merged commit.
  Before dispatching the wave, from the plan checkout, add one
  worktree per task at the plan branch's head:

  ```bash
  repo=$(basename "$(git rev-parse --show-toplevel)")
  omp worktree add -b "sdd/<plan>/task-<N>" ~/.omp/wt/"$repo-<plan>-task-<N>"
  ```

  **With ovnfs on PATH, wave tasks still use `omp worktree add`,** though
  omp's system prompt then asks for ovnfs checkouts as second copies. A
  wave task's branch must be in the plan checkout's repository, where the
  review packages and the merge read it. `omp worktree add` puts it there,
  inside an ovnfs checkout too. An ovnfs checkout keeps its commits in its
  own private git directory, and its `ovnfs apply --branch` writes them to
  the folder ovnfs copied, which is not the plan checkout when the plan
  checkout is an ovnfs checkout itself. If a wave task's copy is an ovnfs
  checkout anyway, bring its branch into the plan checkout with
  `git fetch <its path> sdd/<plan>/task-<N>:sdd/<plan>/task-<N>` before
  each review package and before the merge, never with `ovnfs apply`, and
  remove it with `ovnfs rm <name>` where this skill says
  `git worktree remove`.

  `<plan>` is the plan file's name without `.md`;
  superpowers:using-git-worktrees says why `omp worktree add` and
  `~/.omp/wt/`. Then, in each new worktree and before dispatching, run the
  project's install step there (`npm ci`, `uv sync`, the plan's setup
  command), even when the clone succeeded. A clone that fell back to a
  plain checkout has no `node_modules` or other build output at all, and a
  successful clone copies an in-project virtualenv (`.venv`) that keeps
  absolute paths into the plan checkout, its scripts' interpreter, any
  editable install, so tests run with it would run the plan checkout's
  code. Remove a cloned in-project virtualenv before the install step
  recreates it (`uv sync`, or `python3 -m venv .venv` and `.venv/bin/python
  -m pip install -e .`, the venv's own pip, not the one on `PATH`). Then
  check that the code resolves in the worktree, with `cwd` outside it (`/`)
  so the current directory is not on the import path: for Python,
  `<worktree>/.venv/bin/python -c 'import <package>;
  print(<package>.__file__)'` must print a path under the worktree. Record
  `git -C <worktree> status --porcelain` after the install: files the
  install wrote are not the implementer's (DONE compares against this). A
  wave of one runs in the plan checkout, with no extra worktree.

  **Until it merges, a wave task lives in its worktree, not in yours.** The
  `task` tool has no `cwd`, so every subagent starts in your checkout, which
  does not have the task's commits yet. So every dispatch for the task —
  implementer, re-dispatch, escalation, reviewer, triager, carries its
  worktree's absolute path: the implementer template's `Work from:` line
  and its wave line (in a wave of two or more, the implementer runs only
  the covering tests before committing; you run the full suite after the
  wave merges), and for a reviewer a `Checkout: <path>` line saying to
  read the changed files and their call sites there. Every command you
  run for the task (its tests and any confirmed fix) runs
  with the `bash` tool's `cwd` set to that path, and its branch
  `sdd/<plan>/task-<N>` stands
  in for HEAD in every review-package command for it. The skill's scripts
  (`task-brief`, `review-package`) still run from the plan checkout, never
  from a task worktree: they write into the workspace of the checkout they
  run in, and a task worktree's copy is deleted with it. If the session
  never got `/move`d into the plan's worktree (Setup), run every git command
  that touches the plan branch with `cwd` set to the plan checkout, too.


## Waiting, complete results and dispatch context

**Waiting on dispatched subagents:** never poll a wait interface with
short timeouts, and never sit in one silent, open-ended wait either.
While you have local work, ledger updates, packaging the next review,
reading reports, keep working; child results arrive on their own.
When you are genuinely idle, wait in bounded stretches (five to ten
minutes, where your platform allows), and between stretches post one
line of status and reconcile your live children: list them, and chase
any that finished without reporting. A bounded stretch keeps nearly
all of a long wait's efficiency while guaranteeing a stuck or lost
child is noticed within minutes, not at the end of the session.

**Reading results:** omp previews a subagent result longer than 5,000
characters head-only and identifies truncation with a pointer
(`<preview full-output="agent://<id>">`). Before you act on any result that
carries that pointer, read `agent://<id>` in full, or one structured field,
`agent://<id>/<field>` (nested: `agent://<id>/findings/0/claim`). Read all candidates, decisions and incomplete-scope reasons before acting; a head-only preview is not a complete result.

- A dispatch prompt describes one task, not the session's history. Do not
  paste accumulated prior-task summaries ("state after Tasks 1-3") into
  later dispatches, a real session's dispatch hit 42k chars of which 99%
  was pasted history. A fresh subagent needs its task, the interfaces it
  touches, and the global constraints. Nothing else.
- The dispatch carries the no-subagents contract (it is in the
  implementer template): the implementer never dispatches subagents —
  not helpers, and never a reviewer. Review arrives from you, after the
  report. In real sessions, every reviewer a worker spawned duplicated
  the task review the controller dispatched anyway, a full extra
  review seat per task.

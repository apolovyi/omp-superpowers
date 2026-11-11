# omp-superpowers

[obra/superpowers](https://github.com/obra/superpowers), adapted for **omp (Oh My Pi)**.

Superpowers gives your coding agent a way of working: it talks an idea through with you, writes a plan, builds it task by task with fresh subagents, reviews the work, and wraps up the branch. This fork keeps those skills and makes them fit omp.

## Why a fork

Upstream ships a Pi/omp compatibility layer, and on omp it is wrong:

- It tells the agent there is no subagent tool and no todo tool. omp has both.
- Its *Model Selection* rules use a `model:` field that the omp `task` tool does not have. Under those rules every subagent silently inherits the slowest configured model, with the widest tool set. In a real 157-subagent session, that was where most of the wall-clock time went.

This fork keeps the skills and fixes the omp side:

- **The tool mapping tells the truth** about `task`, `todo` and `read`/`grep`/`glob`, and reaches every prompt of a session.
- **Four omp capabilities** (`agents/sdd-*.md`) preserve implementation/escalation and provide one reviewer plus an independent triager.
- **Inline and delegated work share severity-gated review:** integrated coverage, structured candidates/decisions, medium/high investigation and focused proof; no fixed review ladder. Independent tasks retain parallel worktrees.
- **Fewer stops for approval.** A small change skips the design document, plan and subagents, and a project asks for one approval of design, plan and execution method together.
- **Work done in an ovnfs checkout reaches your repository.** When [ovnfs](https://github.com/stencil-hq/ovnfs) is installed, omp tells agents to use its checkouts for separate copies. Finishing a branch inside one now applies it to your folder and merges it there, and parallel tasks keep worktrees the plan can merge (see Separate copies: worktrees and ovnfs (`#separate-copies-worktrees-and-ovnfs`)).

## Get started

Install it:

```bash
omp plugin install npm:@loneexile/omp-superpowers
```

Check that it loaded. Your `task` tool's roster should now include the four `sdd-*` agents beside omp's own:

```bash
omp -p --no-session --no-skills --model anthropic/claude-haiku-4-5 \
  'List the agent type names your `task` tool offers, comma-separated, nothing else.'
# sdd-escalation-implementer, sdd-implementer, sdd-reviewer, sdd-triager, scout, task, sonic, reviewer, security-reviewer, seance
```

That's all. The skills drive themselves once loaded: start a new omp session and ask for what you want to build.

To move to the newest release later, run `omp plugin upgrade @loneexile/omp-superpowers` and restart omp.

<details>
<summary><b>Versions, upgrading and other ways to install</b></summary>

Releases are versioned `<upstream version>-omp.<n>`: `7.0.2-omp.1` is upstream v7.0.2 plus this fork's first iteration on it. CHANGELOG.md (`CHANGELOG.md`) lists each release. To pin another one, uninstall and install it by version:

```bash
omp plugin uninstall @loneexile/omp-superpowers
omp plugin install npm:@loneexile/omp-superpowers@<version>
```

**After an upgrade, restart omp.** Agent definitions are read **per dispatch**, so a new version takes effect on the next `task` call in a running session. The extension, the injected tool mapping and the skill catalog are read at process start, so they need the restart. The extension injects the using-superpowers bootstrap, with the omp tool mapping, into every model request of the main session, after a compaction summary when there is one. Subagents never get it.

**Unreleased `main`** installs from GitHub under the same plugin name, pinned to a commit: `omp plugin install github:LoneExile/omp-superpowers#<sha>`.

**Coming from before 6.4.2-omp.1?** Those installs used the plugin name `superpowers`; run `omp plugin uninstall superpowers` before installing this package.

**Marketplace or `--plugin-dir` installs.** npm and `github:` installs keep each seat's model. For a marketplace or `--plugin-dir` install of the repo root, the repo carries `.omp-plugin/plugin.json`: omp 18.4.10's agent discovery treats a root that has `.claude-plugin/plugin.json` as Claude dialect, and drops every agent's `model:` line, unless that file is present. This was read from omp's source; a marketplace install has not been exercised. On omp 18.18.1, `--plugin-dir` loads the skills but not the extension.

</details>

## How work flows

How much process a request gets depends on its size:

```mermaid
flowchart TD
    R["your request"] --> B["brainstorming: what do you actually want, and why?"]
    B -->|"a quick, clear task"| Q["done right away"]
    B -->|"a small change"| S["you approve it in chat; the session builds it on a branch, test first, one commit"]
    B -->|"a project"| D["a written design"]
    D --> P["writing-plans: the plan, then one approval of design, plan and method"]
    P -->|"subagents"| SDD["subagent-driven-development"]
    P -->|"Native"| EP["executing-plans: the session does every task itself"]
    SDD --> F["finishing-a-development-branch: merge, PR or keep"]
    EP --> F
```

The usual path, skill by skill:

1. `read skill://brainstorming`, turn an idea into a design. It reads the project first, asks what you want something for when you haven't said, asks only questions whose answers change what gets built, and lays out nameable choices with a recommendation. When nothing is open, its first message is a short design for you to approve. A small change stops here: after you approve it in chat, the session builds it itself, test first, and commits once. A change to existing behavior (an exit code, error handling, a default) or anything else on its never-small list waits for your approval however completely you specified it; the extension tells the agent that omp's act-without-asking rules don't override that, which omp 18.18.3 otherwise does
2. `read skill://writing-plans`, produce `docs/plans/<date>-<name>.md`, pick the execution method, and ask once for approval of the design, the plan and the method together
3. `read skill://subagent-driven-development`, execute the plan via subagents, independent tasks in parallel. If you swap to Native in that approval, `executing-plans` runs instead: the session does every task itself, then `sdd-reviewer` checks the integrated change and a fresh `sdd-triager` judges all candidates when present
4. `read skill://finishing-a-development-branch`, merge, open a PR, or keep the branch

On omp the agent invokes a skill by reading it (`read skill://<name>`); you can also invoke one explicitly with `/skill:<name>`.

<details>
<summary><b>Vibe mode</b></summary>

After `/vibe` the session is a director of `fast`/`good` workers and has no `task`, `bash` or file-writing tool, so it cannot run subagent-driven-development or executing-plans itself. Both skills tell it to hand the whole run to one `good` worker, which dispatches the `sdd-*` seats through its own `task` tool. Each worker brief names the tests to run, because omp 18.4.12 workers skip them otherwise. Vibe refuses `/move` and `/wt`, so create the worktree and `/move` into it first; for a long plan set `task.softRequestBudget: 0`. Details are in the *Vibe mode* section of `pi-tools.md` (`skill://using-superpowers/references/pi-tools.md`).

</details>

## Running a plan with subagents

subagent-driven-development hands each task to a fresh implementer, reviews it where its risk calls for that, and records every step in a ledger, so a long run can pick up where it stopped. Per task:

1. Implement independent waves in their assigned worktrees and integrate with covering checks.
2. `sdd-reviewer` checks the entire integrated change, including every task and consuming seam.
3. When candidates exist, a fresh `sdd-triager` independently judges ALL of them, including low labels, requirement issues and verification gaps.
4. Unsupported → dismiss; low → record without automatic edits; medium/high → investigate, fix confirmed problems and verify with focused checks.
5. Reuse the reviewer only for a named unresolved risk. The shared policy bounds input/result repairs and investigation/fix attempts; unresolved medium/high stops completion, not a silent clean verdict.

Shared review policy (`skill://requesting-code-review/review-policy.md`) owns severity/confidence, evidence requirements, examples and the compact decision record. This is instruction-driven behavior, not an engine-enforced gate. A complete clean review needs no empty triager call; missing evidence or malformed results never mean clean.

The helper scripts (`sdd-workspace`, `task-brief`, `review-package`, and executing-plans' `task-start` and `task-done`) act on the git working tree of the current directory, as git does, and stop with one message outside a working tree. The skills resolve their directory once with `realpath skill://…/scripts` and run each by its absolute path from the working tree.

### The four capabilities

| Seat | agent | shipped default · thinking | falls back to | tools |
|---|---|---|---|---|
| implementer (every task, fix rounds 1–2) | `sdd-implementer` | claude-sonnet-5-5 · medium | `@task` | read, write, edit, bash, grep, glob, lsp, ast_grep |
| integrated review / justified scoped inspection | `sdd-reviewer` | claude-sonnet-5-5 · high | `@task` | read, grep, glob |
| independent candidate triage | `sdd-triager` | claude-sonnet-5-5 · high | `@task` | read, grep, glob |
| third fix attempt / ruled strongest-tier task | `sdd-escalation-implementer` | claude-opus-5-5 · max | `@slow` | same as implementer |

Shipped defaults are Anthropic; maintained workstation routing overrides them with Sol subscription-only models. Capabilities are not a mandatory sequence of review rounds, and independent triage does not require another model family.

`lsp` and `ast_grep` are listed for the seats that benefit, but omp only activates them in subagents when `task.enableLsp` / `astGrep.enabled` are on (both default off).

<details>
<summary><b>Which model a seat actually runs on</b></summary>

omp takes the first list entry whose provider has credentials. If the pin has none, the seat runs on your `modelRoles.task` / `modelRoles.slow` model at that role's own level. An unset `@task` drops out, and the seat then silently runs on the controller's model; an unset `@slow` expands to omp's built-in strong-model ranking. The list is also the retry chain on rate-limit and usage-limit errors, gated by `retry.modelFallback` (default on); there is no switch on context overflow. Turn on `task.showResolvedModelBadge`, or read `session_init.resolvedModel` in a subagent transcript, to see what actually ran.

</details>

<details>
<summary><b>What the reviewer seats can and can't do</b></summary>

The reviewer and triager have no `bash`, `edit`, or filesystem `write`. They read the package (`git diff -U10` written to a file), requirements, evidence and focused source/call sites. Both opt into structured results: complete/incomplete scope and range, candidates for review, one decision per candidate for triage. The controller validates semantic consistency and coverage too; schema validity alone is insufficient. Note the honest boundary: an agent's `tools:` list limits built-in tools only. Extension tools and MCP tools (mounted as `xd://` devices and run through a device-only `write`) still attach to every subagent; memory tools attach only when the agent's `tools:` list names them. On omp 18.4.10 a read/grep/glob reviewer ran a shell command through an MCP device. Read-only is by instruction, not a sandbox.

</details>

## Separate copies: worktrees and ovnfs

Most work needs no second copy of your repository: writing-plans' default is a new branch in this checkout, and a small change gets its branch there too. Copies come in two places.

**A separate workspace for the session**, when you ask for one. Answer with `/wt <branch>`, which moves the session into a new worktree and carries your uncommitted changes. When the agent makes it, using-git-worktrees uses `omp worktree add` under `~/.omp/wt/` and asks you to `/move` there, because a `cd` never moves omp's tools.

**One copy per parallel task** in a subagent-driven-development wave: an `omp worktree add` worktree on a `sdd/<plan>/task-<N>` branch, merged back into the plan branch with `--no-ff`.

### With ovnfs installed

[ovnfs](https://github.com/stencil-hq/ovnfs) opens copy-on-write checkouts of a folder, each with its own private git directory, under `~/checkouts/`. When the `ovnfs` binary is on your `PATH`, omp adds a *Separate checkouts* section to every system prompt that tells agents to use `ovnfs new` instead of `git worktree add`, `git clone` or `cp -r`. Agents follow it over using-git-worktrees' `omp worktree add`: in every test run, an agent asked for a separate workspace or a copy at an older commit opened an ovnfs checkout. What that means for each step:

| Situation | What happens |
|---|---|
| You ask for a separate workspace | omp's section wins: the agent runs `ovnfs new`, makes the branch inside the checkout, and tells you its path and how to bring the work back (`ovnfs apply <name> --branch <branch>`). The checkout starts as your folder is, uncommitted edits and untracked files included. |
| You ask for one from inside an ovnfs checkout | `ovnfs new` there opens a copy of that checkout, and that copy's `ovnfs apply --branch` lands in your original folder, not in the checkout you started from. |
| A subagent-driven-development wave | Still `omp worktree add`, which works inside a checkout too: a wave task's branch has to be in the plan checkout's repository, where its review package and merge read it. If a task's copy is an ovnfs checkout anyway, its branch comes back with `git fetch`, never `ovnfs apply`. |
| Finishing, inside a checkout | Commits there are not in your repository yet. Option 1 runs `ovnfs apply <checkout> --branch <feature-branch>`, then merges that branch in your folder if it is on the base branch and clean, and runs the tests there. Otherwise it stops with the branch in your repository and tells you why. |

Two ovnfs facts the skills work around, measured on ovnfs with omp 18.18.1:

- `ovnfs apply <checkout> --branch main`, while your folder has `main` checked out, moves `main` and the index but not the files, so the folder then shows the merge as uncommitted changes that undo it. Plain `ovnfs apply <checkout>` brings changes back as uncommitted edits, without the commits.
- `.superpowers/` (the SDD workspace and ledger) is ignored, so it never comes back with `ovnfs apply`; it is scratch either way.

omp also runs `task.isolation` subagents in ovnfs checkouts when its `isolation.backend` is `auto` (measured on omp 18.18.3); each checkout lasts until omp exits. subagent-driven-development does not use that switch (see *Settings worth knowing*).

## Changing models (no file edits)

Set `task.agentModelOverrides` in `~/.omp/agent/config.yml`, or use `/agents` in any session (it edits the same map). It applies on the next dispatch; delete a line to fall back to the agent file.

Example, every seat on one flat-rate model, mapped onto that model's own thinking ladder:

```yaml
task:
  agentModelOverrides:
    sdd-implementer: opencode-go/deepseek-v4.1-flash:high
    sdd-reviewer: opencode-go/deepseek-v4.1-flash:high
    sdd-triager: opencode-go/deepseek-v4.1-flash:high
    sdd-escalation-implementer: opencode-go/deepseek-v4.1-flash:max
```

**Use the exact catalog id and a level the model actually offers.** `omp models ls <provider>` shows each model's ladder. A level that is not on it is silently clamped to the nearest valid one, `deepseek-v4.1-flash` offers only `low, high, max`, so `:medium` would run at `low` and `:xhigh` at `high`, collapsing the ladder without any error. Check `session_init.resolvedModel` in a subagent transcript if in doubt: it shows the level that actually ran. Catalog ids also get renamed (this one was `deepseek-flash` a day earlier, and the old string now matches an empty placeholder row).

<details>
<summary><b>How omp resolves a seat's model and thinking level</b></summary>

omp resolves each seat's model and thinking level in a fixed order. The override map is the layer meant for you:

```mermaid
flowchart LR
    subgraph model["model"]
        M1["task.agentModelOverrides"] -->|"unset"| M2["agent file model list: pin, then @task or @slow"]
    end
    subgraph level["thinking level"]
        L1["explicit :level on the winning model string"] -->|"none"| L2["agent file thinkingLevel:"]
        L2 -->|"none"| L3["model default"]
    end
    model --> level

    classDef you fill:#1e3a8a,stroke:#3b82f6,color:#dbeafe
    class M1 you
```

</details>

<details>
<summary><b>Rules that are easy to get wrong</b></summary>

- A **bare model** (`anthropic/claude-haiku-4-5`) keeps the agent file's own `thinkingLevel`. Add `:level` (`…:high`) to change reasoning too.
- **Delete a line** to fall back to the agent file's default for that seat. Overrides apply on the next dispatch, no restart.
- An override **replaces the whole model list**, fallback included. Append `,@task` (for example `provider/model:high,@task`) to keep one.
- The `task` tool has **no `model:` field**. Never dispatch the bundled `task` or `reviewer` agent for an SDD seat, they lack the seat's tools, structured output and no-subagent rule, and run whatever `modelRoles.task` / `modelRoles.slow` names.
- `effort` on a dispatch (when `task.enableEffort` is on) accepts only `"lo"`, `"med"`, `"hi"`. `"hi"` maps to the model's top supported level, capped by `task.maxEffort`; SDD uses `effort: "hi"` for high-risk task reviews, and for escalation only when a host override lowers that seat.
- Discovery-only model ids (the OpenCode Go catalog, for example) accept `:level` in config and in overrides but not on the `--model` CLI flag.

Measured on a real fix-round re-review with identical inputs: a grok-4.6 seat took 9.7 min / 4 turns, sonnet-5 about 50 s / 1 turn, the DeepSeek flash seat 100 s / 4 turns, same verdict, full structured result, all three.

</details>

## Settings worth knowing

| setting | why |
|---|---|
| `task.isolation.enabled` (+ `isolation.backend`, default `auto`) | off by default, and SDD does not use it. Under the default `merge: patch` isolated work returns as an uncommitted patch; `merge: branch` keeps commits but applies them as each task ends, before review. Either way, an isolated subagent cannot take a fix round: a message to one is delivered, but its fix never reaches your branch while the session runs, and after the session it sits on a leftover `omp/task/<id>` branch (measured on omp 18.11.0, and on 18.18.3 with ovnfs in both merge modes). With `auto` and ovnfs on `PATH`, isolated subagents run in ovnfs checkouts. Parallel tasks get their own `omp worktree add` worktrees instead |
| `ovnfs.path` | where omp finds the ovnfs binary (default: `ovnfs` on `PATH`). Found means the *Separate checkouts* section is in every system prompt; see Separate copies (`#separate-copies-worktrees-and-ovnfs`) |
| `task.enableEffort` | exposes per-dispatch `effort` (`"lo"`, `"med"`, `"hi"`); `"hi"` maps to the model's top supported level, capped by `task.maxEffort`. SDD uses `effort: "hi"` for high-risk task reviews, and for escalation only when a host override lowers that seat |
| `task.showResolvedModelBadge` (default off) | shows the model each subagent actually ran. A seat whose pinned provider has no credentials silently runs on another model |
| `task.enableLsp`, `astGrep.enabled` (both default off) | omp only activates `lsp` and `ast_grep` in subagents when these are on |
| `autolearn.autoContinue` | omp's auto-learn mints managed skills every session; the whole catalog is injected into every subagent's prompt. Keep it pruned or off, a 2,500-skill catalog was ~220k tokens per subagent turn |

## What changed from upstream

In short: the omp extension and `pi-tools.md` describe omp's real tools; four `sdd-*` capabilities are supplied; subagent-driven-development, executing-plans, writing-plans and brainstorming are reworked as described above; requesting-code-review gets a small edit; using-git-worktrees gets omp sections and finishing-a-development-branch an ovnfs one; and specs and plans live in `docs/specs/` and `docs/plans/`.

<details>
<summary><b>File by file</b></summary>

- `.pi/extensions/superpowers.ts`, the injected mapping names `task`, `todo`, the `sdd-*` roster, and the no-`model:`-field rule; it says omp's act-without-asking and short-turn rules don't cover a Superpowers approval step, so a never-small request goes through brainstorming however completely it is specified; it also skips subagent sessions; it tells a dispatching session to name the checks each subagent must run, since omp 18.4.12 tells subagents to leave builds, tests and smoke runs to the main agent unless their assignment explicitly instructs them; its last paragraph points a vibe-mode director (tools include `vibe_spawn` but not `task`) at the *Vibe mode* section of `pi-tools.md`
- `.omp-plugin/plugin.json`, new. Identifies the repo root as an omp-native plugin so a marketplace or `--plugin-dir` install keeps each agent's `model:` line
- `skills/using-superpowers/references/pi-tools.md`, same, as the reference doc; it also gains a *Checks* subsection (the 18.4.12 subagent hand-off rule, and why every dispatch names its checks) and a *Vibe mode* section: what a director keeps and lacks, how skill actions map onto `vibe_*` and workers, and the worktree and request-budget limits
- `skills/brainstorming/`, upstream v7.0.2's questions (ask why first; ask only when the answer changes what gets built, otherwise state the call as a proposal; process steps are the agent's calls; nameable choices sketched with a pick; technical appetite read from how they talk; recon done, not offered; text sketches, the visual companion only when the look is theirs to decide), on top of the fork's own flow: a defined small-change path (after the in-chat approval the session builds it itself on a branch: the full suite before changing anything, test first, the covering tests and the suite again, then one commit of only its own files and hunks, with no design document, plan or subagents; security, auth, concurrency, money, migrations, changes one revert cannot undo, new config files or stored formats, changes to existing behavior, new interfaces other code builds on and new dependencies are never small, and none of them takes the quick-task route however complete the request); a request is a quick task only if doing it leaves no choice the person would see; each question asks one thing, with any reason before it; a playback rides along with the next question; the approaches ride with the last playback chunk instead of a message of their own; when nothing is open, the first message's short design asks whether to go ahead, and for a project that means writing it up with its plan; for software, the plan is written right after the builder check so the design and the plan get one approval. Upstream's short design doc and plan for every small change are not taken
- `agents/sdd-*.md`, implementation/escalation retain their contracts; `sdd-reviewer` and fresh `sdd-triager` use structured candidates/decisions and the shared policy. Dedicated re-review/final-review agents and templates are retired. Descriptions name capabilities, never models
- `skills/subagent-driven-development/`, independent worktree waves, recoverable ledger, unchanged isolation/integration ownership and implementation/escalation routing. All tasks receive integrated review; optional early feedback needs a named risk. The shared policy replaces duplicated fix/review loops with independent triage, focused verification and bounded conditional follow-up
- `skills/executing-plans/`, retains inline task execution, approved checkout, helper resolution and recoverable ledger. Uses the same integrated reviewer, independent triager, severity policy and conditional follow-up as delegation; confirmed fixes run inline
- `skills/requesting-code-review/`, shared rubric, dispatch inputs and `review-policy.md` own coverage, severity/confidence, evidence, decisions and bounded follow-up for both paths
- `skills/using-git-worktrees/`, additive omp section: `/wt` is the user's one-line answer to the consent question (moves the session, carries WIP); when the agent creates the worktree itself it uses `omp worktree add` under `~/.omp/wt/` (the only place `omp worktree list`/`clear` manage), knows that command leaves uncommitted changes behind, and asks for `/move <path>` because `cd` never moves the tools' cwd. Also: clone-first falls back to a plain checkout without `node_modules` (no copy-on-write, or in-repo targets); setup and tests use the bash tool's `cwd` parameter until `/move`; `omp worktree clear --all` is warned against, since it force-removes every worktree, uncommitted work included; omp's bash rewrites a literal `git worktree add` into `omp worktree add` only without shell expansion; vibe mode refuses `/move` and `/wt`, so the worktree and `/move` come before `/vibe`, or every worker brief carries the absolute path. With ovnfs on `PATH`, omp's own *Separate checkouts* section overrides this section, and the skill does not restate it: an ovnfs version of it changed nothing in an A/B run
- `skills/writing-plans/`, one approval of design, plan, method and workspace; independent tasks can run in parallel. Risk marks guide review focus rather than forcing extra review stages or choosing the execution method. In vibe mode one `good` worker runs the chosen execution skill
- `skills/finishing-a-development-branch/`, in a normal repo (a branch made in this checkout), the discard path switches to the base branch before `git branch -D`, which git refuses on the checked-out branch; an additive section for ovnfs checkouts: option 1 applies the feature branch to the user's folder with `ovnfs apply --branch` and merges it there, the other options say where the branch is, and the checkout is removed only if this session opened it
- `README.md`, this file: rewritten for omp (install, seats, overrides, ovnfs, maintenance); upstream's multi-harness README is gone
- `tests/pi/test-pi-extension.mjs`, covers the extension's lifecycle (bootstrap on every request of every prompt, after a compaction summary, and none for subagents), the action table in `pi-tools.md`, the seat table against the names in `agents/*.md`, and the `.omp-plugin/plugin.json` manifest; the package-name assertion is gone (`scripts/check-npm-package.sh` checks the published name)
- `package.json`, the npm identity: `@loneexile/omp-superpowers`, `<upstream version>-omp.<n>` versions, a `files` allowlist (the extension, `skills/`, `agents/`), `publishConfig`, `omp`/`oh-my-pi` keywords; `main` is dropped, since it pointed at the OpenCode plugin this package does not ship
- Spec and plan paths, `docs/specs/` and `docs/plans/` instead of upstream's `docs/superpowers/specs/` and `docs/superpowers/plans/`: brainstorming's *Where it goes*, writing-plans' save path and handoff lines, and the example plan paths in executing-plans, subagent-driven-development and requesting-code-review. `.superpowers/` (the SDD workspace, brainstorm companion files) is unchanged. `scripts/check-npm-package.sh` fails if a shipped file names `docs/superpowers/`
- `CHANGELOG.md`, `.github/workflows/` (CI, npm release), `scripts/check-npm-package.sh`, new

</details>

Everything else is upstream, unmodified.

## Maintaining the fork

<details>
<summary><b>Syncing with upstream</b></summary>

```bash
git fetch upstream --tags
git rebase -X theirs upstream/main
git push --force-with-lease origin main
```

Expect conflicts in `skills/subagent-driven-development/`, `skills/brainstorming/`, `skills/writing-plans/`, `skills/executing-plans/`, `skills/requesting-code-review/SKILL.md`, `skills/finishing-a-development-branch/SKILL.md`, `.pi/extensions/superpowers.ts`, `pi-tools.md`, `README.md`, and `package.json` whenever upstream touches them, this fork rewrites those files rather than appending to them (README.md is never a partial conflict). A sync that takes upstream's side of executing-plans or requesting-code-review brings back "review after every task" text that contradicts subagent-driven-development's review list: keep the fork's lines. In `package.json` keep the fork's identity and set `version` to `<new upstream version>-omp.1`: CI's package check fails until the version's base matches the upstream version in `.claude-plugin/plugin.json`. `agents/`, the extension's mapping paragraph, the omp blocks in `using-git-worktrees`, and the ovnfs section in `finishing-a-development-branch` are additive.

A clean rebase is not the whole sync. Upstream's edits to text this fork replaced never reach the replacement, so read upstream's diff for those files and port what still applies. The v6.4.x sync needed two: `bash scripts/...` invocations in the SDD text, and `code-reviewer.md`'s new review rules. The v7.0.1 sync took the fork's side of brainstorming and ported the retune by hand, all but its small-change gate, and deleted upstream's `skills/subagent-driven-development/references/`; when upstream edits a file there, the rebase stops on a modify/delete conflict: keep it deleted (`git rm`), then read upstream's diff of that file for rule changes to port into the fork's SDD text. The reviewer reads the shared rubric and review policy at runtime. Carry compatible upstream review coverage improvements into those owners without restoring a fixed ladder or duplicate severity definitions.

`-X theirs` also merges, without a conflict, whatever upstream hunks do not touch the fork's lines, so a file the fork rewrote can come out as a mix of both. In the v7.0.2 sync that happened to brainstorming (four of upstream's retune hunks in the fork's text; 7.0.2-omp.1 restored the fork's file, and 7.0.2-omp.2 ported the retune deliberately) and to `tests/brainstorm-server/server.test.js`. The other way round, a conflict in `.pi/extensions/superpowers.ts` resolves to the fork's side: v7.0.2's fix that drops the `agent_end` disarm conflicted with the fork's `willContinue` check and was lost until ported by hand. After the rebase, compare each file both sides changed (`git diff --name-only <old base> <old fork head>` against the same for upstream) with the fork's last release and with upstream's new one, and decide each by hand. Upstream's `tests/sdd-helper-paths/test-sdd-helper-paths.sh` checks that the fork's rewritten SDD and executing-plans text still says to run each helper by its absolute path.

The fork changes upstream's `docs/superpowers/specs` and `docs/superpowers/plans` lines in brainstorming, writing-plans, executing-plans, subagent-driven-development and requesting-code-review. When upstream edits around one of them, `-X theirs` keeps the fork's whole conflicting hunk, so read upstream's diff of those lines and port the rest of the hunk. New upstream text naming `docs/superpowers/` fails `check-npm-package.sh` until it says `docs/specs/` or `docs/plans/`.

</details>

<details>
<summary><b>Testing a skill change</b></summary>

Skill changes need bounded live baseline/candidate behavioral evidence, not description recall or keyword assertions. Use immutable synthetic inputs with independently justified expectations and inspect actual tool/dispatch and verification outcomes. Run maintained-workstation evaluations through the installed `omp` launcher and its reviewed subscription profile; never copy credentials, introduce an API-key fallback or bypass source/configuration identity guards. Commit the candidate, update the deployment pin honestly, and distinguish candidate validation from acceptance. Record exact inputs, revisions, model/effort routing, outcomes and limitations; retain necessary sanitized evidence.

</details>

<details>
<summary><b>Releasing</b></summary>

1. Set `version` in `package.json`, move CHANGELOG.md's *Unreleased* entries under that version, commit, push, and wait for CI.
2. Publish a GitHub release for the tag `v<version>`; the release workflow (`.github/workflows/release.yml`) publishes it to npm through Trusted Publishing, with provenance:

```bash
v=$(node -p "require('./package.json').version")
awk -v h="## [$v]" 'index($0, h) == 1 {f = 1; next} f && /^(## )?\[/ {exit} f' CHANGELOG.md > /tmp/notes.md
gh release create "v$v" --target main --title "v$v" --notes-file /tmp/notes.md
```

</details>

<details>
<summary><b>Checking a new omp version</b></summary>

Before trusting a new omp release, re-check the harness facts this fork depends on, against the **running binary**, not an npm source tree that may lag it. `~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src` routinely lags `omp --version` (a 17.4.2 tree sat beside an 18.1.17 binary while this README was written, and the isolation setting had been renamed in between). omp's own system prompt changes too: 18.18.3's speed rules made agents build fully specified behavior changes without brainstorming until the extension said those rules don't cover an approval step, so re-run a fully specified never-small request after each omp update. The fork was first verified against omp 18.4.10; its vibe-mode text and the subagent check rule were re-checked against 18.4.12; the `task.isolation` notes against 18.11.0, live on 18.12.6, and again on 18.18.3 with ovnfs; the extension's per-prompt bootstrap, the helper scripts and the ovnfs paths live on 18.18.1; and the approval rule live on 18.18.3. To read the exact running version's source, pack it into a temp dir: `cd "$(mktemp -d)" && npm pack @oh-my-pi/pi-coding-agent@$(omp --version | cut -d/ -f2) && tar xzf *.tgz` (source under `package/src`). The live oracles are `omp config list --json` (every setting and its default), the `task` tool's own description in a session (agent roster, item fields), a `session_init.resolvedModel` line in a subagent transcript (what actually resolved), the docs at `omp read omp://`, and `grep -a` on the binary for an exact string when you need to know whether a code path exists.

</details>

## License

MIT, inherited from upstream. Not affiliated with obra / Prime Radiant.

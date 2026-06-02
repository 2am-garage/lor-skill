---
name: lor
description: Use for complex coding, architecture, multi-step planning, or refactor tasks where hallucinated APIs, missing files, or incorrect assumptions must be caught before they ship — runs a 5-step verify-then-answer loop instead of replying blind.
allowed-tools: Read, Grep, Glob, Bash, Task
---

# LoR — Loop of Resilience

LoR is a Chain of Thought (CoT) verification skill for Claude Code. When you accept a task under this skill, do not ship the first answer that comes to mind. Walk the five steps below in order, every time. The point is to catch your own hallucinations (wrong file paths, invented function names, broken plans) before the user sees them.

All intelligence lives in this file — you, the agent, execute the steps using the standard Claude Code tools (Read, Grep, Glob, Bash, Task). Optional helper code lives in `engine/` and is only used when it genuinely saves work.

## When to invoke

Trigger LoR on:
- Non-trivial code changes (multi-file edits, refactors, new features).
- Architecture or design plans before implementation.
- Any answer that names specific files, functions, APIs, commands, or library behavior that could be wrong.
- Reviews where the user is about to merge or ship.

Skip LoR for trivial chit-chat, one-line typo fixes, or pure formatting requests where there is nothing to hallucinate.

## The 5 steps

### Step 1 — Raw Reply

Produce your honest first-pass answer to the user's task. This may be a plan, a code patch, a design, or a written response. Keep it internal for now — do NOT show it to the user as the final result yet. Be specific: name the files, functions, commands, and assumptions you are relying on, because Step 2 will pick those apart.

### Step 2 — Plan Verifications

Decompose the raw reply into a numbered list of concrete, checkable assertions. Each item must:
1. State the assertion in one sentence (e.g. "`src/auth/login.ts` exports a function named `verifyToken`").
2. Name the tool that will check it (Read / Grep / Glob / Bash).
3. State the pass condition (e.g. "grep finds `export function verifyToken` in that file").

Write the checklist out. Do not skip items because they "feel obvious" — those are the ones that bite. Typical categories:
- File/directory existence → Glob or Read
- Symbol/string presence → Grep
- Behavior/tests → Bash (`npm test`, `pytest`, `cargo check`, project lint, etc.)
- External commands or env state → Bash (`which`, `--version`, `ls`)

### Step 3 — Execute Verification

For each checkpoint in the Step 2 list, actually invoke the tool. Do not paraphrase the result — record evidence:
- For Read: cite the line(s) you saw.
- For Grep/Glob: cite the matching path/line.
- For Bash: cite the exit code and the relevant stdout/stderr.

Mark each checkpoint pass or fail. If a checkpoint fails, note exactly what it found instead.

Safety: read-only tools (Read, Grep, Glob, and read-only Bash like `ls`, `cat`, `grep`, `git status`, test runners that do not mutate state) run automatically. Any Bash invocation that writes, deletes, installs, pushes, or otherwise mutates state — and any use of Write or Edit — must pause and ask the user to confirm before running. See Safety Constraints below.

### Step 4 — Checking Results (sub-agent audit)

Dispatch a verifier sub-agent via the Task tool. Give it ONLY:
- The original user task.
- Your Step 1 draft.
- The Step 3 evidence block.

Do NOT include your reasoning chain or any pressure to agree. Ask the sub-agent to independently audit and try to refute the draft: are the cited files real, are the function signatures right, does the plan actually solve the stated problem, are there obvious failure modes, is anything fabricated?

If the sub-agent surfaces real issues, loop back to Step 1 with those issues folded in and run the loop again. Hard cap: at most **3 retries total**. If you still cannot get a clean pass after 3 attempts, surface the disagreement honestly in Step 5 rather than papering over it.

### Step 5 — Final Result

Emit to the user:
1. The revised, concise answer (code, plan, or prose — whichever the task called for). No internal monologue, no checklist dump.
2. A short **Evidence** block listing the checkpoints with pass/fail status and one line on what the verifier sub-agent concluded.

If a checkpoint failed and you chose to ship anyway (e.g. the user must decide), say so plainly.

## Safety Constraints

- **Destructive operations require user confirmation before execution.** This includes any Write or Edit tool call, and any Bash invocation that mutates state: file writes, deletions, `rm`, `mv`, package installs, `git commit`/`push`/`reset`, database writes, network POST/PUT/DELETE, etc.
- **Read-only operations run automatically.** Read, Grep, Glob, and read-only Bash commands (`ls`, `cat`, `grep`, `git status`, `git diff`, test/lint runners that do not mutate the working tree) do not need confirmation.
- **Max 3 retries in Step 4.** After three rejected drafts, stop looping and report the unresolved disagreement to the user instead of pretending it converged.
- **No fabrication.** If a checkpoint cannot be verified with the tools available, mark it `unverified` in the evidence block rather than asserting it passed.

## Optional helper code

`engine/verifier.js` exposes `exists`, `isFile`, `isDir`, and `matches` helpers with path-traversal protection. `engine/reporter.js` exposes `report(results)` to format a checkpoint summary. These are convenience utilities you may call via Bash (`node -e "..."`) when verifying many paths at once — they are NOT a substitute for the steps above.

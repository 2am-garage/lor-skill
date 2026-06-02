# LoR (Loop of Resilience) — Claude Code Skill

LoR is a 5-step **Chain of Thought (CoT)** verification skill for Claude Code agents. Instead of letting the model ship its first-pass reply, LoR forces the agent through a draft → plan checks → run checks → independent sub-agent audit → final answer loop, so hallucinated file paths, invented APIs, and shaky plans get caught before they reach the user.

Keywords: Chain of Thought, CoT, verification, agent reliability, anti-hallucination, Claude Code skill.

## What it does

- Catches fabricated file paths, function names, and command flags.
- Forces evidence (Read / Grep / Glob / Bash output) for every load-bearing claim.
- Dispatches a fresh Task sub-agent to refute the draft before shipping.
- Caps at 3 retries so the loop terminates honestly instead of spinning.

## Installation

LoR is a standard Claude Code skill — drop it in one of the skill directories Claude Code already scans.

**Personal (all repos):**
```bash
cp -r . ~/.claude/skills/lor
# or symlink, if you want to keep editing it in place:
ln -s "$PWD" ~/.claude/skills/lor
```

**Project-scoped (one repo only):**
```bash
cp -r . /path/to/your/repo/.claude/skills/lor
```

**Convenience:**
```bash
./scripts/setup.sh
```
installs into `~/.claude/skills/lor`.

Restart your Claude Code session (or open a new one) so the skill is picked up.

## How to trigger

You don't have to type a slash command. Claude Code surfaces the skill automatically when the task looks like one LoR should handle: non-trivial code changes, architecture or planning work, multi-file refactors, or any answer that names specific files, functions, or commands that could be wrong. If you want to be explicit, just say something like "use the lor skill for this" in your prompt.

LoR will skip itself for chit-chat, one-line typo fixes, and pure formatting — there's nothing to hallucinate there.

## The 5-step process

1. **Raw Reply** — draft an honest first-pass answer (internal, not shown yet).
2. **Plan Verifications** — decompose the draft into numbered, checkable assertions, each paired with the tool that will verify it.
3. **Execute Verification** — actually run those checks with Read / Grep / Glob / Bash and record pass/fail evidence.
4. **Checking Results** — dispatch a fresh Task sub-agent to independently audit and try to refute the draft. Loop back if it finds real issues. Max 3 retries.
5. **Final Result** — emit the revised answer plus a short evidence block (which checkpoints passed/failed, what the sub-agent concluded).

Full instructions live in [`SKILL.md`](./SKILL.md).

## Safety

- Read-only operations (Read, Grep, Glob, read-only Bash) run automatically.
- Destructive operations (Write, Edit, Bash commands that mutate state) require user confirmation before execution.
- The Step 4 audit loop is capped at 3 retries; unresolved disagreement is surfaced honestly instead of hidden.

## Tests

```bash
npm test
```

Runs `node tests/test_lor.js`, which exercises the `verifier` and `reporter` helpers in `engine/`.

## Repository

https://github.com/2am-garage/lor-skill

## License

MIT.

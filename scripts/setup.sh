#!/bin/bash
# LoR (Loop of Resilience) — Claude Code skill installer
set -euo pipefail

cd "$(dirname "$0")/.."

TARGET_DIR="$HOME/.claude/skills/lor"

echo "Installing LoR skill to $TARGET_DIR ..."

mkdir -p "$TARGET_DIR"
cp -r engine/ SKILL.md package.json "$TARGET_DIR/"

echo "LoR installed successfully at $TARGET_DIR"
echo ""
echo "Tip: for a project-scoped install instead, copy or symlink this folder to"
echo "     ./.claude/skills/lor inside the target repository."

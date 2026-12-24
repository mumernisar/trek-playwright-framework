#!/bin/sh
# Runs one of the three Playwright agents without opening Claude Code, and keeps the transcript.
#   scripts/run-agent.sh planner|generator|healer <transcript-name> "<prompt>"
set -e
mkdir -p .ai-raw
claude -p "$3" --agent "playwright-test-$1" \
  --mcp-config .mcp.json --strict-mcp-config \
  --allowedTools "mcp__playwright-test,Read,Glob,Grep,LS,Edit(./tests/**),Write(./tests/**)" \
  --max-budget-usd 4 --output-format stream-json --verbose \
  < /dev/null > ".ai-raw/$2.jsonl"

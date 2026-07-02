#!/usr/bin/env bash
# PreToolUse hook (Edit|Write): si el cambio va a ocurrir sobre "main",
# crea y cambia automáticamente a una rama feature antes de que se aplique.
set -uo pipefail

CURRENT=$(git branch --show-current 2>/dev/null || true)
[ -z "$CURRENT" ] && exit 0

if [ "$CURRENT" = "main" ]; then
  BRANCH="feature/auto-$(date +%Y%m%d-%H%M%S)"
  git checkout -b "$BRANCH" >/dev/null 2>&1
  jq -n --arg b "$BRANCH" '{systemMessage: ("🌿 Estabas en main — se creó y cambió automáticamente a la rama " + $b + " para este cambio.")}'
fi

exit 0

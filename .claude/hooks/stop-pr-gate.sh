#!/usr/bin/env bash
# Stop hook: al terminar un turno, si hay cambios pendientes en una rama
# feature/*, corre la suite E2E completa y bloquea el fin del turno para
# pedirle a Claude que solicite aprobación explícita al usuario antes de
# hacer commit/push/gh pr create. Nunca hace push ni crea el PR por sí mismo.
set -uo pipefail

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

CURRENT=$(git branch --show-current 2>/dev/null || true)
[ -z "$CURRENT" ] && exit 0
[ "$CURRENT" = "main" ] && exit 0

STATUS=$(git status --porcelain)
AHEAD=$(git rev-list --count "main..$CURRENT" 2>/dev/null || echo 0)
if [ -z "$STATUS" ] && [ "$AHEAD" = "0" ]; then
  exit 0
fi

# Evita volver a preguntar en cada turno si ya se pidió aprobación para
# este mismo estado exacto (mismo HEAD + mismos cambios sin commitear).
STAMP_FILE=".git/.claude-pr-check-stamp"
STATE_HASH=$(printf '%s' "$STATUS" | shasum | cut -d' ' -f1)
STATE="$(git rev-parse HEAD 2>/dev/null)-$STATE_HASH"
LAST=$(cat "$STAMP_FILE" 2>/dev/null || true)
if [ "$STATE" = "$LAST" ]; then
  exit 0
fi
echo "$STATE" > "$STAMP_FILE"

if npm run test:e2e > e2e/.last-run.log 2>&1; then
  npm run test:e2e:allure:generate >> e2e/.last-run.log 2>&1
  jq -n --arg branch "$CURRENT" \
    '{decision: "block", reason: ("Las pruebas E2E completas (3 navegadores) PASARON en la rama " + $branch + ". Usa AskUserQuestion para pedir aprobación explícita al usuario antes de: hacer commit de cambios pendientes si los hay, git push -u origin " + $branch + ", y gh pr create --base main. No ejecutes push ni crees el PR sin esa aprobación explícita.")}'
else
  npm run test:e2e:allure:generate >> e2e/.last-run.log 2>&1
  jq -n --arg branch "$CURRENT" \
    '{decision: "block", reason: ("Las pruebas E2E completas están FALLANDO en la rama " + $branch + " (detalle en e2e/.last-run.log). Informa al usuario del fallo. NO propongas crear el PR ni hacer push todavía.")}'
fi

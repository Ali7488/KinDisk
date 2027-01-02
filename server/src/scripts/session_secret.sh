#!/usr/bin/env bash
set -euo pipefail

currDirectory="$(dirname "${BASH_SOURCE[0]}")"
parent="$(cd "$currDirectory/../.." && pwd)"
envFile="$parent/.env"

if [[ ! -f "$envFile" ]]; then
  echo "env file not found" >&2
  exit 1
fi

if grep -q '^SESSION_SECRET=.' "$envFile"; then
  echo "SESSION_SECRET is already set"
  exit 0
fi

SECRET="$(openssl rand -hex 32)"

if grep -q '^SESSION_SECRET=' "$envFile"; then
  sed -i "s/^SESSION_SECRET=.*/SESSION_SECRET=$SECRET/" "$envFile"
else
  echo >> "$envFile"
  echo "SESSION_SECRET=$SECRET" >> "$envFile"
fi

echo "SESSION_SECRET saved successfully"
exit 0

#!/bin/sh

set -eu

repo_root="$(git rev-parse --show-toplevel)"
source_hook="$repo_root/hooks/pre-commit"
target_hook="$repo_root/.git/hooks/pre-commit"

if [ ! -f "$source_hook" ]; then
  printf '%s\n' "install-hooks failed: ไม่พบ hooks/pre-commit ใน repo" >&2
  exit 1
fi

mkdir -p "$(dirname "$target_hook")"
cp "$source_hook" "$target_hook"
chmod +x "$target_hook"

printf '%s\n' "Installed pre-commit hook to $target_hook"

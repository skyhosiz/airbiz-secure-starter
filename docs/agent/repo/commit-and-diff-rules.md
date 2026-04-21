# Commit and Diff Rules

Use this file for git, diff, pre-commit, and repository hygiene rules.
`AGENTS.md` remains the canonical entry point.

## Commit Policy

- Do not recommend committing until the working tree is known.
- Before recommending commit, check or ask the user to check `git status`.
- If generated files or out-of-scope files are present, separate them first.
- Do not bundle unrelated work into one commit.
- Summarize commits by real work item.

## Pre-Commit Enforcement

The repository has a distributable hook source at:

- `hooks/pre-commit`

The local install script is:

- `scripts/install-hooks.sh`

After cloning, install the hook manually. In Git Bash/WSL:

```bash
./scripts/install-hooks.sh
```

On Windows PowerShell with Git Bash:

```powershell
& "C:\Program Files\Git\bin\bash.exe" ./scripts/install-hooks.sh
```

The hook blocks commits when:

- `docs/status/current-status.md` is not staged
- `docs/status/work-log.md` is not staged
- `test-results/` files are staged
- `*.tsbuildinfo` files are staged
- `git diff --cached --check` reports whitespace errors

## Diff Discipline

- Keep diffs reviewable.
- Avoid unrelated cosmetic churn.
- Do not touch production/test code during policy-doc refactors.
- If references or paths change, update only required references.
- Use `git diff --check` before commit.

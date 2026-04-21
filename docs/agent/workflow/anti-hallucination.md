# Workflow and Anti-Hallucination Rules

Use this file for status updates, work summaries, and commit preparation.
`AGENTS.md` remains the canonical entry point.

When asked to summarize work, update status, or prepare a commit, follow this
state machine without skipping steps:

## Step 1: Grounding

Run `git diff --staged`. If there is no staged diff, run `git diff`.
This diff is the source of truth for the status/work-log update.

## Step 2: Fact-Only Extraction

Extract content for `docs/status/work-log.md` and
`docs/status/current-status.md` only from the Step 1 diff.

Do not summarize from intent or conversation when writing status docs.

## Step 3: Drafting

Show the draft text that will be written to files before writing it.

## Step 4: Human Gate

Ask: `ยืนยันให้ทับไฟล์และ commit ไหม? (พิมพ์ OK)`

Do not edit real files or run commit commands until the user confirms with `OK`,
unless the user has explicitly granted permission for the current task to continue
without an additional OK.

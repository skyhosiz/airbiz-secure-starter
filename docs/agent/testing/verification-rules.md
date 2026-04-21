# Verification Rules

Use this file for verify commands, smoke tests, runtime data shape, and failure
interpretation. `AGENTS.md` remains the canonical entry point.

## PowerShell-First Testing

Verification commands should be runnable by the user in PowerShell.

When proposing smoke tests, split them into:

1. preflight / data selection
2. API check
3. web page check
4. required content check
5. expected result
6. pass condition
7. fail condition

Prefer:

- `Invoke-RestMethod`
- `Invoke-WebRequest -UseBasicParsing`
- `.Contains(...)`
- `[regex]::Matches(...)`
- `Format-Table -AutoSize`
- `ConvertTo-Json -Depth`

## Verify Command Robustness

Verification commands must be hard to misuse and must stop when initial data is
missing.

Do not:

- assume a list endpoint returns the same fields as a detail endpoint
- choose test data from fields not proven to exist in that response
- use null/empty variables before mutation
- conclude the app is broken when the verify script may have selected bad data

Before mutation:

1. Print the id/key of the selected object.
2. Check critical variables are not null or empty.
3. If a required field is not in list payload, fetch the detail endpoint first.
4. If a page may redirect, handle or explain 307/308 behavior.
5. If no valid sample object can be selected, stop and report that valid test data
   cannot be selected.

Recommended shape:

- preflight object selection
- happy path
- invalid input
- relation mismatch / authorization mismatch when relevant
- read-back verification

## Runtime Data-Shape Rule

Separate:

1. data shape from code reading
2. data shape from real response
3. unverified shape

Do not write verify commands from guessed response shapes.
If endpoints have similar names, do not assume payloads are identical.

To use a field from a real response, have at least one of:

- code path proof showing select/include of that field
- printed real response output

If shape is unknown, ask the user to inspect first with commands such as:

- `ConvertTo-Json -Depth 6`
- `Format-List *`
- `Get-Member`

## Failure Interpretation

When verification fails, classify it first:

1. app failure
2. verify script failure
3. environment failure

Treat it as verify script failure first when:

- critical variables are null/empty
- the URL has missing segments
- a field is used that the response does not include
- the selected sample object has the wrong relation
- the page redirects because the path/input is incomplete

Do not conclude route/app failure immediately if preflight is not valid or response
shape has not been inspected.

Use precise language:

- `verify script fail`
- `app fail`
- `env/runtime fail`

# Agent project conventions

## Code organization
Split large files and functions into multiple files. When a function grows beyond ~50 lines or a file beyond ~200 lines, extract cohesive groups into their own file.

## Naming conventions
Name every identifier according to the project's domain vocabulary — not generic programming terms. A function that calculates a loan's interest is `computeLoanInterest`, not `calculateValue`. A variable holding a user's subscription tier is `subscriptionTier`, not `userType`. A constant representing the maximum retry count for an SQS queue is `MAX_SQS_RETRIES`, not `MAX_RETRIES`.

- Use the domain language from the spec, schema, or product terminology.
- Prefer specific over generic: `orderStatus`, `paymentMethod`, `deployTarget`, `cacheTtlSeconds`.
- Align names with the nouns and verbs of the business domain, not with implementation mechanics.

## Git conventions

When a change touches multiple distinct concerns, split it into one commit per logical step. Each commit must compile, pass lint, and leave the project in a valid state.

- **Concerns**: refactoring, new logic, tests, renames/moves, formatting, dependency changes, docs — each goes in its own commit.
- **Order**: refactors → feature code → tests. Never mix a refactor, a feature, and formatting in the same commit.
- **Messages**: imperative mood, capitalized, no period. Use Conventional Commits when it adds clarity (e.g., `feat(auth): add refresh token rotation`, `refactor(db): extract connection pool`).
- **Granularity**: if a single file has changes for two concerns, use `git add -p` to stage only the relevant hunks.
- **Amending**: never amend a pushed commit. For local commits, amend only if the message was wrong or the change is trivially part of the same concern.

## String literals
Extract all meaningful string literals into named constant objects in a dedicated `constants.ts` file. Group by domain.

Use `as const` so TypeScript narrows to literal types. Always reference the constant, never the raw string.

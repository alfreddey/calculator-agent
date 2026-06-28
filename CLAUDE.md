# Agent project conventions

## String literals
Extract all meaningful string literals into named constant objects in a dedicated `constants.ts` file. Group by domain.

Use `as const` so TypeScript narrows to literal types. Always reference the constant, never the raw string.

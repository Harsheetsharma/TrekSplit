# Contributing to TrekSplit

Thanks for helping improve TrekSplit. The project is intended to stay useful, accessible, and easy to self-host.

## Workflow

1. Fork the repository and create a branch from `main`.
2. Run `npm install`.
3. Add focused tests for behavior changes.
4. Run `npm run typecheck`, `npm run test`, and `npm run build`.
5. Open a pull request with a clear summary and screenshots for UI changes.

## Code Guidelines

- Keep domain logic in `src/lib` and cover it with unit tests.
- Validate all API inputs with Zod.
- Prefer shadcn/ui primitives for accessible interface pieces.
- Keep Supabase policies least-privilege and include migrations for schema changes.
- Avoid committing secrets, generated reports, or local Supabase state.

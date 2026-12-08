# Contributing

Thanks for your interest in Codexion Visualizer. Bug reports, ideas, new validator rules and pull requests are welcome.

By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Reporting a bug or suggesting an idea

Open an issue with the templates provided. For a bug, say what you did, what you expected and what happened. A command and log that reproduce it help most: a **Share Snapshot** link is the easiest way to send both.

Security issues are the exception: report them privately, as described in [SECURITY.md](SECURITY.md).

## Making a change

1. For anything larger than a small fix, open an issue first so we can agree on the approach.
2. Set up the project with [Getting started](docs/getting-started.md). Most changes only need `npm run dev`, no backend.
3. Make your change on a branch, with tests where it makes sense (`src/core/__tests__/`, `src/lib/__tests__/`, `api/_utils/__tests__/`).
4. Run `npm run lint && npm test && npm run build`. It runs what CI runs: ESLint, the Vitest suite, and the strict TypeScript check with the production build.
5. Open a pull request that explains what changes and why.

New validation check? Follow [Adding a validator rule](docs/adding-a-validator-rule.md).

## Conventions

- TypeScript in strict mode. Imports use the `@/` alias for `src/`.
- Logic that does not need React goes in `src/core/` or `src/lib/`, with tests. Components only render.
- UI is built with Tailwind CSS and the shadcn/ui primitives in `src/components/ui/`; reuse the existing design tokens in `src/index.css` instead of raw colors.
- API routes validate input with `api/_utils/validation.ts`, rate limit with `rateLimit`, and report errors through `sendError`.
- Code, comments and UI text are in English.
- Comments explain why, not what the code does.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `feat(scope): …`, `fix(scope): …`, `docs: …`.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).

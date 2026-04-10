# Contributing to Spraxium MDX

Thank you for your interest in contributing to this project. This document explains how to get started and what to expect.

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- [pnpm](https://pnpm.io/) 8 or later
- [VS Code](https://code.visualstudio.com/) 1.90 or later

## Development Setup

```bash
git clone https://github.com/spraxium/spraxium-mdx.git
cd spraxium-mdx
pnpm install
pnpm compile
```

Press `F5` in VS Code to launch the Extension Development Host.

## Project Structure

```
src/
  extension.ts              - activation entry point
  constants/                - shared constants (MDX_SELECTOR, etc.)
  utils/                    - shared utilities (tab-width, etc.)
  completions/              - autocomplete provider and strategies
  diagnostics/              - diagnostic rules and provider
  hovers/                   - hover documentation provider
  parsers/                  - MDX tag and frontmatter parsers
  registry/                 - component registry and type definitions
syntaxes/
  spraxium-mdx.tmGrammar.json - TextMate grammar injection
  mdx.tmGrammar.json          - base MDX grammar
snippets/
  spraxium-mdx.code-snippets  - MDX component snippets
```

## Conventions

- **TypeScript**: strict mode, no `any`, prefer `Array<T>` over `T[]`
- **Formatting**: handled by [Biome](https://biomejs.dev/), run `pnpm biome check` before committing
- **Commits**: follow [Conventional Commits](https://www.conventionalcommits.org/) (see table below)
- **Exports**: every folder with multiple files must expose a barrel `index.ts`
- **Comments**: only add comments when they explain *why*, not *what*

### Commit Types

| Type           | When to use                                               |
| -------------- | --------------------------------------------------------- |
| ✨ `feat`      | New feature or capability                                 |
| 🐛 `fix`       | Bug fix                                                   |
| 📝 `docs`      | Documentation changes only                                |
| 🎨 `style`     | Formatting, whitespace, no logic change                   |
| ♻️ `refactor`  | Code restructuring without adding features or fixing bugs |
| ⚡ `perf`      | Performance improvement                                   |
| ✅ `test`      | Adding or updating tests                                  |
| 🔧 `chore`     | Tooling, dependencies, build config                       |
| 👷 `ci`        | CI/CD pipeline changes                                    |
| ⏪ `revert`    | Reverts a previous commit                                 |

Examples: `feat(completions): add prop value suggestions`, `fix(grammar): correct close tag scope`

## Submitting Changes

1. Fork the repository and create a branch from `main`
2. Make your changes and run `pnpm compile` to confirm no TypeScript errors
3. Run `pnpm biome check` and fix any linting issues
4. Open a Pull Request with a clear description of what was changed and why

## Adding a New Component

1. Add the component name to the `COMPONENTS` array in `src/registry/constants/component.definitions.ts`
2. Define its props (name, type, required flag, enum values if applicable)
3. Update the regex alternation in `syntaxes/spraxium-mdx.tmGrammar.json` (both `spraxium-open-tag` and `spraxium-close-tag`)
4. Add a snippet to `snippets/spraxium-mdx.code-snippets`

## Reporting Issues

Open an issue on [GitHub](https://github.com/spraxium/spraxium-mdx/issues) with:
- VS Code version
- Extension version
- Steps to reproduce
- Expected vs. actual behavior

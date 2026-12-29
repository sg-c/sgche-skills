# sgche-skills

`sgche` is a Codex plugin with two skills.

| Skill | What it does |
| --- | --- |
| [`sgche:hire-manager`](skills/hire-manager/SKILL.md) | Manage one project across a conversation, delegate tasks, and track delivery in a private ledger. |
| [`sgche:setup-code-style`](skills/setup-code-style/SKILL.md) | Set up Python and TypeScript style guides and fill gaps in static checks with Ruff and ty for Python or Biome and `tsc --noEmit` for TypeScript. |

## Install

```sh
codex plugin marketplace add sg-c/sgche-skills
codex plugin add sgche@sgche-skills
```

To install from a local checkout, run these commands from the repository root.

```sh
codex plugin marketplace add .
codex plugin add sgche@sgche-skills
```

## TypeScript development

Follow the [TypeScript code style guide](skills/setup-code-style/assets/typescript.md).
From the repository root, install the development tools and run lint, formatting,
and type checks.

```sh
pnpm install --frozen-lockfile
pnpm check
```

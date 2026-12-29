# sgche-skills

`sgche` is a Codex plugin with three skills.

| Skill | What it does |
| --- | --- |
| [`sgche:hire-manager`](skills/hire-manager/SKILL.md) | Manage one project across a conversation, delegate tasks, and track delivery in a private ledger. |
| [`sgche:setup-code-style`](skills/setup-code-style/SKILL.md) | Set up Python and TypeScript style guides and fill gaps in static checks with Ruff and ty for Python or Biome and `tsc --noEmit` for TypeScript. |
| [`sgche:web-e2e`](skills/web-e2e/SKILL.md) | Explicitly request a test plan for a local web app, revise executable YAML cases, or replay a wave with a captioned video per attempt and an HTML report. |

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

Run `pnpm fix` to apply safe lint fixes and formatting.

## Python development

Follow the [Python code style guide](skills/setup-code-style/assets/python.md).
Use Python 3.12 or newer and run these commands from the repository root.

```sh
uv sync --locked
uv run --no-sync ruff check .
uv run --no-sync ruff format --check .
uv run --no-sync ty check
```

Run `uv run --no-sync ruff check --fix .` and
`uv run --no-sync ruff format .` to apply safe lint fixes and formatting.

The [Code checks workflow](.github/workflows/code-checks.yml) runs on pushes and
pull requests. It installs the locked dependencies, applies safe fixes and
formatting, and runs the checks. If a fixer changes tracked files, the job
prints the diff and fails so the changes can be committed to the branch.

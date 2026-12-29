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

## Web acceptance testing

Ask Codex to “Use sgche:web-e2e to plan wave 1 for checkout and show me the cases.” After reviewing the plan, ask it to execute that wave. The [runner guide](skills/web-e2e/references/runner.md) covers local setup, replay, reports and optional S3 export. The [case format](skills/web-e2e/references/cases.md) includes an executable YAML example.

To exercise the runner against a disposable local server, use Node 24, install the browser and run the integration tests. Set `FFMPEG_PATH` to an absolute FFmpeg executable with libx264 and subtitles support to require MP4 generation in the tests.

```sh
pnpm exec playwright install chromium --only-shell
pnpm test:web-e2e
```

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

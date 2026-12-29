# sgche-skills

This repository publishes the `sgche` plugin for Codex. See [README.md](README.md) for the skill list and installation commands.

## Layout

- `.agents/plugins/marketplace.json` lists the plugin in the Codex marketplace.
- `.codex-plugin/plugin.json` declares plugin metadata and the skill directory.
- `skills/<skill-name>/SKILL.md` defines a skill.

When changing the plugin or its skills, bump `version` in `.codex-plugin/plugin.json`.

## Skill conventions

Each `SKILL.md` uses YAML frontmatter with a `name` and a `description` that explains what the skill does and when it should trigger. For skills with side effects, such as committing changes or closing issues, state in both the description and body that they require explicit invocation. Codex plugin validation rejects the `disable-model-invocation` frontmatter field.

A skill must preserve the files and instructions of any skills it composes with.

## TypeScript

Follow the [TypeScript code style guide](skills/setup-code-style/assets/typescript.md)
and run `pnpm check` after changing TypeScript files.

## Python

Follow the [Python code style guide](skills/setup-code-style/assets/python.md)
and run the [Python checks](README.md#python-development) after changing Python files.

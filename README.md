# sgche-skills

`sgche` is a Codex plugin with two skills.

| Skill | What it does |
| --- | --- |
| [`sgche:hire-manager`](skills/hire-manager/SKILL.md) | Manage one project across a conversation, delegate tasks, and track delivery in a private ledger. |
| [`sgche:setup-code-style`](skills/setup-code-style/SKILL.md) | Set up a project code style guide and static checks. The current language profile is Python. |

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

---
name: setup-code-style
description: "Set up project style guides and checks when the user explicitly requests code style setup."
---

# Set up code style

Use this skill for explicit requests to set up code style. Preserve unrelated instructions, configuration, and dependencies.

## Supported languages

| Language | Guide asset | Checks and configuration |
| --- | --- | --- |
| Python | [python.md](assets/python.md) | [Python checks](references/python-checks.md) |
| TypeScript | [typescript.md](assets/typescript.md) | [TypeScript checks](references/typescript-checks.md) |

Add future languages as rows with their own assets and, where applicable, check references.

## Workflow

1. Inspect the project's source, guides, agent instructions, dependency manager, configuration, and check commands. Use the languages the user names or infer them from the source. Treat `ts` as TypeScript. Look for handwritten `.ts`, `.tsx`, `.mts`, or `.cts` files in scope. Ignore generated declarations when inferring languages. Ask if the target or languages are unclear. If a language lacks a profile, explain the gap and ask how to proceed.
2. Read only the local guide and check reference for each language in scope. Use them as the defaults and adapt the rules, examples, and links to the project's instructions, conventions, and checks. Work from the local assets without fetching upstream style guides. Name each new guide `code-style-{language}.md` using the lowercase, hyphenated language name. Use the project's documentation folder or default to `docs/`, as in `docs/code-style-typescript.md`.
3. If a guide already covers the language, add missing compatible rules there and keep its links, regardless of filename. In a multi-language guide, update the relevant section. Preserve guides and links for other languages. If the guide's scope or a rule conflict is unclear, explain the issue and ask before writing competing rules.
4. Add a short relative guide link to the applicable `AGENTS.md` if needed. Keep existing text and links, avoid duplicates, and respect symlinks. Create `AGENTS.md` if useful. Follow the language's check reference and use the project's dependency manager. For guide-only profiles, use the project's check commands and configuration.
5. Run applicable checks and tests, and verify guide links. Check that a repeat setup would add no duplicate rules, links, dependencies, or configuration. Report files changed, adaptations, conflicts, and failed or skipped checks.

---
name: setup-code-style
description: "Set up project style guides and checks when the user explicitly requests code style setup."
---

# Set up code style

Use this skill only on explicit request. Preserve unrelated instructions, configuration, and dependencies.

| Language | Guide | Checks |
| --- | --- | --- |
| Python | [python.md](assets/python.md) | [Python checks](references/python-checks.md) |
| TypeScript | [typescript.md](assets/typescript.md) | [TypeScript checks](references/typescript-checks.md) |

## Workflow

1. Inspect the source, guides, agent instructions, dependency manager, configuration, and check commands. Use the requested languages or infer them from source. Treat `ts` as TypeScript. Look for handwritten `.ts`, `.tsx`, `.mts`, or `.cts` files in scope and ignore generated declarations. Ask when the target or languages are unclear. Explain any missing profile and ask how to proceed.
2. Read only the local guides and check references for the languages in scope. Use them as defaults without fetching upstream guides. Adapt the rules, examples, and links to project instructions, conventions, and checks.
3. Add missing compatible rules to a guide that already covers the language, even if its filename is generic. In a multi-language guide, edit the relevant section. Keep existing filenames and links. Preserve guides for other languages. If the guide's scope or a rule conflict is unclear, explain and ask before writing competing rules. Name a new guide `code-style-{language}.md` using the lowercase, hyphenated language name. Put it in the project's documentation folder or default to `docs/`, as in `docs/code-style-typescript.md`.
4. Add a short relative guide link to the applicable `AGENTS.md` if needed. Preserve its text and links, avoid duplicates, and respect symlinks. Create `AGENTS.md` if useful. Follow the check reference and use the project's dependency manager. For guide-only profiles, use the project's check commands and configuration.
5. Run applicable checks and tests. Verify guide links and confirm that rerunning setup adds no duplicate rules, links, dependencies, or configuration. Report changed files, adaptations, conflicts, and failed or skipped checks.

---
name: setup-code-style
description: "Install project code style guides and language-specific static checks when the user requests code style setup."
---

# Set up code style

Install guides and static checks when requested. Ordinary coding requests do not trigger this skill. Preserve unrelated instructions, configuration, and dependencies.

## Supported languages

| Language | Guide asset | Checks and configuration |
| --- | --- | --- |
| Python | [python.md](assets/python.md) | [Python checks](references/python-checks.md) |

Add future languages as rows with their own assets and, where applicable, check references.

## Workflow

1. Inspect the target's languages, guides, agent instructions, dependency manager, configuration, and documented checks. Use languages specified by the user; otherwise infer them from the project. Ask if the target or intended languages are unclear. For unsupported languages, explain the gap and ask for a profile or direction; do not substitute another language.
2. For each supported language, read its catalog entries. Use the guide as a baseline, retaining its actionable rules and examples. Adapt references to the target. Normalize the catalog language name to a lowercase hyphenated slug, and default to `docs/code-style-{language}.md`, such as `docs/code-style-python.md`. Use the project's established documentation location when appropriate. Distinct languages get distinct paths.
3. Reuse an existing single-language guide and its links, including a generic filename. Merge compatible missing rules without duplicating or replacing unrelated guidance. If a generic guide already covers multiple languages, preserve it and its links; merge language rules into the appropriate existing sections where their scope is clear. If scope or conflicts are ambiguous, report them and ask before creating competing policy. Do not create a second guide for a language already covered.
4. Add a short relative guide link to the applicable `AGENTS.md` if needed. Preserve existing text and links, avoid duplicates, and respect symlinks. Create the file if useful. Apply the language's checks reference, merging settings and using the existing dependency manager. Do not overwrite existing settings or add unrelated configuration.
5. Run applicable checks and tests, and check links. Check that repeating setup would add no duplicate rules, links, dependencies, or configuration. Report files, adaptations, conflicts, and any failed or skipped checks.

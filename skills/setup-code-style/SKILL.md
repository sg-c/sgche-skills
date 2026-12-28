---
name: setup-code-style
description: "Install or initialize a project code style guide from a bundled language profile when the user asks for one."
---

# Set up code style

Install a guide when the user requests one, using the target project's existing instructions and conventions. Ordinary code-writing requests do not trigger this skill. Do not modify unrelated files or edit tool configuration.

1. Inspect the target project's language, existing style guides, agent instructions, and documented checks. Use the user's specified language if given. If the language or target is unclear, ask. If there is no matching bundled profile, explain that it is unsupported and ask for a profile or further direction; do not substitute another language.
2. For Python, read [the Python profile](assets/python.md). It is the baseline for the guide. Keep its actionable rules and examples, adapting paths and references to checks that the target actually documents. Refer to Ruff or ty only if the project documents them. Do not edit their configuration. Additional languages can supply their own assets and routing here.
3. For a project without a guide, create `docs/code-style.md`, unless the project has a more suitable documentation location. For an existing guide, preserve unrelated guidance and merge compatible missing rules into it. Follow existing project decisions where they conflict; report material conflicts instead of silently replacing them. Do not create a second competing guide.
4. If an `AGENTS.md` link would make the guide discoverable, add a short relative link to the applicable instructions. Preserve existing text and avoid duplicate links. Create `AGENTS.md` only when useful. Respect existing symlinks and instructions on where to edit.
5. Re-read the resulting guide and instructions. Check relative links and confirm that a repeat invocation would add no duplicate rules or links. Report the files changed, project-specific adaptations, and any conflicts or unsupported languages.

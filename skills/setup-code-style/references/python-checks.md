# Python checks

Use Ruff for lint and format checks and ty for type checking. Tests remain necessary to verify behavior.

Inspect existing Ruff and ty configuration, dependency declarations, lockfiles, and check commands first. Use the project's dependency manager and development dependency convention to add missing tools and update its lockfile where applicable. Preserve version constraints, settings, excludes, ignores, and check commands. If no dependency convention is clear, ask before choosing one.

If the project uses a lockfile, check whether it is current before changing dependencies, for example with `uv lock --check`. Distinguish a confirmed stale lockfile from an inconclusive check caused by offline access, authentication, or missing metadata. If the lockfile is stale, its status is inconclusive, or an update introduces unrelated runtime or platform changes, preserve the original lockfile and defer dependency changes that require updating it. Use a documented alternative development installation if available and verify the new checks; otherwise report the blocker and defer tool installation. A frozen install cannot add dependencies absent from the old lockfile.

Enable Ruff rules `B006`, `B012`, `G001`, `G002`, `G003`, `G004`, and `SIM115`. Merge them into the effective Ruff lint selection, such as an existing `extend-select` array. Preserve existing selections and explicit exclusions; report conflicts instead of silently overriding them. Respect the configuration file and precedence the project already uses. If no Ruff configuration exists, this is a minimal starting point in `pyproject.toml`:

```toml
[tool.ruff.lint]
extend-select = ["B006", "B012", "G001", "G002", "G003", "G004", "SIM115"]
```

Do not copy a different project's Python version, package dependencies, import bans, or exclusions. Use existing ty configuration; add only settings supported by the target's layout and documented requirements. Add the following checks to the project's existing check instructions or runner, using its environment and command prefix:

```sh
ruff check .
ruff format --check .
ty check
```

Run them and the relevant tests. Report failures and do not silently reformat unrelated code or weaken rules to make existing violations pass.

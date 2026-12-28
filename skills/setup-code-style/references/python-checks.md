# Python checks

Use Ruff for lint and format checks, ty for type checks, and tests for behavior.

Inspect existing tool configuration, dependency declarations, lockfiles, and check commands. Use the project's dependency manager and development dependency convention to add missing tools and update any lockfile. Keep existing version constraints, settings, excludes, ignores, and commands. Ask if the dependency convention is unclear.

Check any existing lockfile for staleness before changing dependencies, for example with `uv lock --check`. Distinguish a confirmed stale lockfile from an inconclusive check due to offline access, authentication, or missing metadata. Preserve the lockfile and defer dependency changes that require updating it if it is stale, its status is inconclusive, or a proposed update introduces unrelated runtime or platform changes. If the project documents an alternative development installation, use it and verify the new checks. Otherwise report the blocker and defer tool installation. A frozen install uses only dependencies in the existing lockfile.

Enable `B006`, `B012`, `G001`, `G002`, `G003`, `G004`, and `SIM115` in the effective Ruff lint selection, such as an existing `extend-select` array. Keep existing selections and explicit exclusions and report conflicts. Respect the project's configuration file and precedence. If Ruff has no configuration, use this starting point in `pyproject.toml`.

```toml
[tool.ruff.lint]
extend-select = ["B006", "B012", "G001", "G002", "G003", "G004", "SIM115"]
```

Use the target project's Python version, package dependencies, import bans, and exclusions. Use its existing ty configuration and add only settings supported by its layout and documented requirements.

Add these checks to the existing runner or instructions, using the project's environment and command prefix.

```sh
ruff check .
ruff format --check .
ty check
```

Run these checks and relevant tests. Report failures, keep the rules in force, and limit formatting changes to the requested scope.

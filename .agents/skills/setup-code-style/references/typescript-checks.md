# TypeScript checks

Use Biome for missing lint and format checks and `tsc --noEmit` for missing type checks. Keep the tools the project already uses for each check.

## Inspect existing coverage

Read the package and workspace manifests, tool configurations, `tsconfig` files, check scripts, and CI jobs. Follow shared configuration, task runners, and framework commands to see which TypeScript files each check covers. A build counts as a type check only if it actually runs the type checker. A TypeScript dependency or a transpile-only build leaves type checking open.

Decide which check is missing for each package or file scope. Preserve ESLint or another linter where it applies, Prettier or another formatter where it applies, and existing compiler or framework type checks. Keep deliberate exclusions, including generated files, vendor files, and build output. Reuse the project's configuration if it has a tool but lacks a check command. Add Biome only for the lint or format coverage still missing.

## Use project dependencies

Use the project's package manager and workspace conventions. Find them in `packageManager`, lockfiles, and CI. Add missing tools as dev dependencies at the package or workspace root that will run them. Reuse the installed `@biomejs/biome` and `typescript` versions where applicable. Use a compatible Biome 2 release for a new configuration based on the example below. Run tools through package scripts or the project's local runner so the commands use the project's installed binaries.

Before changing dependencies, check an existing lockfile against the current manifests with the package manager's frozen or immutable install in a disposable copy. If the lockfile is stale, its status is inconclusive, or the update introduces unrelated changes, preserve the lockfile and defer the dependency change. Use a documented alternative development installation if available. If the dependency manager or workspace install location is unclear, ask before changing dependencies.

## Configure Biome

Use the effective `biome.json` or `biome.jsonc` if the project has one. Keep inherited settings and explicit disables. If the existing configuration prevents a missing check from running in scope, report the gap before overriding a project choice.

For a new Biome 2 configuration where both lint and format checks are missing, start with the following settings. Biome enables its recommended lint rules by default.

```json
{
  "files": {
    "includes": ["**/*.{ts,tsx,mts,cts}"]
  },
  "formatter": {
    "indentStyle": "space",
    "indentWidth": 2
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "semicolons": "always"
    }
  },
  "assist": {
    "enabled": false
  }
}
```

Adapt the formatter to the project's style and EditorConfig conventions. Limit `files.includes` to in-scope TypeScript and exclude generated and vendor paths and build outputs. In Git projects, enable `vcs.enabled`, set `vcs.clientKind` to `"git"`, and use `vcs.useIgnoreFile` where the Git ignore rules reflect the check scope. If lint and format apply to different paths, narrow them with `linter.includes` and `formatter.includes` or package-level configuration.

For a lint-only Biome setup, set `formatter.enabled` to `false` in new configuration, omit formatter style settings, and use `biome lint` with the source paths. For a format-only setup, set `linter.enabled` to `false` and use `biome format` with the source paths. Keep assist disabled in new configuration so Biome leaves import ordering to the project. If ESLint already enforces formatting rules, match those rules when adding a formatter. Keep tool settings and commands that serve other scopes.

## Configure type checks

Reuse the project's type-check command, including any framework-specific checker. For a plain TypeScript project without an existing check, use local `tsc` with the config that owns the source. Use `tsc --project tsconfig.json --noEmit` if that file is the correct config. Pass `--noEmit` on the command line to preserve build output settings. Confirm the effective options and source files with `tsc --showConfig --project <config>`. If the config sets `noCheck`, use a check config or pass `--noCheck false` to a compiler version that supports it. TypeScript may still write a `.tsbuildinfo` cache for incremental projects. Use the project's cache location or, for a standalone non-composite project, disable incremental mode for the check if the effective config allows it.

If the root config lists only project references, check the relevant source projects with their own configs when they can be checked independently. Use the project's build prerequisites or framework runner when checks depend on generated declarations, referenced output, or framework-generated types. A check against the solution config alone can miss its source projects. If the correct config, prerequisites, or compiler options are unclear, report the blocked type check. A project with no usable `tsconfig` can still get lint and formatting checks. Add a type check after confirming the required compiler options and source scope.

## Add and run the checks

Add missing commands to the project's existing check runner or check instructions. Look for an equivalent command before adding a script. If the intended script name is already in use for another command, keep it and choose an unused name for the new check. For a new setup with source under `src`, use these commands from the package root. Use the project's local tool invocation, source paths, and config path.

```sh
biome lint src
biome format src
tsc --project tsconfig.json --noEmit
```

Use Biome without `--write` or `--fix`. Run existing checks in check-only mode and run relevant tests. Verify that the commands cover the intended files. Report diagnostics and skipped checks. Keep source rewrites within the user's requested scope. A repeat setup should add no duplicate dependencies, configuration, or check commands.

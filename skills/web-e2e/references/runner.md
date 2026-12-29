# Running a wave

## Prepare

Work from the target application's root. In the commands below, replace `<skill>` with the directory that contains this skill's `SKILL.md`. Use Node 24 or Node 22.18+ with native TypeScript support, pnpm 11, a compatible Chromium headless shell, and an FFmpeg build with libx264 and the subtitles filter. Use the project's existing toolchain when compatible. Captioning requires the FFmpeg build described here even when the Playwright media binary is installed.

```sh
node "<skill>/scripts/stage.ts"
pnpm --dir .e2e/.runtime install --ignore-workspace --ignore-scripts --frozen-lockfile
pnpm --dir .e2e/.runtime exec playwright install chromium --only-shell
node .e2e/.runtime/cli.ts doctor
```

The staging command copies the bundled runner to a directory marked as disposable. Run the command again after each plugin upgrade. Preserve the application's manifests, lockfiles and ignore rules. Exclude `.e2e/.runtime/`, `.e2e/runs/` and `.e2e/.auth/` from version control. Keep cases and targets under version control. Use project tooling for test accounts and fixtures. Never put live secrets in case files, URLs or screenshots.

You can set `FFMPEG_PATH` to an absolute executable path and `E2E_FONT` to a font family. The default is Microsoft YaHei on Windows, PingFang SC on macOS and Noto Sans CJK SC on Linux. Check that the font is installed. For Linux cloud images, prepare browser system libraries, FFmpeg and fonts during environment setup. Playwright supports `install --with-deps chromium --only-shell` where OS package installation is authorized. Check that setup can reach the browser download hosts. Start services on the same machine as the runner. In a cloud task, `localhost` refers to the task environment.

## Execute

Read the application's startup and health-check instructions. Do not run project-supplied setup or data reset commands against unverified production resources. Keep background process handles and stop only services you started. When the frontend and backend run separately, use `--allow-origin http://127.0.0.1:8000` for each required local backend. The runner limits browser requests to configured loopback origins. Servers can still contact external services. Check the backend configuration too.

```sh
node .e2e/.runtime/cli.ts check
node .e2e/.runtime/cli.ts check --wave 1 --case T002
node .e2e/.runtime/cli.ts run --url http://127.0.0.1:3000 --wave 1 --case T002
```

Omit `--case` to run the approved wave, or repeat it to select several IDs. Each run accepts exactly one wave. The runner never starts the next wave automatically. Add `--retries 1` or `--retries 2` only at the user's request and only for safe, repeatable assertion failures. The runner marks a case FLAKY if it passes on retry. Never rerun a purchase or submission without a known way to reset it.

## Interpret and preserve

- Exit code 0 means the cases passed with complete evidence. Code 1 means FAIL or FLAKY. Code 2 means invalid setup, BLOCKED or ERROR. Code 3 means all cases passed with incomplete evidence. Always check each attempt's `videoStatus`. An unreachable app is BLOCKED. Diagnose any locator or action exception. For a failed expectation, inspect the mismatch between the expectation and the observation.
- Each run directory contains `run.json` and `report.html`. The manifest records case and target snapshots, Git HEAD if available, the platform and the browser. Git HEAD omits uncommitted changes. The report uses relative links. Each `attempts/<uuid>/` directory holds step observations and times, checkpoint images, any sampled motion, subtitles and one `review.mp4` if encoding succeeds. Open the HTML locally or use a private HTTP preview restricted to the run directory. Do not expose the application workspace.
- Test times exclude post-processing. The runner samples motion from a rolling window of at most 2.4 seconds and 16 MiB. A step screenshot can add to execution time. Freeze frames give viewers more time to read and appear only in the review copy. Missing motion or encoding errors leave gaps in the evidence regardless of the assertion outcomes. Do not invent missing frames.
- For a new case, inspect at least one expected step and the final assertion. Review every failed step. Keep raw identifiers and attempt paths together. Summarize the result, compare failed expectations with observations and explain how to open the report.

## Optional S3 archive

Keep artifacts local unless the user explicitly authorizes upload to a private bucket and project prefix. Check the exact run directory for secrets, sensitive screens, unexpected files and symlinks. Use the configured AWS identity and keep keys out of files. Replace the placeholders with a unique run ID and the approved destination. Use `--dryrun` first.

```sh
aws s3 cp ".e2e/runs/<id>/" "s3://<bucket>/<project>/runs/<id>/" --recursive --no-follow-symlinks --exclude run.json --dryrun
```

For an authorized upload, repeat the command without `--dryrun` and verify it succeeds. Copy the top-level `run.json` to the same prefix last to mark the upload complete. Verify the uploaded keys and sizes. Store object keys separately from temporary signed URLs. Keep the original local evidence if the transfer fails. For cloud tasks, export the evidence to durable storage before the workspace expires.

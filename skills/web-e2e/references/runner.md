# Running a wave

## Prepare

Work from the target application root. Locate this skill through its SKILL.md directory, represented below by `<skill>`. Use Node 24 or Node 22.18+ with native TypeScript support, pnpm 11, a compatible Chromium headless shell, and an FFmpeg build with libx264 and the subtitles filter. Use the project's existing toolchain when compatible. The Playwright media binary alone is insufficient for captioning.

```sh
node "<skill>/scripts/stage.ts"
pnpm --dir .e2e/.runtime install --ignore-workspace --ignore-scripts --frozen-lockfile
pnpm --dir .e2e/.runtime exec playwright install chromium --only-shell
node .e2e/.runtime/cli.ts doctor
```

Staging copies the bundled runner into a marked disposable directory. Rerun it on plugin upgrades. Preserve the application's own manifests, lockfiles and ignore rules. Ensure `.e2e/.runtime/`, `.e2e/runs/` and `.e2e/.auth/` are excluded from version control. Keep cases and targets under version control. Use project tooling for test accounts and fixtures. Never put live secrets in case files, URLs or screenshots.

FFMPEG_PATH may be an absolute executable path. E2E_FONT selects a font family. Defaults are Microsoft YaHei, PingFang SC and Noto Sans CJK SC on Windows, macOS and Linux. Check the font is installed. For Linux cloud images, prepare browser system libraries, FFmpeg and fonts during environment setup. Playwright supports `install --with-deps chromium --only-shell` where OS package installation is authorized. Ensure browser download hosts are available during setup. Start services in the same machine as the runner. Cloud localhost belongs to the task.

## Execute

Read the application's own startup and health-check instructions. Do not run project-supplied setup or data reset commands against unverified production resources. Keep background process handles and stop only services you started. For split frontends use `--allow-origin http://127.0.0.1:8000` for each needed local backend. Browser requests are limited to configured loopback origins. This does not prevent a server from contacting external services. Check backend configuration too.

```sh
node .e2e/.runtime/cli.ts check
node .e2e/.runtime/cli.ts check --wave 1 --case T002
node .e2e/.runtime/cli.ts run --url http://127.0.0.1:3000 --wave 1 --case T002
```

Omit `--case` to run the approved wave, or repeat it to select several IDs. A run accepts exactly one wave. No automatic advancement. Append `--retries 1` or `--retries 2` only for safe, repeatable assertion failures when requested. A later pass is FLAKY. Never rerun a purchase or submission without a known reset strategy.

## Interpret and preserve

- Exit 0 means pass with complete evidence, 1 means FAIL or FLAKY, 2 means invalid setup, BLOCKED or ERROR, 3 means all cases passed but evidence is incomplete. Always check each attempt's videoStatus. An unreachable app is BLOCKED. A locator or action exception needs diagnosis. A failed expectation is a mismatch to investigate.
- Each run folder contains `run.json` with the case and target snapshots, Git HEAD if available, platform and browser, and `report.html` with relative links. HEAD does not capture dirty changes. Each `attempts/<uuid>/` holds step observations and times, checkpoint images, any sampled motion, subtitles and a single `review.mp4` when encoding succeeds. Open the HTML locally or through a private HTTP preview restricted to this folder. Do not expose the application workspace.
- Test times exclude post-processing. Frames for motion are sampled from a rolling window of at most 2.4 seconds and 16 MiB. A step screenshot can add execution overhead. Freeze frames extend reading time only in the review copy. Missing motion or encoding errors degrade evidence independently of assertion outcomes. Do not invent missing frames.
- For a new case inspect at least one expected step and the final assertion, and review any failed step. Keep raw identifiers and attempt paths together. Summarize the result, failed expectation versus observation, and how to open the report.

## Optional S3 archive

Keep artifacts local unless upload is explicitly authorized with a private bucket and project prefix. Inspect the exact run directory for secrets, sensitive screens, unexpected files and symlinks. Use the configured AWS identity, no keys in files. Dry run first. Replace the placeholders with a concrete unique run ID and approved destination.

```sh
aws s3 cp ".e2e/runs/<id>/" "s3://<bucket>/<project>/runs/<id>/" --recursive --no-follow-symlinks --exclude run.json --dryrun
```

For an authorized upload, repeat without `--dryrun`, ensure success, then copy the top-level `run.json` to the same prefix last as a completion marker. Verify the uploaded keys and sizes. Store object keys separately from temporary signed URLs. Keep original local evidence if transfer fails. Cloud tasks need a durable export before their workspace expires.

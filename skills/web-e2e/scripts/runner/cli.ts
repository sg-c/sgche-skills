/** Run from the application root. Test execution never starts another wave. */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { execute } from './execute.ts';
import { loadSuite, localOrigin } from './plan.ts';
import { type CaseResult, type Run, publish } from './report.ts';
import { checkEncoder } from './video.ts';

function commit(): string | null {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    }).trim();
  } catch {
    return null;
  }
}
async function main(): Promise<number> {
  const { positionals, values, tokens } = parseArgs({
    allowPositionals: true,
    tokens: true,
    options: {
      wave: { type: 'string' },
      case: { type: 'string', multiple: true },
      url: { type: 'string' },
      'allow-origin': { type: 'string', multiple: true },
      retries: { type: 'string', default: '0' },
    },
  });
  for (const name of ['wave', 'url', 'retries']) {
    if (
      tokens.filter((t) => t.kind === 'option' && t.name === name).length > 1
    ) {
      throw new Error(`Select one --${name} per run`);
    }
  }
  const [command] = positionals;
  if (
    positionals.length !== 1 ||
    !['check', 'doctor', 'run'].includes(command)
  ) {
    throw new Error(
      'Use doctor, check, or run --wave N --url http://127.0.0.1:3000 [--case ID] [--retries 1]',
    );
  }
  if (command === 'doctor') {
    checkEncoder();
    const browser = await chromium.launch();
    try {
      console.log(
        'Chromium',
        browser.version(),
        'and FFmpeg are available. Verify Chinese glyphs in the first video.',
      );
    } finally {
      await browser.close();
    }
    return 0;
  }
  const root = resolve('.e2e');
  const suite = loadSuite(root);
  const requested = new Set(values.case);
  if (command === 'run' && !values.wave) {
    throw new Error('Select exactly one wave with --wave N');
  }
  if (values.wave !== undefined && !/^[1-9]\d*$/.test(values.wave)) {
    throw new Error('Invalid wave');
  }
  const cases = suite.cases.filter(
    (c) =>
      (!values.wave || c.wave === Number(values.wave)) &&
      (!requested.size || requested.has(c.id)),
  );
  if (!cases.length || (requested.size && requested.size !== cases.length)) {
    throw new Error(
      'No matching cases or requested case outside selected wave',
    );
  }
  if (command === 'check') {
    for (const test of cases) {
      console.log(test.id, `v${test.revision}`, 'wave', test.wave, test.title);
    }
    return 0;
  }
  if (!values.url) {
    throw new Error('Specify the local app with --url');
  }
  if (!['0', '1', '2'].includes(values.retries)) {
    throw new Error('Expected --retries 0, 1 or 2');
  }
  const origin = localOrigin(values.url);
  const allowed = (values['allow-origin'] ?? []).map(localOrigin);
  const browser = await chromium.launch();
  try {
    const run: Run = {
      schema: 1,
      runId: randomUUID(),
      startedAt: new Date().toISOString(),
      origin,
      allowedOrigins: allowed,
      wave: Number(values.wave),
      platform: process.platform,
      gitCommit: commit(),
      browser: browser.version(),
      targets: suite.targets,
      results: [],
    };
    const dir = join(root, 'runs', run.runId);
    mkdirSync(dir, { recursive: true });
    console.log('Run', run.runId);
    for (const test of cases) {
      const item: CaseResult = {
        definition: test,
        status: 'ERROR',
        attempts: [],
      };
      run.results.push(item);
      for (let i = 0; i <= Number(values.retries); i++) {
        const a = await execute(
          browser,
          origin,
          allowed,
          dir,
          test,
          suite.targets,
          i + 1,
        );
        item.attempts.push(a);
        item.status = i > 0 && a.status === 'PASS' ? 'FLAKY' : a.status;
        publish(dir, run);
        console.log(
          test.id,
          item.status,
          'attempt',
          a.number,
          'video',
          a.videoStatus,
        );
        if (a.status !== 'FAIL') {
          break;
        }
      }
    }
    console.log(join(dir, 'report.html'));
    if (
      run.results.some((r) => r.status === 'BLOCKED' || r.status === 'ERROR')
    ) {
      return 2;
    }
    if (run.results.some((r) => r.status !== 'PASS')) {
      return 1;
    }
    return run.results.some((r) =>
      r.attempts.some((a) => a.videoStatus !== 'ready'),
    )
      ? 3
      : 0;
  } finally {
    await browser.close();
  }
}
process.exitCode = await main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  return 2;
});

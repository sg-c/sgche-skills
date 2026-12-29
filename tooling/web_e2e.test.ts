/** Local integration tests. No app, account, cloud or credentials required. */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
  readdirSync,
  existsSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { promisify } from 'node:util';
import {
  loadSuite,
  localOrigin,
} from '../skills/web-e2e/scripts/runner/plan.ts';
import type { Run } from '../skills/web-e2e/scripts/runner/report.ts';

const SCRIPTS = resolve('skills/web-e2e/scripts');
const CLI = join(SCRIPTS, 'runner', 'cli.ts');
const TARGETS = 'Go: { button: Go }\nResult: { testId: result }\n';
const CASE = `schema: 1
id: W1
wave: 1
revision: 3
title: "<b>Review</b>"
steps:
  - name: Submit
    actions:
      - click: Go
    expect:
      Result: "320"
`;
function fixture(t: TestContext): string {
  const cwd = mkdtempSync(join(tmpdir(), 'sgche web '));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const root = join(cwd, '.e2e');
  mkdirSync(join(root, 'cases'), { recursive: true });
  writeFileSync(join(root, 'targets.yaml'), TARGETS);
  writeFileSync(join(root, 'cases', 'a.yaml'), CASE);
  return cwd;
}
async function run(
  cwd: string,
  args: string[],
  env = process.env,
): Promise<{ code: number; output: string }> {
  try {
    const out = await promisify(execFile)(process.execPath, [CLI, ...args], {
      cwd,
      env,
      timeout: 45000,
    });
    return { code: 0, output: out.stdout };
  } catch (e) {
    if (e instanceof Error && 'code' in e && typeof e.code === 'number') {
      return { code: e.code, output: e.message };
    }
    throw e;
  }
}
function readRun(cwd: string): { dir: string; run: Run } {
  const folder = join(cwd, '.e2e', 'runs');
  const dirs = readdirSync(folder);
  assert.equal(dirs.length, 1);
  const dir = join(folder, dirs[0]);
  return { dir, run: JSON.parse(readFileSync(join(dir, 'run.json'), 'utf8')) };
}
async function app(t: TestContext, flaky: boolean): Promise<string> {
  let visits = 0;
  const server = createServer((req, res) => {
    if (req.url !== '/') {
      res.writeHead(404);
      res.end();
      return;
    }
    visits++;
    const amount = flaky && visits === 1 ? '360' : '320';
    res.setHeader('Content-Type', 'text/html');
    res.end(
      `<button onclick="document.querySelector('output').textContent='${amount}'">Go</button><output data-testid="result"></output>`,
    );
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
  });
  const addr = server.address();
  assert(addr && typeof addr !== 'string');
  return `http://127.0.0.1:${addr.port}`;
}

test('rejects ambiguous, incomplete and non-local inputs before execution', async (t) => {
  const cwd = fixture(t),
    root = join(cwd, '.e2e'),
    file = join(root, 'cases', 'a.yaml');
  assert.equal(loadSuite(root).cases.length, 1);
  for (const [from, to] of [
    ['click', 'tap'],
    ['Go', 'Unknown'],
    ['expect:', 'skip:'],
    ['"320"', '320'],
    ['wave: 1', 'wave: 1\nwave: 1'],
    ['revision: 3', 'revision: 3\npath: //remote.test/'],
  ]) {
    writeFileSync(file, CASE.replace(from, to));
    assert.throws(() => loadSuite(root), from);
  }
  writeFileSync(file, CASE);
  writeFileSync(join(root, 'cases', 'b.yaml'), CASE);
  assert.throws(() => loadSuite(root), /Duplicate/);
  for (const input of [
    'https://example.com',
    'http://name:pass@localhost',
    'file:///etc/hosts',
    'http://localhost/other',
  ]) {
    assert.throws(() => localOrigin(input));
  }
  assert.equal(localOrigin('http://[::1]:4000'), 'http://[::1]:4000');
});

test('staging preserves existing project data and refuses unmarked runtimes', async (t) => {
  const cwd = fixture(t);
  const root = join(cwd, '.e2e');
  writeFileSync(join(root, '.gitignore'), 'existing\n');
  const stage = () =>
    promisify(execFile)(process.execPath, [join(SCRIPTS, 'stage.ts')], { cwd });
  mkdirSync(join(root, '.runtime'));
  await assert.rejects(stage(), /Unknown runtime/);
  writeFileSync(join(root, '.runtime', '.sgche-web-e2e'), '');
  await stage();
  await stage();
  assert.equal(readFileSync(join(root, '.gitignore'), 'utf8'), 'existing\n');
  assert.equal(readFileSync(join(root, 'targets.yaml'), 'utf8'), TARGETS);
  assert(existsSync(join(root, '.runtime', 'cli.ts')));
});

test('never advances a wave and preserves the first failure after a successful retry', async (t) => {
  const cwd = fixture(t),
    url = await app(t, true);
  writeFileSync(
    join(cwd, '.e2e', 'cases', 'b.yaml'),
    CASE.replace('W1', 'W2').replace('wave: 1', 'wave: 2'),
  );
  const base = ['run', '--url', url];
  assert.equal((await run(cwd, base)).code, 2);
  assert.equal(
    (await run(cwd, [...base, '--wave', '1', '--wave', '2'])).code,
    2,
  );
  assert.equal(
    (await run(cwd, [...base, '--wave', '1', '--case', 'W2'])).code,
    2,
  );
  assert(!existsSync(join(cwd, '.e2e', 'runs')));
  const out = await run(cwd, [...base, '--wave', '1', '--retries', '1']);
  assert.equal(out.code, 1, out.output);
  const { dir, run: record } = readRun(cwd);
  assert.equal(record.results.length, 1);
  const result = record.results[0];
  assert.equal(result.status, 'FLAKY');
  assert.equal(result.definition.id, 'W1');
  assert.equal(result.definition.revision, 3);
  assert.deepEqual(
    result.attempts.map((a) => a.status),
    ['FAIL', 'PASS'],
  );
  assert.deepEqual(
    result.attempts.map((a) => a.steps[0].checks[0].observed),
    ['360', '320'],
  );
  assert.notEqual(result.attempts[0].id, result.attempts[1].id);
  const html = readFileSync(join(dir, 'report.html'), 'utf8');
  assert(html.includes('&lt;b&gt;Review&lt;/b&gt;'));
  for (const a of result.attempts) {
    assert(existsSync(join(dir, 'attempts', a.id, 'result.json')));
    if (process.env.FFMPEG_PATH) {
      assert.equal(a.videoStatus, 'ready', a.videoError);
      assert(
        a.video && existsSync(join(dir, a.video)) && html.includes(a.video),
      );
    }
  }
});

test('missing encoder degrades evidence without changing a passed assertion', async (t) => {
  const cwd = fixture(t),
    url = await app(t, false);
  const out = await run(cwd, ['run', '--url', url, '--wave', '1'], {
    ...process.env,
    FFMPEG_PATH: join(cwd, 'missing-encoder'),
  });
  assert.equal(out.code, 3, out.output);
  const { run: record } = readRun(cwd);
  const attempt = record.results[0].attempts[0];
  assert.equal(attempt.status, 'PASS');
  assert.equal(attempt.videoStatus, 'error');
  assert.equal(attempt.video, undefined);
});

test('a reload checks persisted UI state, not a prior success message', async (t) => {
  const cwd = fixture(t),
    url = await app(t, false);
  writeFileSync(
    join(cwd, '.e2e', 'cases', 'a.yaml'),
    CASE +
      [
        '  - name: Reload after submit',
        '    actions:',
        '      - reload: true',
        '    expect:',
        '      Go: { visible: true }',
        '      Result: { count: 1 }',
        '      ResultText: { visible: false }',
      ].join('\n'),
  );
  writeFileSync(
    join(cwd, '.e2e', 'targets.yaml'),
    `${TARGETS}ResultText: { text: "320" }\n`,
  );
  const out = await run(cwd, [
    'run',
    '--url',
    url,
    '--wave',
    '1',
    '--case',
    'W1',
  ]);
  assert([0, 3].includes(out.code), out.output);
  const { run: record } = readRun(cwd);
  const attempt = record.results[0].attempts[0];
  assert.equal(attempt.status, 'PASS');
  assert.deepEqual(
    attempt.steps[1].checks.map((c) => c.observed),
    [true, 1, false],
  );
});

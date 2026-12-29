/** Execute a single isolated attempt. Browser assertions determine the outcome. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { stripVTControlCharacters } from 'node:util';
import {
  type Browser,
  expect,
  type Locator,
  type Page,
} from '@playwright/test';
import {
  type Action,
  actionName,
  type Case,
  type Expectation,
  type Targets,
} from './plan.ts';
import { type Scene, VIEWPORT, WindowRecorder, render } from './video.ts';

type Outcome = 'PASS' | 'FAIL' | 'ERROR' | 'BLOCKED';
interface Check {
  target: string;
  expected: Expectation;
  observed: string | number | boolean | null;
  passed: boolean;
}
interface StepResult extends Scene {
  status: Outcome;
  checks: Check[];
  startMs: number;
  endMs: number;
  error?: string;
}
export interface Attempt {
  id: string;
  number: number;
  status: Outcome;
  startedAt: string;
  steps: StepResult[];
  elapsedMs: number;
  error?: string;
  videoStatus: 'ready' | 'error' | 'partial';
  videoError?: string;
  video?: string;
}

function locate(page: Page, spec: Targets[string]): Locator {
  if ('button' in spec) {
    return page.getByRole('button', { name: spec.button, exact: true });
  }
  if ('label' in spec) {
    return page.getByLabel(spec.label, { exact: true });
  }
  if ('testId' in spec) {
    return page.getByTestId(spec.testId);
  }
  if ('text' in spec) {
    return page.getByText(spec.text, { exact: true });
  }
  return page.locator(spec.css);
}

async function act(el: Locator, a: Action): Promise<void> {
  if ('click' in a) {
    await el.click();
  } else if ('fill' in a) {
    await el.fill(a.fill.value);
  } else if ('select' in a) {
    await el.selectOption({ value: a.select.value });
  } else if ('check' in a) {
    await el.check();
  } else if ('uncheck' in a) {
    await el.uncheck();
  } else {
    await el.press(a.press.key);
  }
}

async function verify(el: Locator, check: Check): Promise<void> {
  const expected = check.expected;
  const assertion = expect.configure({ timeout: 4000 })(el);
  try {
    if (typeof expected === 'string') {
      await assertion.toBeVisible();
      await assertion.toHaveText(expected, { useInnerText: true });
    } else if ('visible' in expected) {
      await assertion.toBeVisible({ visible: expected.visible });
    } else if ('count' in expected) {
      await assertion.toHaveCount(expected.count);
    } else {
      await assertion.toBeVisible();
      await assertion.toHaveValue(expected.value);
    }
    check.passed = true;
  } finally {
    if (typeof expected === 'string') {
      check.observed = await el.innerText({ timeout: 300 }).catch(() => null);
    } else if ('visible' in expected) {
      check.observed = await el.isVisible().catch(() => null);
    } else if ('count' in expected) {
      check.observed = await el.count().catch(() => null);
    } else {
      check.observed = await el.inputValue({ timeout: 300 }).catch(() => null);
    }
  }
}

function message(error: unknown): string {
  return stripVTControlCharacters(
    error instanceof Error ? error.message : String(error),
  ).slice(0, 1500);
}
function caption(row: StepResult): string {
  const failed = row.checks.find((c) => !c.passed);
  if (row.status === 'ERROR') {
    return '执行异常，请查看步骤记录';
  }
  if (failed) {
    const expected =
      typeof failed.expected === 'string'
        ? failed.expected
        : JSON.stringify(failed.expected);
    return `失败　${failed.target} 预期 ${expected}，实际 ${failed.observed ?? '未读到'}`;
  }
  return (
    '通过　' +
    row.checks.map((c) => `${c.target} ${c.observed ?? '已验证'}`).join('　')
  );
}

async function runSteps(
  page: Page,
  dir: string,
  test: Case,
  targets: Targets,
  result: Attempt,
  start: number,
): Promise<void> {
  const recorder = new WindowRecorder();
  const motion = test.steps.some((s) => s.motion);
  if (motion) {
    try {
      await recorder.start(page);
    } catch (e) {
      result.videoError = message(e);
    }
  }
  for (const [i, step] of test.steps.entries()) {
    const row: StepResult = {
      number: i + 1,
      name: step.name,
      startMs: Math.round(performance.now() - start),
      endMs: 0,
      checks: [],
      status: 'ERROR',
      summary: '',
    };
    result.steps.push(row);
    recorder.begin(step.motion);
    try {
      for (const action of step.actions) {
        if ('reload' in action) {
          await page.reload({ waitUntil: 'domcontentloaded' });
        } else {
          await act(locate(page, targets[actionName(action)]), action);
        }
      }
      for (const [target, expected] of Object.entries(step.expect)) {
        const check: Check = {
          target,
          expected,
          observed: null,
          passed: false,
        };
        row.checks.push(check);
        await verify(locate(page, targets[target]), check);
      }
      row.status = 'PASS';
    } catch (error) {
      row.status =
        error instanceof Error &&
        'matcherResult' in error &&
        !error.message.includes('strict mode violation')
          ? 'FAIL'
          : 'ERROR';
      row.error = message(error);
    }
    row.endMs = Math.round(performance.now() - start);
    row.summary = caption(row);
    try {
      if (step.motion && row.status === 'PASS') {
        // Bound the extra settling time to the explicitly requested transition.
        const key = Object.keys(step.expect).find(
          (k) => typeof step.expect[k] === 'string',
        );
        if (key) {
          const handle = await locate(page, targets[key]).elementHandle({
            timeout: 500,
          });
          if (!handle) {
            throw new Error('Target disappeared before capture');
          }
          try {
            await handle.waitForElementState('stable', { timeout: 800 });
          } finally {
            await handle.dispose();
          }
        }
      }
    } catch (error) {
      row.captureError = message(error);
    }
    try {
      await recorder.checkpoint(page, dir, row);
      if (step.motion && !row.motion) {
        row.captureError ??= 'No motion frames available';
      }
    } catch (error) {
      row.captureError = message(error);
    }
    if (row.status !== 'PASS') {
      break;
    }
  }
  result.status = result.steps.at(-1)?.status ?? 'ERROR';
  if (motion) {
    await page.screencast.stop().catch((e: unknown) => {
      result.videoError = message(e);
    });
  }
}

/** Every retry gets a new context and directory, including after launch or capture errors. */
export async function execute(
  browser: Browser,
  origin: string,
  allowed: string[],
  parent: string,
  test: Case,
  targets: Targets,
  number: number,
): Promise<Attempt> {
  const start = performance.now();
  const result: Attempt = {
    id: randomUUID(),
    number,
    status: 'BLOCKED',
    startedAt: new Date().toISOString(),
    steps: [],
    elapsedMs: 0,
    videoStatus: 'error',
  };
  const dir = join(parent, 'attempts', result.id);
  mkdirSync(dir, { recursive: true });
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      serviceWorkers: 'block',
    });
    try {
      const permitted = new Set([origin, ...allowed]);
      await context.route('**/*', (route) =>
        permitted.has(new URL(route.request().url()).origin)
          ? route.continue()
          : route.abort(),
      );
      await context.routeWebSocket('**/*', (socket) => {
        const url = new URL(socket.url());
        if (permitted.has(url.origin.replace(/^ws/, 'http'))) {
          socket.connectToServer();
        } else {
          void socket.close();
        }
      });
      const page = await context.newPage();
      page.setDefaultTimeout(5000);
      const response = await page.goto(new URL(test.path, origin).href, {
        waitUntil: 'domcontentloaded',
        timeout: 15000,
      });
      if (!response?.ok()) {
        throw new Error(
          `Application unavailable, status ${response?.status()}`,
        );
      }
      result.status = 'ERROR';
      await runSteps(page, dir, test, targets, result, start);
    } finally {
      await context.close();
    }
  } catch (e) {
    result.error = message(e);
  }
  result.elapsedMs = Math.round(performance.now() - start);
  if (result.steps.length) {
    try {
      render(dir, result.steps, test.steps.length);
      result.video = `attempts/${result.id}/review.mp4`;
      result.videoStatus =
        result.videoError || result.steps.some((r) => r.captureError)
          ? 'partial'
          : 'ready';
    } catch (e) {
      result.videoError = message(e);
    }
  }
  writeFileSync(join(dir, 'result.json'), JSON.stringify(result, null, 2));
  return result;
}

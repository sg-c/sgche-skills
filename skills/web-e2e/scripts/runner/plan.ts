/** Strict, versioned case format. Resolve targets before touching the app. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';

const text = z.string().trim().min(1);
const id = text.regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/);
const positive = z.number().int().positive();
const target = z.union([
  z.strictObject({ button: text }),
  z.strictObject({ label: text }),
  z.strictObject({ testId: text }),
  z.strictObject({ text }),
  z.strictObject({ css: text }),
]);
const targeted = z.union([
  z.strictObject({ click: text }),
  z.strictObject({ fill: z.strictObject({ target: text, value: z.string() }) }),
  z.strictObject({
    select: z.strictObject({ target: text, value: z.string() }),
  }),
  z.strictObject({ check: text }),
  z.strictObject({ uncheck: text }),
  z.strictObject({ press: z.strictObject({ target: text, key: text }) }),
]);
const action = z.union([targeted, z.strictObject({ reload: z.literal(true) })]);
const expectation = z.union([
  text,
  z.strictObject({ visible: z.boolean() }),
  z.strictObject({ value: z.string() }),
  z.strictObject({ count: z.number().int().nonnegative() }),
]);
const step = z.strictObject({
  name: text,
  actions: z.array(action).default([]),
  expect: z
    .record(text, expectation)
    .refine((v) => Object.keys(v).length > 0, 'Missing assertion'),
  motion: z.boolean().default(false),
});
const definition = z.strictObject({
  schema: z.literal(1),
  id,
  revision: positive,
  wave: positive,
  title: text,
  path: text.default('/'),
  steps: z.array(step).min(1),
});
export type Case = z.infer<typeof definition>;
export type Targets = Record<string, z.infer<typeof target>>;
export type Action = z.infer<typeof targeted>;
export type Expectation = z.infer<typeof expectation>;

/** Read the entire suite and reject unknown fields, aliases and ambiguous identifiers. */
export function loadSuite(root: string): { cases: Case[]; targets: Targets } {
  function read<T>(file: string, schema: z.ZodType<T>): T {
    try {
      const raw: unknown = parse(readFileSync(join(root, file), 'utf8'), {
        maxAliasCount: 0,
        uniqueKeys: true,
      });
      return schema.parse(raw);
    } catch (error) {
      throw new Error(`${file}: ${String(error)}`, { cause: error });
    }
  }
  const targets = read('targets.yaml', z.record(text, target));
  const ids = new Set<string>();
  const cases: Case[] = [];
  for (const file of readdirSync(join(root, 'cases')).sort()) {
    if (!/\.ya?ml$/i.test(file)) {
      continue;
    }
    const test = read(join('cases', file), definition);
    if (ids.has(test.id.toLowerCase())) {
      throw new Error(`Duplicate case ID ${test.id}`);
    }
    ids.add(test.id.toLowerCase());
    if (
      !/^\/(?![\\/])/.test(test.path) ||
      new URL(test.path, 'http://localhost').origin !== 'http://localhost'
    ) {
      throw new Error(`Expected a same-origin absolute path for ${test.id}`);
    }
    for (const [index, step] of test.steps.entries()) {
      const names = [
        ...Object.keys(step.expect),
        ...step.actions.flatMap((a) => ('reload' in a ? [] : [actionName(a)])),
      ];
      for (const name of names) {
        if (!Object.hasOwn(targets, name)) {
          throw new Error(`${file}, step ${index + 1}: unknown target ${name}`);
        }
      }
    }
    cases.push(test);
  }
  if (!cases.length) {
    throw new Error('No YAML cases in .e2e/cases');
  }
  return { cases, targets };
}

/** Get the single named UI target of an action. */
export function actionName(action: Action): string {
  const value = Object.values(action)[0];
  return typeof value === 'string' ? value : value.target;
}

/** Restrict the runner entry point to a local HTTP origin. */
export function localOrigin(input: string): string {
  const url = new URL(input);
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    url.username ||
    url.password ||
    url.href !== `${url.origin}/`
  ) {
    throw new Error(
      'Use a loopback HTTP(S) origin without credentials, path, query or fragment.',
    );
  }
  return url.origin;
}

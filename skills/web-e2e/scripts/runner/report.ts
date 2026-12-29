/** Portable per-run manifest and offline review page. */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Attempt } from './execute.ts';
import type { Case, Targets } from './plan.ts';

export interface CaseResult {
  definition: Case;
  status: Attempt['status'] | 'FLAKY';
  attempts: Attempt[];
}
export interface Run {
  schema: 1;
  runId: string;
  startedAt: string;
  origin: string;
  allowedOrigins: string[];
  wave: number;
  gitCommit: string | null;
  platform: string;
  browser: string;
  targets: Targets;
  results: CaseResult[];
}

function escapeHtml(text: unknown): string {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function showAttempt(a: Attempt): string {
  const folder = `attempts/${a.id}/`;
  const steps = a.steps
    .map(
      (s) => `<li><b>${escapeHtml(s.name)}</b> · ${escapeHtml(s.summary)}
 ${s.image ? `<a href="${folder}${s.image}">截图</a>` : ''}
 ${s.error ? `<pre>${escapeHtml(s.error)}</pre>` : ''}
 ${s.captureError ? `<p>${escapeHtml(s.captureError)}</p>` : ''}</li>`,
    )
    .join('');
  return `<section><h3>第 ${a.number} 次执行 · ${a.status} · ${a.elapsedMs} ms</h3>
 <p>视频 ${a.videoStatus}　<a href="${folder}result.json">执行记录</a> ${a.video ? `　<a href="${a.video}">打开视频</a>` : ''}</p>
 ${a.video ? `<video preload="none" controls src="${a.video}"></video>` : ''}
 <ol>${steps}</ol>${[a.error, a.videoError]
   .filter(Boolean)
   .map((e) => `<pre>${escapeHtml(e)}</pre>`)
   .join('')}</section>`;
}

/** Rebuild after each completed attempt so interrupted suites retain earlier results. */
export function publish(dir: string, run: Run): void {
  writeFileSync(join(dir, 'run.json'), JSON.stringify(run, null, 2));
  const cards = run.results.map(
    (item) => `<article id="${item.definition.id}"><h2>
 <span class="${item.status}">${item.status}</span>　${item.definition.id} · ${escapeHtml(item.definition.title)}
 <small>v${item.definition.revision}</small></h2>
 ${item.attempts.map(showAttempt).join('')}</article>`,
  );
  const links = run.results
    .map(
      (r) =>
        `<a href="#${r.definition.id}">${r.definition.id} · ${r.status}</a>`,
    )
    .join('　');
  writeFileSync(
    join(dir, 'report.html'),
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Web 验收 · 第 ${run.wave} 波</title>
 <style>
 body{max-width:900px;margin:auto;padding:4vw;background:#f4f6fa;color:#142540;font:16px/1.6 system-ui;overflow-wrap:anywhere}
 article{margin:25px 0;padding:18px 4%;background:white;border:1px solid #dce2ed;border-radius:14px}
 section{border-top:1px solid #dce2ed}a{color:#164bbb}span{color:#b42318}.PASS{color:#007451}.FLAKY{color:#965500}
 small{font-size:14px;color:#516073}pre{white-space:pre-wrap;background:#fff3eb;padding:12px}video{max-width:100%;width:680px}li{margin-bottom:8px}
 </style><h1>Web 验收 · 第 ${run.wave} 波</h1>
 <p>${run.startedAt} · ${escapeHtml(run.platform)} · Chromium ${escapeHtml(run.browser)} · <a href="run.json">本次运行数据</a></p>
 <nav>${links}</nav>${cards.join('')}</html>`,
  );
}

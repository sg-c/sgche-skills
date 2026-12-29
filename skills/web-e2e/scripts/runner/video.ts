/** Keep a short window for motion, then encode a review copy outside browser time. */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';

const MAX_BYTES = 16 * 1024 * 1024;
const WINDOW_MS = 2400;
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FONT =
  process.env.E2E_FONT ||
  (process.platform === 'win32'
    ? 'Microsoft YaHei'
    : process.platform === 'darwin'
      ? 'PingFang SC'
      : 'Noto Sans CJK SC');
export const VIEWPORT = { width: 1280, height: 656 } as const;

interface Frame {
  data: Buffer;
  timestamp: number;
}
interface Clip {
  file: string;
  durationMs: number;
}
export interface Evidence {
  image?: string;
  motion?: Clip[];
  captureError?: string;
}
export interface Scene extends Evidence {
  number: number;
  name: string;
  summary: string;
  status: string;
}

/** Bound memory separately from the number of steps in the case. */
export class WindowRecorder {
  private frames: Frame[] = [];
  private bytes = 0;
  private active = false;

  async start(page: Page): Promise<void> {
    await page.screencast.start({
      size: VIEWPORT,
      quality: 88,
      onFrame: ({ data, timestamp }) => {
        if (!this.active) {
          return;
        }
        this.frames.push({ data, timestamp });
        this.bytes += data.length;
        while (
          this.frames.length &&
          (this.bytes > MAX_BYTES ||
            timestamp - this.frames[0].timestamp > WINDOW_MS)
        ) {
          const removed = this.frames.shift();
          if (removed) {
            this.bytes -= removed.data.length;
          }
        }
      },
    });
  }
  begin(enabled: boolean): void {
    this.frames = [];
    this.bytes = 0;
    this.active = enabled;
  }
  async checkpoint(page: Page, dir: string, row: Scene): Promise<void> {
    const capture = await page.screenshot({
      type: 'jpeg',
      quality: 90,
      timeout: 3000,
    });
    this.active = false;
    const image = `step-${row.number}.jpg`;
    writeFileSync(join(dir, image), capture);
    row.image = image;
    if (this.frames.length < 2) {
      return;
    }
    const motion: Clip[] = [];
    let from = this.frames[0];
    for (const [i, frame] of this.frames.entries()) {
      const durationMs = Math.round(frame.timestamp - from.timestamp);
      if (durationMs < 35) {
        continue;
      }
      const file = `motion-${row.number}-${i}.jpg`;
      writeFileSync(join(dir, file), from.data);
      motion.push({ file, durationMs });
      from = frame;
    }
    if (motion.length) {
      row.motion = motion;
    }
    this.begin(false);
  }
}

function ffmpeg(args: string[], cwd?: string): string {
  return execFileSync(FFMPEG, ['-hide_banner', '-v', 'error', ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 180000,
    windowsHide: true,
  });
}

/** Check the independent encoder, not the stripped-down Playwright binary. */
export function checkEncoder(): void {
  if (!/^[\p{L}\p{N} _.-]+$/u.test(FONT)) {
    throw new Error('Invalid E2E_FONT family');
  }
  if (
    !/\bsubtitles\s+V->V/.test(ffmpeg(['-filters'])) ||
    !/\blibx264\b/.test(ffmpeg(['-encoders']))
  ) {
    throw new Error('FFmpeg needs the subtitles filter and libx264.');
  }
}

function time(ms: number): string {
  return new Date(ms).toISOString().slice(11, 23).replace('.', ',');
}
function clean(input: string, limit: number): string {
  const chars = Array.from(
    input.replace(/[<>{}\\\r\n]/g, ' ').replace(/\s+/g, ' '),
  );
  return chars.length > limit
    ? `${chars.slice(0, limit - 1).join('')}…`
    : chars.join('');
}

/** Assemble only files captured inside this attempt. All paths used in filters are fixed. */
export function render(dir: string, steps: Scene[], planned: number): void {
  checkEncoder();
  const frames: string[] = [],
    cues: string[] = [];
  let elapsed = 0;
  function append(file: string, duration: number) {
    frames.push(`file ${file}`, `duration ${(duration / 1000).toFixed(3)}`);
    elapsed += duration;
  }
  for (const step of steps) {
    if (!step.image) {
      throw new Error(`Missing evidence at step ${step.number}`);
    }
    const prefix = `${step.number} / ${planned}　${clean(step.name, 28)}`;
    const start = elapsed;
    for (const clip of step.motion ?? []) {
      append(clip.file, clip.durationMs);
    }
    if (elapsed > start) {
      cues.push(
        `${cues.length + 1}\n${time(start)} --> ${time(elapsed)}\n${prefix}　·　实录片段\n`,
      );
    }
    const freeze = elapsed;
    append(step.image, step.status === 'PASS' ? 3000 : 5000);
    cues.push(
      `${cues.length + 1}\n${time(freeze)} --> ${time(elapsed)}\n${prefix}　·　定格\n${clean(step.summary, 39)}\n`,
    );
  }
  frames.push(`file ${steps.at(-1)?.image}`);
  writeFileSync(join(dir, 'frames.txt'), `${frames.join('\n')}\n`);
  writeFileSync(join(dir, 'review.srt'), cues.join('\n'));
  const style = `FontName=${FONT},FontSize=12,Outline=0,Shadow=0,MarginV=8,Alignment=2`;
  const vf = `fps=25,pad=1280:768:0:0:color=0x102039,subtitles=review.srt:force_style='${style}',format=yuv420p`;
  ffmpeg(
    [
      '-nostdin',
      '-y',
      '-f',
      'concat',
      '-safe',
      '1',
      '-i',
      'frames.txt',
      '-vf',
      vf,
      '-t',
      String(elapsed / 1000),
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '2',
      '-preset',
      'veryfast',
      '-crf',
      '16',
      '-movflags',
      '+faststart',
      'review.mp4',
    ],
    dir,
  );
}

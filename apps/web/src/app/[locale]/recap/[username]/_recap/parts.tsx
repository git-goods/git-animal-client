'use client';

import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import localFont from 'next/font/local';
import { cn } from '@gitanimals/ui-tailwind';

import { cellWidth } from '../../../landing/(christmas-ascii)/layout';

import { type Brush, createBrush, STAGE_W } from './brush';

// 한글 한 글자 = 영문 두 글자 폭이라 달력·표·상자가 맞는다. 자주 쓰는 한글 2,350자만 담은 파일(OFL, font/LICENSE.txt).
export const d2coding = localFont({
  src: [
    { path: './font/d2coding-400.woff2', weight: '400' },
    { path: './font/d2coding-700.woff2', weight: '700' },
  ],
  display: 'swap',
});

export const C = {
  dim: 'text-[#8b8b90]',
  grn: 'text-[#7dff9b]',
  red: 'text-[#ff6b6b]',
  canary: 'text-brand-canary [text-shadow:0_0_8px_rgba(252,253,156,0.5)]',
  head: 'mb-[0.15em] mt-[0.35em] text-[1.42em] font-bold leading-[1.35] text-white',
} as const;

export const TEXT_BTN = cn(
  C.canary,
  'relative z-10 block cursor-pointer whitespace-pre text-left leading-[1.2]',
  'hover:bg-brand-canary hover:text-black focus-visible:bg-brand-canary focus-visible:text-black',
);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (p: number) => 1 - (1 - p) ** 3;

/** 입력칸(전역 피드백 폼 등)에 글을 치는 중인 키는 리캡 단축키로 쓰지 않는다 */
const isTyping = (e: KeyboardEvent) =>
  e.target instanceof HTMLElement && (e.target.isContentEditable || !!e.target.closest('input, textarea, select'));

export function useHotkey(onKey: (e: KeyboardEvent) => void) {
  const latest = useRef(onKey);
  latest.current = onKey;
  useEffect(() => {
    const listen = (e: KeyboardEvent) => {
      if (!isTyping(e)) latest.current(e);
    };
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);
}

/** 장면 시계(t)가 바뀔 때마다 다시 그리는 캔버스. 글자 층 아래에 깔린다. */
export function Art({ t, draw }: { t: number; draw: (g: Brush, sec: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  // 멈춘 동안에도 창 크기나 폰트가 바뀌면 다시 그린다
  useEffect(() => {
    const observer = new ResizeObserver(redraw);
    observer.observe(ref.current!);
    document.fonts.ready.then(redraw);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const canvas = ref.current!;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    draw(createBrush(ctx, w / STAGE_W, t / 1000, d2coding.style.fontFamily, redraw), t / 1000);
  });

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}

// 한 줄에 들어가는 글자 수(영문 기준)
const LINE_CELLS = 42;
const HOST = '@gitanimals';

export const shortName = (name: string) => (name.length > 18 ? `${name.slice(0, 17)}…` : name);

const TYPE_MS = 45;
/** 명령어를 다 치는 데 걸리는 시간 */
export const typed = (cmd: string) => cmd.length * TYPE_MS + 250;

export function Frame({
  t,
  cmd,
  user,
  page,
  draw,
  children,
}: {
  t: number;
  cmd: string;
  user: string;
  page: string;
  draw: (g: Brush, sec: number) => void;
  children?: ReactNode;
}) {
  const shown = Math.min(cmd.length, Math.floor(t / TYPE_MS));
  const name = shortName(user);
  const fits = name.length + HOST.length + 3 + cmd.length <= LINE_CELLS;
  return (
    <>
      <Art t={t} draw={draw} />
      <div className="absolute inset-x-[4.5%] top-[5.6%]">
        <div
          className={cn(
            C.dim,
            'mb-[0.6em] flex justify-between border-b border-solid border-[#2a2a2a] pb-[0.35em] text-[0.82em]',
          )}
        >
          <span>recap-2026 — zsh</span>
          <span>{page}</span>
        </div>
        <pre>
          <span className={C.grn}>{name}</span>
          <span className={C.dim}>{fits ? HOST : ''} % </span>
          {cmd.slice(0, shown)}
          {shown < cmd.length && '█'}
        </pre>
        {t > typed(cmd) && children}
      </div>
    </>
  );
}

const GAUGE_CELLS = 20;

export function Gauge({ value }: { value: number }) {
  const on = Math.round(clamp01(value) * GAUGE_CELLS);
  return (
    <>
      [<span className={C.grn}>{'█'.repeat(on)}</span>
      <span className={C.dim}>{'.'.repeat(GAUGE_CELLS - on)}</span>]
    </>
  );
}

/** 한글을 두 칸으로 세어 오른쪽을 채운다 */
export const padCells = (s: string, width: number) => s + ' '.repeat(Math.max(0, width - cellWidth(s)));

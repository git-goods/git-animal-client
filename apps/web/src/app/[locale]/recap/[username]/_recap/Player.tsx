'use client';

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@gitanimals/ui-tailwind';

import { getScenes, type Recap } from './data';
import { d2coding, isTyping } from './parts';
import { SCENES } from './scenes';

const FRAME_MS = 33;
const HOLD_MS = 250;

const BAR_BTN = 'h-full min-w-[44px] cursor-pointer px-[10px] font-bold hover:bg-black hover:text-[#7dff9b]';

/** 프레임·글꼴·무대 비율. 불러오는 중과 오류 화면도 같은 무대를 쓴다. */
export function Stage({ children, side, footer }: { children: ReactNode; side?: ReactNode; footer?: ReactNode }) {
  return (
    <div
      className={cn(
        d2coding.className,
        'grid h-[100dvh] min-h-[480px] grid-cols-[210px_minmax(0,1fr)] grid-rows-[34px_minmax(0,1fr)_32px] bg-black',
        'text-[14px] leading-[1.5] text-[#d4d4d4] [font-variant-ligatures:none]',
        '[&_pre]:whitespace-pre-wrap [&_pre]:[font-family:inherit] [&_pre]:[word-break:keep-all]',
        'mobile:grid-cols-1 mobile:grid-rows-[minmax(0,1fr)_44px]',
      )}
    >
      <div className="col-span-2 flex items-center gap-[7px] border-b border-solid border-[#2a2a2a] bg-[#181818] px-[14px] text-[13px] text-[#9d9d9d] mobile:hidden">
        {['bg-[#ff5f57]', 'bg-[#febc2e]', 'bg-[#28c840]'].map((color) => (
          <i key={color} className={cn('size-[12px] rounded-full', color)} />
        ))}
        <span className="mx-auto pr-[50px]">recap-2026 — gitanimals</span>
      </div>
      <div className="overflow-y-auto border-r border-solid border-[#2a2a2a] bg-[#141414] py-[10px] text-[13px] mobile:hidden">
        {side}
      </div>
      {/* 남은 자리에 9:16 을 꽉 채운다. 글자 크기는 무대 너비(cqw)를 따른다. */}
      <main className="grid min-h-0 place-items-center p-[14px] [container-type:size] mobile:p-0">
        <div className="relative aspect-[9/16] w-[min(100cqw,calc(100cqh*9/16))] overflow-hidden bg-[#0d0d0f] outline outline-1 outline-[#333] [container-type:inline-size] mobile:outline-0">
          <div className="absolute inset-0 text-[length:calc(100cqw/23.5)] leading-[1.45]">{children}</div>
        </div>
      </main>
      <footer className="col-span-2 flex items-center overflow-hidden whitespace-nowrap bg-[#7dff9b] px-[10px] text-[13px] font-bold text-black mobile:col-span-1">
        {footer}
      </footer>
    </div>
  );
}

export function Player({ data, renderActions }: { data: Recap; renderActions: (replay: () => void) => ReactNode }) {
  const scenes = getScenes(data);
  // run 은 같은 장면을 다시 틀 때도 장면 상태를 새로 시작하게 하는 key
  const [{ at, run }, setPosition] = useState({ at: 0, run: 0 });
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const [answeredAt, setAnsweredAt] = useState<number | null>(null);
  const [calm, setCalm] = useState(false);
  const pressedAt = useRef(0);

  const id = scenes[at];
  const { Scene, ms } = SCENES[id];
  const end = id === 'guess' ? (answeredAt === null ? Infinity : answeredAt + ms) : ms;

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= scenes.length) return;
      setPosition((prev) => ({ at: next, run: prev.run + 1 }));
      setT(0);
      setAnsweredAt(null);
      setPaused(false);
    },
    [scenes.length],
  );

  useEffect(() => {
    setCalm(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  // 장면 시계. 움직임 줄이기면 돌리지 않고 다 나온 화면을 바로 보여 주며, 넘기는 건 사용자가 한다.
  useEffect(() => {
    if (paused || calm) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      // 다른 탭에 다녀온 시간은 세지 않는다
      const passed = Math.min(now - last, 100);
      last = now;
      setT((prev) => prev + passed);
    });
    return () => cancelAnimationFrame(raf);
  }, [paused, calm]);

  useEffect(() => {
    if (!calm && t >= end) go(at + 1);
  }, [calm, t, end, at, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e)) return;
      if (e.key === 'ArrowLeft') go(at - 1);
      if (e.key === 'ArrowRight') go(at + 1);
      // 버튼에 초점이 있으면 스페이스는 그 버튼을 누르는 키다
      if (e.key === ' ' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) {
        e.preventDefault();
        setPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [at, go]);

  const press = () => {
    pressedAt.current = performance.now();
    setPaused(true);
  };
  const release = () => setPaused(false);
  // 짧게 누르면 넘기고, 길게 누르면 누르는 동안 멈추기만 한다
  const tap = (next: number) => () => {
    if (performance.now() - pressedAt.current < HOLD_MS) go(next);
  };

  const zone = (next: number, side: string) => (
    // 키보드·화면낭독기는 아래쪽 이전/다음 버튼을 쓴다
    <div
      aria-hidden
      className={cn('absolute inset-y-0 touch-manipulation select-none', side)}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={(e) => e.buttons > 0 && release()}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onClick={tap(next)}
    />
  );

  // 움직임 줄이기면 시계가 서 있으니, 맞히기에서 고른 뒤엔 시각을 한 번 더 건너뛰어 결과까지 다 보여 준다
  const sceneTime = calm ? (answeredAt === null ? 1e7 : 2e7) : t;
  const page = `${String(at + 1).padStart(2, '0')}/${String(scenes.length).padStart(2, '0')}`;

  return (
    <Stage
      side={
        <nav aria-label="scenes">
          <p className="px-[14px] pb-[6px] text-[#9d9d9d]">⌄ RECAP-2026</p>
          {scenes.map((scene, i) => (
            <button
              key={scene}
              type="button"
              aria-current={i === at}
              onClick={() => go(i)}
              className={cn(
                'block min-h-[30px] w-full cursor-pointer truncate px-[26px] text-left hover:bg-[#222]',
                i === at && 'bg-[#2a2d2e] text-white',
              )}
            >
              <span className="text-[#89e051]">$ </span>
              {String(i).padStart(2, '0')}_{scene}.sh
            </button>
          ))}
        </nav>
      }
      footer={
        <>
          <button type="button" className={BAR_BTN} onClick={() => go(at - 1)}>
            ← prev
          </button>
          <button type="button" className={BAR_BTN} aria-pressed={paused} onClick={() => setPaused((prev) => !prev)}>
            {paused ? 'play' : 'pause'}
          </button>
          <button type="button" className={BAR_BTN} onClick={() => go(at + 1)}>
            next →
          </button>
          <span className="ml-auto">{page}</span>
        </>
      }
    >
      {zone(at - 1, 'left-0 w-1/3')}
      {zone(at + 1, 'right-0 w-2/3')}
      <div className="pointer-events-none absolute inset-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <Scene
          key={run}
          t={sceneTime}
          data={data}
          page={page}
          onAnswer={() => setAnsweredAt(t)}
          actions={renderActions(() => go(0))}
        />
      </div>
      <div aria-hidden className="absolute inset-x-[2%] top-[1.4%] flex gap-[1%]">
        {scenes.map((scene, i) => (
          <div key={scene} className="h-[4px] flex-1 bg-[#333338]">
            <div
              className="h-full bg-[#7dff9b]"
              style={{
                width: `${i < at || (end === Infinity && id === 'share_card') ? 100 : i > at ? 0 : Math.min(100, (t / end) * 100)}%`,
              }}
            />
          </div>
        ))}
      </div>
    </Stage>
  );
}

'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@gitanimals/ui-tailwind';
import { toast } from 'sonner';

import { Link } from '@/i18n/routing';

import { asciiBox } from '../../landing/(christmas-ascii)/layout';

import { shareText, withUtm, XMAS_2026, XMAS_PETS } from './event';
import { PetImg } from './PetImg';
import { C, TEXT_BTN } from './styles';
import { ctaLabel, phaseLines, resultLabel, runCommand } from './terminalLines';
import { useDrawFlow } from './useDrawFlow';

type LogLine = { cls?: string; node: ReactNode };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const NAMES = XMAS_PETS.map((p) => p.type);

const COACH_KEY = 'xmas-2026-coach';

export function Terminal({ onStart, onResult }: { onStart: () => void; onResult: (pet: string) => void }) {
  const flow = useDrawFlow();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const logRef = useRef<LogLine[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [shell, setShell] = useState<LogLine[]>([]);
  const [input, setInput] = useState('');
  const user = flow.username ?? 'guest';
  const prompt = `${user}@gitanimals xmas-2026 % `;
  const view = flow.view;
  const idle = !busy && view !== 'loading' && view !== 'error';
  const freeLabel = idle ? ctaLabel(view, flow.starred) : null;
  // 무료를 다 썼으면 포인트 뽑기가 같은 버튼·Enter 자리를 쓴다
  const points = idle && !freeLabel && flow.offer?.canDraw;
  const label = freeLabel ?? (points ? 'DRAW AGAIN WITH 2,000P' : null);
  // 처음 온 사람은 터미널 안 버튼을 못 찾아서, 한 번 누를 때까지 버튼 옆에 start here 를 깜빡인다
  const [coach, setCoach] = useState(false);
  useEffect(() => setCoach(!localStorage.getItem(COACH_KEY)), []);

  // 페이지 전체가 아니라 터미널 칸만 내린다. 방금 뽑은 결과는 펫이 보이게 결과 블록 맨 위에 맞춘다(모바일은 칸이 낮아 맨 아래로 내리면 펫이 가려진다)
  useEffect(() => {
    const pane = bottomRef.current?.closest<HTMLElement>('[data-pane]');
    if (!pane) return;
    const block = result && shell.length === 0 ? resultRef.current : null;
    pane.scrollTop = block
      ? pane.scrollTop + block.getBoundingClientRect().top - pane.getBoundingClientRect().top
      : pane.scrollHeight;
  }, [log, result, view, shell]);

  const start = async (usePoints = points) => {
    if (busy || flow.pending) return;
    if (coach) {
      localStorage.setItem(COACH_KEY, '1');
      setCoach(false);
    }
    // 로그인 이동·별 누르러 가기는 연출 없이 바로
    if (view === 'guest' || (view === 'bonus' && !flow.starred)) {
      await flow.draw();
      return;
    }
    const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms: number) => (fast ? Promise.resolve() : sleep(ms));
    const commit = () => setLog([...logRef.current]);
    const push = (line: LogLine) => {
      const index = logRef.current.push(line) - 1;
      commit();
      return (next: LogLine) => {
        logRef.current[index] = next;
        commit();
      };
    };

    setBusy(true);
    setResult(null);
    logRef.current = [];
    commit();
    onStart();
    setShell([]);
    const request = usePoints ? flow.drawPoints() : flow.draw();
    let settled = false;
    request.finally(() => {
      settled = true;
    });

    const typing = push({ cls: C.dim, node: prompt });
    const cmd = usePoints ? './draw.sh --points' : './draw.sh';
    for (let i = 1; i <= cmd.length && !fast; i++) {
      typing({ cls: C.dim, node: prompt + cmd.slice(0, i) });
      await wait(28);
    }
    typing({ cls: C.dim, node: prompt + cmd });
    await wait(250);
    push({
      node: (
        <>
          connecting to north pole... <span className={C.grn}>ok</span>
        </>
      ),
    });
    const bar = push({ node: '' });
    for (let i = 0; i <= 20; i++) {
      bar({
        node: (
          <>
            [<span className={C.grn}>{'█'.repeat(i)}</span>
            <span className={C.dim}>{'.'.repeat(20 - i)}</span>] {i * 5}% shaking capsules...
          </>
        ),
      });
      if (fast) break;
      await wait(45);
    }
    // 응답이 올 때까지 이름을 돌리고, 오면 그 펫에서 멈춘다
    const roll = push({ node: '' });
    for (let i = 0; !fast && (i < 16 || !settled); i++) {
      roll({
        node: (
          <>
            rolling: <span className={C.canary}>{NAMES[i % NAMES.length]}</span>
          </>
        ),
      });
      await wait(60 + Math.min(i, 16) * 12);
    }
    const outcome = await request;
    if (!outcome) {
      logRef.current = [];
      commit();
      setBusy(false);
      return;
    }
    roll({
      node: (
        <>
          rolling: <span className={C.canary}>{outcome.pet}</span> <span className={C.grn}>✔</span>
        </>
      ),
    });
    await wait(300);
    setResult(outcome.pet);
    setBusy(false);
    onResult(outcome.pet);
  };

  const run = (raw: string) => {
    const res = runCommand(raw, { username: flow.username });
    const echo: LogLine = { cls: C.dim, node: prompt + raw };
    const say = (...lines: LogLine[]) => setShell((prev) => [...prev, echo, ...lines]);
    if ('lines' in res)
      return say(...res.lines.map((l) => ({ cls: l.tone === 'plain' ? undefined : C[l.tone], node: l.text })));
    if (res.action === 'clear') {
      logRef.current = [];
      setLog([]);
      setResult(null);
      setShell([]);
      return;
    }
    if (res.action === 'points') {
      if (flow.offer?.canDraw) return void start(true);
      return say({ cls: C.red, node: flow.offer?.text ?? 'error: use your free draw first (./draw.sh)' });
    }
    if (freeLabel) return void start(false);
    if (flow.offer?.canDraw) return say({ node: 'free draws used. try ./draw.sh --points' });
    say({ cls: C.dim, node: 'nothing to draw right now.' });
  };

  // Tab 으로 옮긴 포커스인지 기억한다. 마우스로 누른 버튼에 남은 포커스는 Enter 를 막지 않는다
  const tabFocusRef = useRef(false);
  useEffect(() => {
    const onTab = (e: KeyboardEvent) => {
      if (e.key === 'Tab') tabFocusRef.current = true;
    };
    const onPointer = () => {
      tabFocusRef.current = false;
    };
    window.addEventListener('keydown', onTab);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onTab);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  // 패널 어디서든 Enter 로 무료 뽑기. 포인트 뽑기는 실수로 눌러 포인트가 빠지지 않게 버튼·명령으로만 한다
  useEffect(() => {
    if (!freeLabel) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (target.closest('input, textarea, [contenteditable]')) return;
      // Tab 으로 고른 버튼·링크는 그 요소가 Enter 를 받는다
      if (target.closest('button, a') && tabFocusRef.current) return;
      // 다른 패널 탭·모바일 다른 탭이 열려 있으면(터미널이 안 보이면) 무시
      if (!bottomRef.current?.offsetParent) return;
      e.preventDefault();
      void start();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div aria-live="polite">
      {log.map((line, i) => (
        <pre key={i} className={line.cls}>
          {line.node}
        </pre>
      ))}
      {result && (
        <div ref={resultRef}>
          <ResultBlock pet={result} username={flow.username} />
        </div>
      )}
      {!busy && (
        <>
          {log.length === 0 && !result && <pre className={C.dim}>{`${prompt}./draw.sh`}</pre>}
          {view === 'loading' && <pre className={C.dim}>loading...</pre>}
          {view === 'error' && <pre className={C.red}>error: could not load your coupons — reload the page</pre>}
          {view !== 'loading' &&
            view !== 'error' &&
            !result &&
            phaseLines(view, flow.drawnPets).map((l) => (
              <pre key={l.text} className={l.tone === 'plain' ? undefined : C[l.tone]}>
                {l.text}
              </pre>
            ))}
          {idle && !freeLabel && flow.offer && (
            <>
              <br />
              <pre className={flow.offer.canDraw ? C.c : C.dim}>{flow.offer.text}</pre>
            </>
          )}
          {flow.error && <pre className={C.red}>{flow.error}</pre>}
          {label && (
            <>
              <br />
              <span className="inline-flex items-center gap-[1.5em] mobile:flex-col-reverse mobile:items-start mobile:gap-[0.3em]">
                <button
                  type="button"
                  className="inline-block cursor-pointer whitespace-pre text-[1.15em] leading-[1.25] text-brand-canary animate-[x26-glow_1.8s_ease-in-out_infinite] [text-shadow:0_0_8px_rgba(252,253,156,0.5)] hover:animate-none hover:bg-brand-canary hover:text-black hover:[text-shadow:none] focus-visible:animate-none focus-visible:bg-brand-canary focus-visible:text-black focus-visible:[text-shadow:none] disabled:cursor-wait disabled:opacity-50"
                  aria-label={label}
                  onClick={() => void start()}
                  disabled={flow.pending}
                >
                  {asciiBox(label)}
                </button>
                {coach && (
                  <span className={cn('whitespace-pre text-[1.15em]', C.gold)} aria-hidden>
                    <span className="inline-block animate-[x26-nudge_0.8s_ease-in-out_infinite] mobile:hidden">◀</span>
                    <span className="hidden animate-[x26-nudge-y_0.8s_ease-in-out_infinite] mobile:inline-block">
                      ▼
                    </span>
                    <span className="animate-[x26-blink_1s_steps(1)_infinite]"> start here</span>
                  </span>
                )}
              </span>
              <pre className={cn('mt-[0.5em]', C.dim)}>
                {freeLabel ? (
                  <>
                    {'  ↑ click, or press '}
                    <span className={C.hint}>Enter</span>
                  </>
                ) : (
                  '  ↑ click'
                )}
              </pre>
            </>
          )}
          <br />
          {shell.map((line, i) => (
            <pre key={i} className={line.cls}>
              {line.node}
            </pre>
          ))}
          <form
            className="flex"
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
              setInput('');
            }}
          >
            <label htmlFor="x26-shell" className={cn('whitespace-pre', C.dim)}>
              {prompt}
            </label>
            <input
              id="x26-shell"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="type help"
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit caret-[#7dff9b] outline-none [font:inherit] placeholder:text-[#555]"
            />
          </form>
        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
}

function ResultBlock({ pet, username }: { pet: string; username: string | null }) {
  const legendary = pet === 'POLAR_BEAR';
  const t = useTranslations('Event.Xmas2026');
  // ?pet= 이 있으면 링크 미리보기(OG)가 그 펫 카드로 뜬다
  const eventUrl = `${window.location.origin}/event/${XMAS_2026.code}?pet=${pet}`;
  const shareMsg = shareText(pet, t('share-tail'));
  const xUrl = withUtm(eventUrl, { source: 'x', medium: 'social', content: pet });
  const linkUrl = withUtm(eventUrl, { source: 'share', medium: 'copy_link', content: pet });
  const homeUrl = withUtm(`${window.location.origin}/`, { source: 'github', medium: 'readme' });
  const readme = `[![gitanimals](https://render.gitanimals.org/lines/${username ?? ''})](${homeUrl})`;
  const copy = (text: string) => navigator.clipboard.writeText(text).then(() => toast.success('copied'));
  const shareX = () =>
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMsg)}&url=${encodeURIComponent(xUrl)}`,
      '_blank',
      'noopener',
    );

  return (
    <>
      {/* 모바일은 위 결과 카드가 같은 내용을 크게 보여 줘서 숨긴다 */}
      <pre className="mobile:hidden">
        {legendary ? (
          <span className={C.gold}>!!! LEGENDARY — you got POLAR_BEAR ★ (1%) !!!</span>
        ) : (
          <span className={C.grn}>✔ you got a new pet!</span>
        )}
      </pre>
      <div className="mb-[0.2em] mt-[0.4em] flex items-end gap-[1.4em] mobile:hidden">
        <PetImg type={pet} size={120} />
        <pre>
          <span className={cn('text-[1.2em]', C.canary)}>{pet}</span>
          {'\n'}
          <span className={C.dim}>{resultLabel(pet)}</span>
        </pre>
      </div>
      <pre>
        <button type="button" className={TEXT_BTN} onClick={shareX}>
          [ share on X ]
        </button>{' '}
        <button type="button" className={TEXT_BTN} onClick={() => copy(`${shareMsg}\n${linkUrl}`)}>
          [ copy ]
        </button>{' '}
        <Link href="/mypage" className={TEXT_BTN}>
          [ open mypage → ]
        </Link>
      </pre>
      <pre className={C.dim}># put it in your README:</pre>
      <pre className="whitespace-pre-wrap break-all">
        {readme}{' '}
        <button type="button" className={TEXT_BTN} onClick={() => copy(readme)}>
          [copy]
        </button>
      </pre>
    </>
  );
}

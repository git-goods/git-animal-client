'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Link } from '@/i18n/routing';

import { asciiBox } from '../../landing/(christmas-ascii)/layout';

import { XMAS_2026, XMAS_PETS } from './event';
import { PetImg } from './PetImg';
import { ctaLabel, phaseLines, resultLabel } from './terminalLines';
import { useDrawFlow } from './useDrawFlow';

type LogLine = { cls?: string; node: ReactNode };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const NAMES = XMAS_PETS.map((p) => p.type);

export function Terminal({ onStart, onResult }: { onStart: () => void; onResult: (pet: string) => void }) {
  const flow = useDrawFlow();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const logRef = useRef<LogLine[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const user = flow.username ?? 'guest';
  const prompt = `${user}@gitanimals xmas-2026 % `;
  const view = flow.view;
  const label = busy || view === 'loading' || view === 'error' ? null : ctaLabel(view, flow.starred);

  // 페이지 전체가 아니라 터미널 칸만 맨 아래로 내린다
  useEffect(() => {
    const pane = bottomRef.current?.closest('.x26-pane');
    if (pane) pane.scrollTop = pane.scrollHeight;
  }, [log, result, view]);

  const start = async () => {
    if (busy || flow.pending) return;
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
    const request = flow.draw();
    let settled = false;
    request.finally(() => {
      settled = true;
    });

    const typing = push({ cls: 'dim', node: prompt });
    const cmd = './draw.sh';
    for (let i = 1; i <= cmd.length && !fast; i++) {
      typing({ cls: 'dim', node: prompt + cmd.slice(0, i) });
      await wait(28);
    }
    typing({ cls: 'dim', node: prompt + cmd });
    await wait(250);
    push({
      node: (
        <>
          connecting to north pole... <span className="grn">ok</span>
        </>
      ),
    });
    const bar = push({ node: '' });
    for (let i = 0; i <= 20; i++) {
      bar({
        node: (
          <>
            [<span className="grn">{'█'.repeat(i)}</span>
            <span className="dim">{'.'.repeat(20 - i)}</span>] {i * 5}% shaking capsules...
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
            rolling: <span className="canary">{NAMES[i % NAMES.length]}</span>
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
          rolling: <span className="canary">{outcome.pet}</span> <span className="grn">✔</span>
        </>
      ),
    });
    await wait(300);
    setResult(outcome.pet);
    setBusy(false);
    onResult(outcome.pet);
  };

  // 패널 어디서든 Enter 로 뽑기(버튼·링크 위에선 그 요소가 처리)
  useEffect(() => {
    if (!label) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key !== 'Enter' || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (target.closest('button, a, input, textarea')) return;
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
      {result && <ResultBlock pet={result} username={flow.username} />}
      {!busy && (
        <>
          {log.length === 0 && !result && <pre className="dim">{`${prompt}./draw.sh`}</pre>}
          {view === 'loading' && <pre className="dim">loading...</pre>}
          {view === 'error' && <pre className="red">error: could not load your coupons — reload the page</pre>}
          {view !== 'loading' &&
            view !== 'error' &&
            !result &&
            phaseLines(view, flow.drawnPets).map((l) => (
              <pre key={l.text} className={l.tone === 'plain' ? undefined : l.tone}>
                {l.text}
              </pre>
            ))}
          {flow.error && <pre className="red">{flow.error}</pre>}
          {label && (
            <>
              <br />
              <button
                type="button"
                className="x26-cta"
                aria-label={label}
                onClick={() => void start()}
                disabled={flow.pending}
              >
                {asciiBox(label)}
              </button>
              <pre className="dim" style={{ marginTop: '.5em' }}>
                {'  ↑ click, or press '}
                <span className="hint">Enter</span>
              </pre>
            </>
          )}
          <br />
          <pre className="dim">
            {prompt}
            <span className="blink">█</span>
          </pre>
        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
}

function ResultBlock({ pet, username }: { pet: string; username: string | null }) {
  const legendary = pet === 'POLAR_BEAR';
  const eventUrl = `${window.location.origin}/event/${XMAS_2026.code}`;
  const readme = `![gitanimals](https://render.gitanimals.org/lines/${username ?? ''})`;
  const copy = (text: string) => navigator.clipboard.writeText(text).then(() => toast.success('copied'));
  const shareX = () =>
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        `I got ${pet} from the gitanimals christmas draw 🎄`,
      )}&url=${encodeURIComponent(eventUrl)}`,
      '_blank',
      'noopener',
    );

  return (
    <>
      <pre>
        {legendary ? (
          <span className="gold">!!! LEGENDARY — you got POLAR_BEAR ★ (1%) !!!</span>
        ) : (
          <span className="grn">✔ you got a new pet!</span>
        )}
      </pre>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.4em', margin: '.4em 0 .2em' }}>
        <PetImg type={pet} size={120} />
        <pre>
          <span className="canary" style={{ fontSize: '1.2em' }}>
            {pet}
          </span>
          {'\n'}
          <span className="dim">{resultLabel(pet)}</span>
        </pre>
      </div>
      <pre>
        <button type="button" className="x26-sbtn" onClick={shareX}>
          [ share on X ]
        </button>{' '}
        <button type="button" className="x26-sbtn" onClick={() => copy(eventUrl)}>
          [ copy link ]
        </button>{' '}
        <Link href="/mypage" className="x26-sbtn">
          [ open mypage → ]
        </Link>
      </pre>
      <pre className="dim"># put it in your README:</pre>
      <pre>
        {readme}{' '}
        <button type="button" className="x26-sbtn" onClick={() => copy(readme)}>
          [copy]
        </button>
      </pre>
    </>
  );
}

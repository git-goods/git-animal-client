'use client';

import type { ReactNode } from 'react';
import { cn } from '@gitanimals/ui-tailwind';

import { C } from './styles';

// 모바일은 폭이 좁아 긴 줄(이미 뽑은 펫 목록 등)이 잘리므로 줄바꿈한다
const PANE =
  'min-h-0 flex-1 overflow-y-auto mobile:group-data-[m=draw]/x26:overflow-visible px-[1.4em] py-[0.4em] [scrollbar-width:thin] mobile:[&_pre]:whitespace-pre-wrap mobile:[&_pre]:[overflow-wrap:anywhere]';

export type PanelTab = 'problems' | 'terminal' | 'debug' | 'ports';

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'problems', label: 'PROBLEMS' },
  { id: 'terminal', label: 'TERMINAL' },
  { id: 'debug', label: 'DEBUG CONSOLE' },
  { id: 'ports', label: 'PORTS' },
];

// 터미널 말고 나머지 탭은 이스터에그 문구(목업 그대로)
export function BottomPanel({
  tab,
  onTab,
  terminal,
}: {
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  terminal: ReactNode;
}) {
  return (
    <section className="flex min-h-0 flex-col mobile:flex-1 mobile:group-data-[m=tree]/x26:hidden">
      <div
        className="flex flex-none gap-[1.8em] px-[1.2em] py-[0.5em] font-[system-ui] text-[0.82em] tracking-[0.05em] text-[#8b8b8b] mobile:hidden"
        role="tablist"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab}
            className={cn(
              'cursor-pointer border-0 pb-[0.2em] tracking-[inherit]',
              t.id === tab && 'border-b border-solid border-[#7dff9b] text-white',
            )}
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className="ml-auto">zsh ＋ ⌄ 🗑</span>
      </div>
      {/* 터미널은 탭을 옮겨도 진행 중인 뽑기를 잃지 않게 숨기기만 한다 */}
      <div className={PANE} hidden={tab !== 'terminal'} data-pane>
        {terminal}
      </div>
      {tab === 'problems' && (
        <div className={PANE}>
          <pre>
            <span className={C.grn}>✔</span> No problems have been detected in the workspace.
          </pre>
          <pre className={C.dim}>{"  (except you don't have a christmas pet yet)"}</pre>
        </div>
      )}
      {tab === 'debug' && (
        <div className={PANE}>
          <pre className={C.dim}>&gt; console.log(santa.list)</pre>
          <pre>
            [ <span className={C.s}>&apos;nice&apos;</span>, <span className={C.s}>&apos;nice&apos;</span>,{' '}
            <span className={C.s}>&apos;committed on christmas eve&apos;</span> ]
          </pre>
          <pre className={C.dim}>
            &gt; <span className={C.blink}>█</span>
          </pre>
        </div>
      )}
      {tab === 'ports' && (
        <div className={PANE}>
          <pre className={C.dim}>PORT FORWARDED ADDRESS RUNNING PROCESS</pre>
          <pre>
            1225 <span className={C.p}>north-pole.gitanimals.org</span> sleigh --deliver
          </pre>
        </div>
      )}
    </section>
  );
}

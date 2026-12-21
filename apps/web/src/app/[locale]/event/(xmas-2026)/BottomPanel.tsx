'use client';

import type { ReactNode } from 'react';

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
    <section className="x26-panel">
      <div className="x26-ptabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab}
            className={t.id === tab ? 'on' : undefined}
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span style={{ marginLeft: 'auto' }}>zsh ＋ ⌄ 🗑</span>
      </div>
      {/* 터미널은 탭을 옮겨도 진행 중인 뽑기를 잃지 않게 숨기기만 한다 */}
      <div className="x26-pane" hidden={tab !== 'terminal'}>
        {terminal}
      </div>
      {tab === 'problems' && (
        <div className="x26-pane">
          <pre>
            <span className="grn">✔</span> No problems have been detected in the workspace.
          </pre>
          <pre className="dim">{"  (except you don't have a christmas pet yet)"}</pre>
        </div>
      )}
      {tab === 'debug' && (
        <div className="x26-pane">
          <pre className="dim">&gt; console.log(santa.list)</pre>
          <pre>
            [ <span className="s">&apos;nice&apos;</span>, <span className="s">&apos;nice&apos;</span>,{' '}
            <span className="s">&apos;committed on christmas eve&apos;</span> ]
          </pre>
          <pre className="dim">
            &gt; <span className="blink">█</span>
          </pre>
        </div>
      )}
      {tab === 'ports' && (
        <div className="x26-pane">
          <pre className="dim">PORT     FORWARDED ADDRESS                  RUNNING PROCESS</pre>
          <pre>
            1225     <span className="p">north-pole.gitanimals.org</span>          sleigh --deliver
          </pre>
        </div>
      )}
    </section>
  );
}

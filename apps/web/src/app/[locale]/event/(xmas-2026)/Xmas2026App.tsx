'use client';

import { useCallback, useState } from 'react';

import { BottomPanel, type PanelTab } from './BottomPanel';
import { DrawShView, ReadmeView } from './CodeViews';
import { EditorTabs } from './EditorTabs';
import type { XmasPet } from './event';
import { XMAS_2026, XMAS_PETS } from './event';
import { Explorer, type FileOpen, petFile } from './Explorer';
import { PetPreview, PetSvgView } from './PetPreview';
import { Terminal } from './Terminal';
import { TipToast } from './TipToast';
import { TreeView } from './TreeView';
import { useCountdown } from './useCountdown';

type LeftTab = 'readme' | 'draw';
type RightTab = 'tree' | 'svg';
type MobileTab = 'draw' | 'tree' | 'pets';

const isXmasPet = (pet: string): pet is XmasPet => XMAS_PETS.some((p) => p.type === pet);

export function Xmas2026App() {
  const [left, setLeft] = useState<LeftTab>('readme');
  const [right, setRight] = useState<RightTab>('tree');
  const [panel, setPanel] = useState<PanelTab>('terminal');
  const [mobile, setMobile] = useState<MobileTab>('draw');
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<XmasPet>('POLAR_BEAR');
  const [selectedAt, setSelectedAt] = useState(0);
  const [flash, setFlash] = useState(false);
  const countdown = useCountdown(XMAS_2026.endAt);

  const selectPet = (type: XmasPet, holdMs = 0) => {
    setSelected(type);
    setSelectedAt(Date.now() + holdMs);
  };
  const rotate = useCallback((type: XmasPet) => setSelected(type), []);

  const openFile = (file: FileOpen) => (file === 'tree' ? setRight('tree') : setLeft(file));

  const onResult = (pet: string) => {
    if (isXmasPet(pet)) selectPet(pet, 60_000);
    if (pet === 'POLAR_BEAR') {
      setFlash(true);
      setTimeout(() => setFlash(false), 1600);
    }
  };

  return (
    <div className="x26" data-m={mobile}>
      <div className="x26-title">
        <span className="dots">
          <span style={{ background: '#ff5f57' }} />
          <span style={{ background: '#febc2e' }} />
          <span style={{ background: '#28c840' }} />
        </span>
        <span className="t">xmas-2026 — gitanimals</span>
      </div>

      <div className="x26-body">
        <div className="x26-act" aria-hidden>
          <span className="on">❐</span>
          <span>⌕</span>
          <span>⑂</span>
          <span>▷</span>
          <span>⧉</span>
        </div>

        <Explorer selected={selected} onSelectPet={(type) => selectPet(type)} onOpen={openFile} />

        <main className={`x26-main${expanded ? ' big' : ''}`}>
          <div className="x26-editors">
            <div className="x26-group">
              <EditorTabs<LeftTab>
                tabs={[
                  {
                    id: 'readme',
                    label: (
                      <>
                        <span style={{ color: '#569cd6' }}>ⓘ</span> README.md
                      </>
                    ),
                  },
                  {
                    id: 'draw',
                    label: (
                      <>
                        <span style={{ color: '#89e051' }}>$</span> draw.sh
                      </>
                    ),
                  },
                ]}
                active={left}
                onChange={setLeft}
              />
              <div className="x26-crumb">xmas-2026 › {left === 'readme' ? 'README.md' : 'draw.sh'}</div>
              {left === 'readme' ? <ReadmeView /> : <DrawShView />}
            </div>
            <div className="x26-group">
              <EditorTabs<RightTab>
                tabs={[
                  {
                    id: 'tree',
                    label: (
                      <>
                        <span className="grn">✳</span> tree.ascii
                      </>
                    ),
                  },
                  {
                    id: 'svg',
                    label: (
                      <>
                        <span style={{ color: '#FCFD9C' }}>★</span> {petFile(selected)}
                      </>
                    ),
                  },
                ]}
                active={right}
                onChange={setRight}
              />
              {right === 'tree' ? <TreeView flash={flash} /> : <PetSvgView selected={selected} />}
            </div>
          </div>

          <BottomPanel
            tab={panel}
            onTab={setPanel}
            terminal={
              <Terminal
                onStart={() => {
                  setPanel('terminal');
                  setExpanded(true);
                }}
                onResult={onResult}
              />
            }
          />
        </main>

        <PetPreview selected={selected} selectedAt={selectedAt} onRotate={rotate} flash={flash} />
      </div>

      <TipToast />
      <footer className="x26-sbar">
        {(['draw', 'tree', 'pets'] as const).map((tab, i) => (
          <button
            key={tab}
            type="button"
            className={`mtab${mobile === tab ? ' on' : ''}`}
            onClick={() => setMobile(tab)}
          >
            {i}:{tab}
          </button>
        ))}
        <span className="dsk">⑂ main</span>
        <span className="dsk">⊗ 0 ⚠ 0</span>
        <span className="dsk">🎄 xmas-2026</span>
        <span className="r">{countdown && (countdown === 'ended' ? 'event ended' : `event ends in ${countdown}`)}</span>
        <span className="dsk">UTF-8</span>
      </footer>
    </div>
  );
}

'use client';

import { useCallback, useState } from 'react';
import { cn } from '@gitanimals/ui-tailwind';
import { Blocks, Files, GitBranch, Play, Search } from 'lucide-react';

import { BottomPanel, type PanelTab } from './BottomPanel';
import { DrawShView, ReadmeView } from './CodeViews';
import { DrawsLog, useDrawStats } from './DrawsLog';
import { EditorTabs } from './EditorTabs';
import type { XmasPet } from './event';
import { XMAS_2026, XMAS_PETS } from './event';
import { Explorer, type FileOpen, petFile } from './Explorer';
import { MobileHero } from './MobileHero';
import { PetPreview, PetSvgView } from './PetPreview';
import { C } from './styles';
import { Terminal } from './Terminal';
import { TipToast } from './TipToast';
import { TreeView } from './TreeView';
import { useCountdown } from './useCountdown';

type LeftTab = 'readme' | 'draw';
type RightTab = 'tree' | 'svg';
type MobileTab = 'draw' | 'tree' | 'pets';

const GROUP = 'flex min-h-0 flex-col overflow-hidden mobile:h-full';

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
  const [drawn, setDrawn] = useState<string | null>(null);
  const countdown = useCountdown(XMAS_2026.endAt);
  const stats = useDrawStats();

  const selectPet = (type: XmasPet, holdMs = 0) => {
    setSelected(type);
    setSelectedAt(Date.now() + holdMs);
  };
  const rotate = useCallback((type: XmasPet) => setSelected(type), []);

  const openFile = (file: FileOpen) => (file === 'tree' ? setRight('tree') : setLeft(file));

  const onResult = (pet: string) => {
    setDrawn(pet);
    // 모바일은 결과 카드가 맨 위에 있어서 페이지를 위로 올린다
    if (window.matchMedia('(max-width: 768px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
    if (isXmasPet(pet)) selectPet(pet, 60_000);
    if (pet === 'POLAR_BEAR') {
      setFlash(true);
      setTimeout(() => setFlash(false), 1600);
    }
  };

  return (
    <div
      data-m={mobile}
      className={cn(
        'group/x26 relative grid h-[calc(100vh-60px)] min-h-[560px] grid-rows-[2.6em_1fr_2em] overflow-hidden bg-black',
        'text-[length:max(12px,0.95vw)] leading-[1.5] text-[#d4d4d4] [font-variant-ligatures:none] [&_pre]:[font-family:inherit]',
        'motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none',
        'mobile:h-[calc(100dvh-60px)] mobile:grid-rows-[1fr_2.4em] mobile:text-[13px]',
        // 모바일 0:draw 는 칸 안 스크롤 대신 페이지 전체가 스크롤된다
        'mobile:data-[m=draw]:h-auto mobile:data-[m=draw]:min-h-[calc(100dvh-60px)] mobile:data-[m=draw]:overflow-visible',
      )}
    >
      <div className="flex items-center border-b border-solid border-[#2a2a2a] bg-[#181818] px-[1em] font-[system-ui] text-[0.92em] text-[#9d9d9d] mobile:hidden">
        <span>
          <span className="mr-[0.45em] inline-block size-[0.85em] rounded-full bg-[#ff5f57]" />
          <span className="mr-[0.45em] inline-block size-[0.85em] rounded-full bg-[#febc2e]" />
          <span className="mr-[0.45em] inline-block size-[0.85em] rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto">xmas-2026 — gitanimals</span>
      </div>

      <div className="grid min-h-0 grid-cols-[3.4%_14%_minmax(0,1fr)_25%] mobile:block mobile:min-w-0 mobile:overflow-hidden mobile:group-data-[m=draw]/x26:overflow-visible">
        <div
          className="flex flex-col border-r border-solid border-[#2a2a2a] bg-[#181818] pt-[0.4em] text-[#858585] mobile:hidden"
          aria-hidden
        >
          {[Files, Search, GitBranch, Play, Blocks].map((Icon, i) => (
            <span
              key={i}
              className={cn(
                'flex justify-center border-0 border-l-2 border-solid border-transparent py-[0.7em]',
                i === 0 && 'border-[#7dff9b] text-white',
              )}
            >
              <Icon className="size-[1.6em]" strokeWidth={1.5} />
            </span>
          ))}
        </div>

        <Explorer selected={selected} onSelectPet={(type) => selectPet(type)} onOpen={openFile} />

        <main
          className={cn(
            'grid min-h-0 [transition:grid-template-rows_0.5s_ease] mobile:flex mobile:h-full mobile:flex-col mobile:group-data-[m=pets]/x26:hidden',
            expanded ? 'grid-rows-[34%_66%]' : 'grid-rows-[56%_44%]',
          )}
        >
          <div className="grid min-h-0 grid-cols-[52%_48%] border-b border-solid border-[#2a2a2a] mobile:block mobile:min-h-0 mobile:flex-1 mobile:border-0 mobile:group-data-[m=draw]/x26:hidden">
            <div className={cn(GROUP, 'border-r border-solid border-[#2a2a2a] mobile:hidden')}>
              <EditorTabs<LeftTab>
                tabs={[
                  {
                    id: 'readme',
                    label: (
                      <>
                        <span className="text-[#569cd6]">ⓘ</span> README.md
                      </>
                    ),
                  },
                  {
                    id: 'draw',
                    label: (
                      <>
                        <span className="text-[#89e051]">$</span> draw.sh
                      </>
                    ),
                  },
                ]}
                active={left}
                onChange={setLeft}
              />
              <div className="flex-none px-[1em] py-[0.2em] text-[0.82em] text-[#777] mobile:hidden">
                xmas-2026 › {left === 'readme' ? 'README.md' : 'draw.sh'}
              </div>
              {left === 'readme' ? <ReadmeView /> : <DrawShView />}
            </div>
            <div className={GROUP}>
              <EditorTabs<RightTab>
                tabs={[
                  {
                    id: 'tree',
                    label: (
                      <>
                        <span className={C.grn}>✳</span> tree.ascii
                      </>
                    ),
                  },
                  {
                    id: 'svg',
                    label: (
                      <>
                        <span className="text-brand-canary">★</span> {petFile(selected)}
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

          <MobileHero selected={selected} drawn={drawn} onPick={(type) => selectPet(type)} />
          <BottomPanel
            tab={panel}
            onTab={setPanel}
            terminal={
              <Terminal
                onStart={() => {
                  setPanel('terminal');
                  setExpanded(true);
                  setDrawn(null);
                }}
                onResult={onResult}
              />
            }
          />
          {/* 모바일 0:draw 는 터미널 아래가 비어서 다른 사람 뽑기 기록을 둔다(데스크톱은 진열대 아래) */}
          <div className="hidden flex-none mobile:group-data-[m=draw]/x26:block">
            <DrawsLog />
          </div>
        </main>

        <PetPreview selected={selected} selectedAt={selectedAt} onRotate={rotate} onSelect={selectPet} flash={flash} />
      </div>

      <TipToast />
      <footer className="z-10 flex items-center mobile:sticky mobile:bottom-0 gap-[1.4em] overflow-hidden whitespace-nowrap bg-[#7dff9b] px-[1em] text-[0.85em] font-bold text-black">
        {(['draw', 'tree', 'pets'] as const).map((tab, i) => (
          <button
            key={tab}
            type="button"
            className={cn(
              'hidden cursor-pointer px-[0.2em] font-bold mobile:inline-block',
              mobile === tab && 'bg-black text-[#7dff9b]',
            )}
            onClick={() => setMobile(tab)}
          >
            {i}:{tab}
          </button>
        ))}
        <span className="mobile:hidden">⑂ main</span>
        <span className="mobile:hidden">⊗ 0 ⚠ 0</span>
        <span className="mobile:hidden">🎄 xmas-2026</span>
        {stats.data && <span className="mobile:hidden">🎁 {stats.data.total.toLocaleString()} drawn</span>}
        <span className="ml-auto">
          {countdown && (countdown === 'ended' ? 'event ended' : `event ends in ${countdown}`)}
        </span>
        <span className="mobile:hidden">UTF-8</span>
      </footer>
    </div>
  );
}

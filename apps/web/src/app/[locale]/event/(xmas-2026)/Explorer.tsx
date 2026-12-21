'use client';

import { cn } from '@gitanimals/ui-tailwind';

import type { XmasPet } from './event';
import { C, ICON } from './styles';

const ROW = 'block w-full overflow-hidden text-ellipsis whitespace-nowrap px-[1em] py-[0.12em] text-left';
const FILE = cn(ROW, 'cursor-pointer hover:bg-[#222]');

export type FileOpen = 'readme' | 'draw' | 'tree';

const PET_FILES: { type: XmasPet; file: string }[] = [
  { type: 'GINGERBREAD', file: 'gingerbread.svg' },
  { type: 'GINGERBREAD_SMILE', file: 'gingerbread_smile.svg' },
  { type: 'GINGERBREAD_DOT', file: 'gingerbread_dot.svg' },
  { type: 'GINGERBREAD_ICING', file: 'gingerbread_icing.svg' },
  { type: 'POLAR_BEAR', file: 'polar_bear.svg' },
];

export const petFile = (type: string) => PET_FILES.find((p) => p.type === type)?.file ?? `${type.toLowerCase()}.svg`;

// 펫 파일을 누르면 진열대만 바뀐다. 에디터 탭은 그대로 둔다.
export function Explorer({
  selected,
  onSelectPet,
  onOpen,
}: {
  selected: XmasPet;
  onSelectPet: (type: XmasPet) => void;
  onOpen: (file: FileOpen) => void;
}) {
  const indent = '\u00a0\u00a0\u00a0\u00a0\u00a0';
  return (
    <nav
      className="overflow-hidden border-r border-solid border-[#2a2a2a] bg-[#141414] py-[0.6em] text-[0.92em] mobile:hidden"
      aria-label="explorer"
    >
      <div className="px-[1em] pb-[0.5em] text-[0.85em] tracking-[0.08em] text-[#9d9d9d]">EXPLORER</div>
      <div className={ROW}>
        ⌄ <b>XMAS-2026</b>
      </div>
      <div className={ROW}>
        {'\u00a0\u00a0'}⌄ <span className={ICON}>📁</span>pets
      </div>
      {PET_FILES.map(({ type, file }) => {
        const legendary = type === 'POLAR_BEAR';
        return (
          <button
            key={type}
            type="button"
            className={cn(FILE, selected === type && 'bg-[#2a2d2e] outline outline-1 outline-[#7dff9b55]')}
            onClick={() => onSelectPet(type)}
          >
            {indent}
            <span className={cn(ICON, legendary ? 'text-brand-canary' : 'text-[#e5a46a]')}>
              {legendary ? '★' : '◆'}
            </span>
            <span className={legendary ? C.canary : undefined}>{file}</span>
          </button>
        );
      })}
      <button type="button" className={FILE} onClick={() => onOpen('readme')}>
        {'\u00a0\u00a0'}
        <span className={cn(ICON, 'text-[#569cd6]')}>ⓘ</span>
        README.md
      </button>
      <button type="button" className={FILE} onClick={() => onOpen('tree')}>
        {'\u00a0\u00a0'}
        <span className={cn(ICON, C.grn)}>✳</span>tree.ascii
      </button>
      <button type="button" className={FILE} onClick={() => onOpen('draw')}>
        {'\u00a0\u00a0'}
        <span className={cn(ICON, 'text-[#89e051]')}>$</span>
        draw.sh
      </button>
    </nav>
  );
}

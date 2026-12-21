'use client';

import type { XmasPet } from './event';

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
    <nav className="x26-side" aria-label="explorer">
      <div className="h">EXPLORER</div>
      <div className="r">
        ⌄ <b>XMAS-2026</b>
      </div>
      <div className="r">
        {'\u00a0\u00a0'}⌄ <span className="ic">📁</span>pets
      </div>
      {PET_FILES.map(({ type, file }) => {
        const legendary = type === 'POLAR_BEAR';
        return (
          <button
            key={type}
            type="button"
            className={`r${selected === type ? ' sel' : ''}`}
            onClick={() => onSelectPet(type)}
          >
            {indent}
            <span className="ic" style={{ color: legendary ? '#FCFD9C' : '#e5a46a' }}>
              {legendary ? '★' : '◆'}
            </span>
            <span className={legendary ? 'canary' : undefined}>{file}</span>
          </button>
        );
      })}
      <button type="button" className="r" onClick={() => onOpen('readme')}>
        {'\u00a0\u00a0'}
        <span className="ic" style={{ color: '#569cd6' }}>
          ⓘ
        </span>
        README.md
      </button>
      <button type="button" className="r" onClick={() => onOpen('tree')}>
        {'\u00a0\u00a0'}
        <span className="ic grn">✳</span>tree.ascii
      </button>
      <button type="button" className="r" onClick={() => onOpen('draw')}>
        {'\u00a0\u00a0'}
        <span className="ic" style={{ color: '#89e051' }}>
          $
        </span>
        draw.sh
      </button>
    </nav>
  );
}

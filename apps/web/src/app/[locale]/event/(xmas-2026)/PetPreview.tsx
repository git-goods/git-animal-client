'use client';

import { useEffect, useState } from 'react';

import type { XmasPet } from './event';
import { XMAS_PETS } from './event';
import { petFile } from './Explorer';
import { PetImg } from './PetImg';
import { nextIndex } from './petOrder';

// 진열대 순서: 북극곰을 맨 앞에(목업 순서)
export const SHOWCASE: XmasPet[] = [
  'POLAR_BEAR',
  'GINGERBREAD',
  'GINGERBREAD_SMILE',
  'GINGERBREAD_DOT',
  'GINGERBREAD_ICING',
];

export const petCaption = (type: string) => {
  const info = XMAS_PETS.find((p) => p.type === type);
  return info ? `${type}${info.rarity === 'legendary' ? ' ★' : ''} ${info.rate}%` : type;
};

const ROTATE_MS = 3000;
const PAUSE_MS = 8000;

// 3초마다 다음 펫. 누가 고르면(selectedAt 갱신) 8초 동안 멈춘다.
export function PetPreview({
  selected,
  selectedAt,
  onRotate,
  flash,
}: {
  selected: XmasPet;
  selectedAt: number;
  onRotate: (type: XmasPet) => void;
  flash: boolean;
}) {
  const [, force] = useState(0);
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    const id = setInterval(() => {
      if (Date.now() - selectedAt < PAUSE_MS) return;
      onRotate(SHOWCASE[nextIndex(SHOWCASE.indexOf(selected), SHOWCASE.length)]);
      force((n) => n + 1);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [selected, selectedAt, onRotate]);

  const index = SHOWCASE.indexOf(selected);
  return (
    <aside className={`x26-right${flash ? ' flash' : ''}`} aria-label="pet preview">
      <span className="rh">PREVIEW · {petFile(selected)}</span>
      <pre className="dim">+------------------------------+</pre>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', margin: '.6em 0' }}>
        <PetImg type={selected} size={190} />
      </div>
      <pre className="dim">+------------------------------+</pre>
      <pre className={selected === 'POLAR_BEAR' ? 'canary' : undefined} style={{ marginTop: '.6em' }}>
        {petCaption(selected)}
      </pre>
      <pre className="dim" style={{ marginTop: '.3em' }}>
        {`◀  ${SHOWCASE.map((_, i) => (i === index ? '●' : '○')).join(' ')}  ▶`}
      </pre>
    </aside>
  );
}

export function PetSvgView({ selected }: { selected: XmasPet }) {
  return (
    <div className="x26-svg">
      <PetImg type={selected} size={260} />
      <pre className="dim" style={{ marginTop: '1em' }}>
        {`${petCaption(selected)}  ·  pets/${petFile(selected)}`}
      </pre>
    </div>
  );
}

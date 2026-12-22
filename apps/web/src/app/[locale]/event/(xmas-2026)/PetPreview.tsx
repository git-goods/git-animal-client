'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@gitanimals/ui-tailwind';

import { DrawsLog } from './DrawsLog';
import type { XmasPet } from './event';
import { petCaption } from './event';
import { petFile } from './Explorer';
import { PetImg } from './PetImg';
import { nextIndex, prevIndex } from './petOrder';
import { C, FLASH } from './styles';

// 진열대 순서: 북극곰을 맨 앞에(목업 순서)
export const SHOWCASE: XmasPet[] = [
  'POLAR_BEAR',
  'GINGERBREAD',
  'GINGERBREAD_SMILE',
  'GINGERBREAD_DOT',
  'GINGERBREAD_ICING',
];

const PAGER = 'cursor-pointer px-[0.15em] hover:text-white focus-visible:text-white';
const ROTATE_MS = 3000;
const PAUSE_MS = 8000;

// 3초마다 다음 펫. 누가 고르면(selectedAt 갱신) 8초 동안 멈춘다.
export function PetPreview({
  selected,
  selectedAt,
  onRotate,
  onSelect,
  flash,
}: {
  selected: XmasPet;
  selectedAt: number;
  onRotate: (type: XmasPet) => void;
  onSelect: (type: XmasPet) => void;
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
  const asideRef = useRef<HTMLElement>(null);

  // ← → 로도 넘긴다. 입력칸 안이거나 미리보기가 안 보이면(모바일 다른 탭) 무시
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
      if (!asideRef.current?.offsetParent) return;
      e.preventDefault();
      const step = e.key === 'ArrowLeft' ? prevIndex : nextIndex;
      onSelect(SHOWCASE[step(index, SHOWCASE.length)]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onSelect]);

  return (
    <aside
      ref={asideRef}
      className={cn(
        'relative flex min-h-0 flex-col items-center justify-center overflow-hidden border-l border-solid border-[#2a2a2a] bg-black',
        'mobile:h-full mobile:border-0 mobile:group-data-[m=draw]/x26:hidden mobile:group-data-[m=tree]/x26:hidden',
        flash && FLASH,
      )}
      aria-label="pet preview"
    >
      <span className="absolute left-0 top-0 px-[1em] py-[0.6em] font-[system-ui] text-[0.8em] tracking-[0.06em] text-[#8b8b8b]">
        PREVIEW · {petFile(selected)}
      </span>
      <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center">
        <pre className={C.dim}>+------------------------------+</pre>
        <div className="my-[0.6em] flex items-end justify-center">
          <PetImg type={selected} size={190} />
        </div>
        <pre className={C.dim}>+------------------------------+</pre>
        <pre className={cn('mt-[0.6em]', selected === 'POLAR_BEAR' && C.canary)}>{petCaption(selected)}</pre>
        <div className={cn('mt-[0.3em] flex items-center gap-[0.6em]', C.dim)}>
          <button
            type="button"
            className={PAGER}
            aria-label="previous pet (←)"
            onClick={() => onSelect(SHOWCASE[prevIndex(index, SHOWCASE.length)])}
          >
            ◀
          </button>
          {SHOWCASE.map((type, i) => (
            <button
              key={type}
              type="button"
              className={PAGER}
              aria-label={type}
              aria-current={i === index}
              onClick={() => onSelect(type)}
            >
              {i === index ? '●' : '○'}
            </button>
          ))}
          <button
            type="button"
            className={PAGER}
            aria-label="next pet (→)"
            onClick={() => onSelect(SHOWCASE[nextIndex(index, SHOWCASE.length)])}
          >
            ▶
          </button>
        </div>
      </div>
      <DrawsLog />
    </aside>
  );
}

export function PetSvgView({ selected }: { selected: XmasPet }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden [background:repeating-conic-gradient(#151515_0_25%,#0c0c0c_0_50%)_0_0/16px_16px]">
      <PetImg type={selected} size={260} />
      <pre className={cn('mt-[1em]', C.dim)}>{`${petCaption(selected)}  ·  pets/${petFile(selected)}`}</pre>
    </div>
  );
}

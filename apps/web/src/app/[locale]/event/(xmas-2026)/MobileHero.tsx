'use client';

import { cn } from '@gitanimals/ui-tailwind';

import type { XmasPet } from './event';
import { petCaption, XMAS_PETS } from './event';
import { PetImg } from './PetImg';
import { C } from './styles';

// 모바일 0:draw 탭 위쪽. 터미널만 있으면 무슨 이벤트인지 안 보여서 펫 다섯 마리와 한 줄 설명을 둔다.
export function MobileHero({ selected, onPick }: { selected: XmasPet; onPick: (type: XmasPet) => void }) {
  return (
    <div className="hidden flex-none border-0 border-b border-solid border-[#2a2a2a] px-[1.2em] py-[0.9em] mobile:group-data-[m=draw]/x26:block">
      <pre className="font-bold text-[#569cd6]"># gitanimals · xmas-2026</pre>
      <pre className="mt-[0.2em] whitespace-pre-wrap">
        pixel pets that live in your <span className={C.p}>GitHub README</span>.
      </pre>
      <div className="mt-[0.8em] flex items-end justify-between">
        {XMAS_PETS.map(({ type }) => (
          <button
            key={type}
            type="button"
            aria-label={type}
            className={cn(
              'cursor-pointer border-0 border-b-2 border-solid border-transparent pb-[0.2em]',
              type === selected && 'border-[#7dff9b]',
            )}
            onClick={() => onPick(type)}
          >
            <PetImg type={type} size={56} />
          </button>
        ))}
      </div>
      <pre className={cn('mt-[0.5em]', selected === 'POLAR_BEAR' ? C.canary : C.dim)}>
        {`> ${petCaption(selected)}`}
      </pre>
      <pre className={C.dim}>5 christmas pets · free draw, once per account</pre>
    </div>
  );
}

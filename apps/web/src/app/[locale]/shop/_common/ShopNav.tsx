'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useIsMobile } from '@gitanimals/react';
import { userQueries } from '@gitanimals/react-query';
import { cn } from '@gitanimals/ui-tailwind';
import { wrap } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';

import { addNumberComma } from '@/utils/number';

// 구역 제목(Pet Gotcha·Auction·Background)과 같은 이름을 쓴다
const SECTIONS = [
  { id: 'gotcha', label: 'Pet Gotcha' },
  { id: 'auction', label: 'Auction' },
  { id: 'background', label: 'Background' },
] as const;

/**
 * 왼쪽 위 포인트 상자 아래에 접었다 펴는 목차를 붙인다. 경매 판은 데스크톱에서 이 상자 오른쪽에 놓인다(_auction/index.tsx).
 * 모바일은 화면을 가리지 않게 접힌 채로 시작한다
 */
export function ShopNav() {
  const isMobile = useIsMobile();
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? !isMobile;
  const active = useActiveSection(open);

  return (
    <nav className={navStyle}>
      <Points />
      <button
        type="button"
        onClick={() => setToggled(!open)}
        aria-expanded={open}
        aria-label={open ? 'Hide sections' : 'Show sections'}
        className="absolute top-[10px] right-[10px] grid place-items-center w-[24px] h-[24px] rounded-full text-white-alpha-50 hover:text-white hover:bg-white-alpha-10 mobile:top-[6px] mobile:right-[6px]"
      >
        <ChevronDown size={16} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      <div
        className={cn(
          'flex flex-col gap-[2px] mt-[10px] pt-[10px] border-t border-solid border-white-alpha-25',
          'mobile:mt-[6px] mobile:pt-[6px]',
          !open && 'hidden',
        )}
      >
        {SECTIONS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
              history.replaceState(history.state, '', `#${id}`);
            }}
            aria-current={active === id ? 'true' : undefined}
            className={cn(linkStyle, active === id && 'bg-white-alpha-25 text-white hover:text-white')}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}

// 화면 가운데 줄을 넘어간 마지막 구역을 지금 보는 구역으로 친다.
// 배경 구역은 데이터를 받은 뒤에 그려지므로 그때그때 찾는다
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      const current = SECTIONS.findLast(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top <= middle;
      });
      setActive(current?.id ?? SECTIONS[0].id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return active;
}

const Points = wrap
  .ErrorBoundary({ fallback: null })
  .Suspense({ fallback: null })
  .on(function Points() {
    const { data } = useSuspenseQuery(userQueries.userOptions());

    return (
      <div className="flex flex-col gap-[4px] text-white">
        <span className="glyph16-bold mobile:hidden">My Points</span>
        <span className="flex items-center gap-[6px] glyph32-bold mobile:glyph15-bold">
          <Image width={28} height={28} src="/shop/coin.webp" alt="coin" />
          {addNumberComma(data.points)}P
        </span>
      </div>
    );
  });

const navStyle = cn(
  'fixed top-[calc(var(--header-height)+8px)] left-[20px] z-sticky flex flex-col w-[calc(var(--shop-aside)-40px)] p-[12px_16px] rounded-[12px]',
  'bg-black-alpha-25 backdrop-blur-[7px]',
  'mobile:left-[12px] mobile:w-auto mobile:p-[6px_36px_6px_8px]',
);

const linkStyle = cn(
  'px-[10px] py-[6px] rounded-[8px] whitespace-nowrap glyph16-bold text-white-alpha-50 hover:text-white-alpha-75',
  'mobile:px-[8px] mobile:py-[4px] mobile:glyph14-bold',
);

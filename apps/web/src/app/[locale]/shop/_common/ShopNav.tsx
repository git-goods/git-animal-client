'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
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
 * 1024px 이하는 경매 판을 비켜 놓을 자리가 없어, 작은 상자로 접힌 채 시작하고 판은 상자 아래에 놓인다
 */
export function ShopNav() {
  const compact = useIsCompact();
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? !compact;
  const active = useActiveSection(open);

  return (
    <nav className={navStyle}>
      <Points />
      <button
        type="button"
        onClick={() => setToggled(!open)}
        aria-expanded={open}
        aria-label={open ? 'Hide sections' : 'Show sections'}
        className="absolute top-[10px] right-[10px] grid place-items-center w-[24px] h-[24px] rounded-full text-white-alpha-50 hover:text-white hover:bg-white-alpha-10 tablet:top-[6px] tablet:right-[6px]"
      >
        <ChevronDown size={16} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      <div
        className={cn(
          'flex flex-col gap-[2px] mt-[10px] pt-[10px] border-t border-solid border-white-alpha-25',
          'tablet:mt-[6px] tablet:pt-[6px]',
          !open && 'hidden',
          // 서버 렌더와 첫 화면에는 너비를 모르니, 아직 누르지 않았으면 좁은 화면에서는 CSS 로 접어 둔다
          toggled === null && 'tablet:hidden',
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
              if (compact) setToggled(false);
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
      // 마지막 구역은 짧아서 가운데 줄까지 못 올라올 수 있으니, 바닥까지 내렸으면 마지막 구역으로 친다
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      const current = atBottom
        ? SECTIONS[SECTIONS.length - 1]
        : SECTIONS.findLast(({ id }) => {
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

const COMPACT_QUERY = '(max-width: 1024px)';

function useIsCompact() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(COMPACT_QUERY);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(COMPACT_QUERY).matches,
    () => false,
  );
}

const Points = wrap
  .ErrorBoundary({ fallback: null })
  .Suspense({ fallback: null })
  .on(function Points() {
    const { data } = useSuspenseQuery(userQueries.userOptions());

    return (
      <div className="flex flex-col gap-[4px] text-white">
        <span className="glyph16-bold tablet:hidden">My Points</span>
        <span className="flex items-center gap-[6px] glyph32-bold tablet:glyph15-bold">
          <Image width={28} height={28} src="/shop/coin.webp" alt="coin" />
          {addNumberComma(data.points)}P
        </span>
      </div>
    );
  });

const navStyle = cn(
  'fixed top-[calc(var(--header-height)+8px)] left-[20px] z-sticky flex flex-col min-w-[calc(var(--shop-aside)-40px)] w-max p-[12px_16px] rounded-[12px]',
  'bg-black-alpha-25 backdrop-blur-[7px]',
  'tablet:left-[12px] tablet:min-w-0 tablet:p-[6px_36px_6px_8px]',
);

const linkStyle = cn(
  'px-[10px] py-[6px] rounded-[8px] whitespace-nowrap glyph16-bold text-white-alpha-50 hover:text-white-alpha-75',
  'tablet:px-[8px] tablet:py-[4px] tablet:glyph14-bold',
);

/* eslint-disable @next/next/no-img-element */
'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { userQueries } from '@gitanimals/react-query';
import { cn, Skeleton } from '@gitanimals/ui-tailwind';
import { wrap } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';

import { Link, usePathname } from '@/i18n/routing';
import { addNumberComma } from '@/utils/number';

const headerStyle = cn(
  // 아래 내용과 나뉘도록 헤더 전체에 선을 긋고, 고른 탭 밑줄이 그 선 위에 얹힌다
  'flex items-center gap-[24px] h-[64px] mx-[32px] mb-[16px] shrink-0 border-b border-solid border-white-alpha-25',
  'mobile:flex-col mobile:items-stretch mobile:h-auto mobile:gap-[6px] mobile:mx-0 mobile:mb-0 mobile:px-[16px] mobile:pt-[14px] mobile:border-b-0',
);

export const MypageHeader = wrap
  .ErrorBoundary({ fallback: <header className={headerStyle} /> })
  .Suspense({
    fallback: (
      <header className={headerStyle}>
        <Skeleton className="h-[34px] w-[34px] rounded-full" />
      </header>
    ),
  })
  .on(function MypageHeader() {
    const t = useTranslations('Mypage');
    const pathname = usePathname();
    const { data } = useSuspenseQuery(userQueries.userOptions());

    const tabs = [
      { href: '/mypage', label: t('customize') },
      { href: '/mypage/my-pet', label: t('my-pet') },
    ] as const;

    return (
      <header className={headerStyle}>
        <div className={profileStyle}>
          <img src={data.profileImage ?? ''} alt="" width={34} height={34} className={avatarStyle} />
          <p className="glyph18-bold text-white">{data.username}</p>
          <span className={pointStyle}>
            <Image src="/mypage/coin.svg" alt="coin" width={16} height={16} />
            {addNumberComma(data.points ?? 0)}
          </span>
          <Link href="/laboratory" className={cn(labStyle, 'hidden mobile:block')}>
            {t('laboratory')} →
          </Link>
        </div>
        <nav className={tabListStyle}>
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(tabStyle, pathname === tab.href && tabSelectedStyle)}
              aria-current={pathname === tab.href ? 'page' : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <Link href="/laboratory" className={cn(labStyle, 'ml-auto mobile:hidden')}>
          {t('laboratory')} →
        </Link>
      </header>
    );
  });

const profileStyle = 'flex items-center gap-[10px]';

const avatarStyle = 'w-[34px] h-[34px] rounded-full bg-white object-cover';

const pointStyle = 'flex items-center gap-[4px] glyph14-regular text-white-alpha-75';

const labStyle = 'glyph14-regular text-white-alpha-75 hover:text-white mobile:ml-auto';

const tabListStyle = cn(
  'flex self-stretch gap-[4px] pl-[24px] border-l border-solid border-white-alpha-25 my-[16px] -mb-px',
  'mobile:my-0 mobile:mb-0 mobile:pl-0 mobile:border-l-0 mobile:h-[44px] mobile:border-b mobile:border-white-alpha-25',
);

const tabStyle = cn(
  'flex items-center gap-[6px] px-[16px] -mt-[16px] glyph18-bold text-white-alpha-50 border-b-[3px] border-solid border-transparent',
  'hover:text-white-alpha-75 hover:bg-white-alpha-5 rounded-t-[8px]',
  'mobile:flex-1 mobile:justify-center mobile:mt-0 mobile:glyph16-bold',
);

const tabSelectedStyle = 'text-white bg-white-alpha-10 border-white hover:text-white hover:bg-white-alpha-10';

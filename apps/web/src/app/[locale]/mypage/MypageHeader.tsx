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
  'flex items-end gap-[24px] h-[64px] px-[16px] shrink-0',
  'mobile:flex-col mobile:items-stretch mobile:h-auto mobile:gap-[6px] mobile:px-[16px] mobile:pt-[14px]',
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
        <Link href="/laboratory" className={cn(labStyle, 'mobile:hidden')}>
          {t('laboratory')} →
        </Link>
      </header>
    );
  });

const profileStyle = 'flex items-center gap-[10px] ml-auto self-center mobile:ml-0 mobile:self-stretch mobile:order-first';

const avatarStyle = 'w-[34px] h-[34px] rounded-full bg-white object-cover';

const pointStyle = 'flex items-center gap-[4px] glyph14-regular text-white-alpha-75';

const labStyle = 'self-center glyph14-regular text-white-alpha-75 hover:text-white mobile:ml-auto';

const tabListStyle = cn(
  'flex gap-[4px] h-[52px]',
  'mobile:h-[44px] mobile:border-b mobile:border-solid mobile:border-white-alpha-25',
);

// 고른 탭은 아래 폴더 판(layout.tsx)과 같은 색으로 이어지고, 양옆 오목한 모서리로 판에 붙는다
const tabStyle = cn(
  'relative flex items-center px-[28px] rounded-t-[16px] glyph18-bold text-white-alpha-50 hover:text-white-alpha-75',
  'mobile:flex-1 mobile:justify-center mobile:px-0 mobile:rounded-none mobile:glyph16-bold mobile:border-b-[3px] mobile:border-solid mobile:border-transparent',
);

const tabSelectedStyle = cn(
  'text-white hover:text-white bg-black-alpha-10',
  "before:content-[''] before:absolute before:bottom-0 before:-left-[16px] before:w-[16px] before:h-[16px] before:bg-[radial-gradient(circle_at_0_0,transparent_16px,rgba(0,0,0,0.1)_16.5px)]",
  "after:content-[''] after:absolute after:bottom-0 after:-right-[16px] after:w-[16px] after:h-[16px] after:bg-[radial-gradient(circle_at_100%_0,transparent_16px,rgba(0,0,0,0.1)_16.5px)]",
  'first:before:hidden',
  'mobile:bg-transparent mobile:border-white mobile:before:hidden mobile:after:hidden',
);

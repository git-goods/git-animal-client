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
  'flex items-center gap-[24px] h-[64px] px-[32px] shrink-0',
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

const tabListStyle =
  'flex items-center ml-[16px] mobile:ml-0 mobile:self-center mobile:bg-black-alpha-25 mobile:p-[4px] mobile:rounded-[16px]';

// 상점 탭(shop/_auction/Tab.tsx)과 같은 모양
const tabStyle = cn(
  'py-[4px] px-[10px] glyph24-bold text-white-alpha-25 transition-colors duration-300 hover:text-white-alpha-50',
  'mobile:h-[32px] mobile:px-[16px] mobile:py-0 mobile:inline-flex mobile:items-center mobile:rounded-[32px] mobile:glyph16-bold',
);

const tabSelectedStyle = 'text-white hover:text-white mobile:bg-white-alpha-10';

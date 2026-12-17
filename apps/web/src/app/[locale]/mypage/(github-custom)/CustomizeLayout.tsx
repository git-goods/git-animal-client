'use client';

import type { ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@gitanimals/ui-tailwind';
import { Copy } from 'lucide-react';

import { Link } from '@/i18n/routing';

type Mode = 'farm' | 'line';

interface Props {
  mode: Mode;
  preview: ReactNode;
  onPublish: () => void;
  options: ReactNode;
  pets: ReactNode;
}

const MODE_QUERY: Record<Mode, string> = { farm: 'farm-type', line: 'line-type' };

export function CustomizeLayout({ mode, preview, onPublish, options, pets }: Props) {
  const t = useTranslations('Mypage');
  const searchParams = useSearchParams();

  // 1 Type 의 펫·크기 쿼리를 Farm 에 다녀와도 잃지 않게 그대로 들고 다닌다
  const hrefOf = (target: Mode) => {
    const query = new URLSearchParams(searchParams.toString());
    query.set('type', MODE_QUERY[target]);
    return `/mypage?${query.toString()}`;
  };

  return (
    <div className={containerStyle}>
      <section className={leftStyle}>
        <div className={stickyStyle}>
          <div className="flex items-center gap-[10px]">
            <nav className={modeListStyle}>
              {(['farm', 'line'] as const).map((target) => (
                <Link
                  key={target}
                  href={hrefOf(target)}
                  replace
                  scroll={false}
                  className={cn(modeStyle, mode === target && modeSelectedStyle)}
                  aria-current={mode === target ? 'page' : undefined}
                >
                  {target === 'farm' ? 'Farm' : '1 Type'}
                </Link>
              ))}
            </nav>
            <button type="button" className={publishStyle} onClick={onPublish} data-tour="publish">
              <Copy size={16} />
              {t('GithubGuide.upload-button')}
            </button>
          </div>
          <div data-tour="preview">{preview}</div>
        </div>
        <div className={optionsStyle}>{options}</div>
      </section>
      <section className={petsStyle} data-tour="pet">
        {pets}
      </section>
      <div className={publishFadeStyle} aria-hidden />
    </div>
  );
}

const containerStyle = cn(
  'grid grid-cols-[640px_minmax(0,1fr)] gap-[24px] px-[32px] pb-[20px]',
  'h-[calc(100vh-var(--header-height)-64px)] min-h-[480px]',
  'tablet:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
  'mobile:flex mobile:flex-col mobile:h-auto mobile:min-h-0 mobile:px-0 mobile:pb-[100px] mobile:gap-0',
);

const leftStyle = 'flex flex-col gap-[16px] min-h-0 mobile:contents';

const stickyStyle = cn(
  'flex flex-col gap-[16px] shrink-0',
  'mobile:sticky mobile:top-[60px] mobile:z-floating mobile:bg-green-500 mobile:px-[16px] mobile:py-[12px] mobile:gap-[10px]',
);

const optionsStyle = 'flex-1 min-h-0 flex flex-col justify-end mobile:px-[16px] mobile:pt-[4px]';

const petsStyle = cn(
  'flex flex-col min-h-0 rounded-[16px] bg-white-alpha-10 p-[16px]',
  'mobile:bg-transparent mobile:rounded-none mobile:pt-[18px]',
);

const modeListStyle = 'flex p-[3px] rounded-full bg-white-alpha-10';

const modeStyle =
  'h-[34px] px-[18px] rounded-full flex items-center glyph14-regular text-white-alpha-75 hover:text-white';

const modeSelectedStyle = 'bg-white text-green-500 glyph14-bold hover:text-green-500';

const publishStyle = cn(
  'ml-auto h-[40px] px-[20px] rounded-full flex items-center justify-center gap-[6px]',
  'bg-brand-canary text-black glyph15-bold shadow-[0_2px_0_rgba(0,0,0,0.18)] hover:brightness-95',
  'mobile:fixed mobile:z-floating mobile:left-[16px] mobile:right-[16px] mobile:bottom-[28px] mobile:h-[50px] mobile:glyph16-bold',
);

// 모바일에서 떠 있는 붙이기 버튼 뒤로 목록이 비치지 않게 깐다
const publishFadeStyle = cn(
  'hidden mobile:block mobile:fixed mobile:inset-x-0 mobile:bottom-0 mobile:h-[100px] mobile:z-aboveDefault',
  'mobile:bg-gradient-to-b mobile:from-transparent mobile:to-green-500 mobile:to-[30%] pointer-events-none',
);

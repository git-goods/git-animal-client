'use client';

import type { ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, cn } from '@gitanimals/ui-tailwind';
import { Github } from 'lucide-react';

import Tabs from '@/components/Tabs/Tabs';
import TabsList from '@/components/Tabs/TabsList';
import TabsTrigger from '@/components/Tabs/TabsTrigger';
import { useRouter } from '@/i18n/routing';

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
  const router = useRouter();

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
            <Tabs value={mode} onValueChange={(target) => router.replace(hrefOf(target as Mode), { scroll: false })}>
              <TabsList className="w-auto">
                <TabsTrigger value="farm" className="w-[96px]">
                  Farm
                </TabsTrigger>
                <TabsTrigger value="line" className="w-[96px]">
                  1 Type
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button size="m" className={publishStyle} onClick={onPublish} data-tour="publish">
              <Github size={16} />
              {t('GithubGuide.upload-button')}
            </Button>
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
  'grid grid-cols-[640px_minmax(0,1fr)] gap-[24px] p-[20px]',
  'h-[calc(100vh-var(--header-height)-80px)] min-h-[480px]',
  'tablet:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
  'mobile:flex mobile:flex-col mobile:h-auto mobile:min-h-0 mobile:p-0 mobile:pb-[100px] mobile:gap-0',
);

const leftStyle = 'flex flex-col gap-[16px] min-h-0 mobile:contents';

const stickyStyle = cn(
  'flex flex-col gap-[16px] shrink-0',
  'mobile:sticky mobile:top-[60px] mobile:z-floating mobile:bg-green-500 mobile:px-[16px] mobile:py-[12px] mobile:gap-[10px]',
);

const optionsStyle = 'flex-1 min-h-0 flex flex-col mobile:px-[16px] mobile:pt-[4px]';

const petsStyle = cn(
  // 폴더 판 안에서 상자를 또 겹치지 않도록 배경 없이 세로선으로만 나눈다
  'flex flex-col min-h-0 pl-[24px] border-l border-solid border-white-alpha-10',
  'mobile:px-[16px] mobile:border-l-0 mobile:pt-[18px]',
);

const publishStyle = cn(
  'ml-auto inline-flex items-center gap-[6px] whitespace-nowrap px-[20px]',
  'mobile:fixed mobile:z-floating mobile:left-[16px] mobile:right-[16px] mobile:bottom-[28px] mobile:justify-center',
);

// 모바일에서 떠 있는 붙이기 버튼 뒤로 목록이 비치지 않게 깐다
const publishFadeStyle = cn(
  'hidden mobile:block mobile:fixed mobile:inset-x-0 mobile:bottom-0 mobile:h-[100px] mobile:z-aboveDefault',
  'mobile:bg-gradient-to-b mobile:from-transparent mobile:to-green-500 mobile:to-[30%] pointer-events-none',
);

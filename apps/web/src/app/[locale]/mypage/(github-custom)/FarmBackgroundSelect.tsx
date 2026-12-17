/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { RenderBackground } from '@gitanimals/api';
import { renderUserQueries, useChangeMyBackgroundByToken } from '@gitanimals/react-query';
import { cn } from '@gitanimals/ui-tailwind';
import { wrap } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';

import { useClientSession, useClientUser } from '@/hooks/clientAuth';
import { trackEvent } from '@/lib/analytics';
import { getBackgroundImage } from '@/utils/image';
import { formatTypeName } from '@/utils/typeName';

export const FarmBackgroundSelect = wrap
  .ErrorBoundary({ fallback: null })
  .Suspense({ fallback: null })
  .on(function FarmBackgroundSelect({ onImageRefresh }: { onImageRefresh: () => void }) {
    const t = useTranslations('Mypage');
    const session = useClientSession();
    const { name } = useClientUser();

    // 렌더 서버가 지금 쓰는 배경을 알려 주지 않아, 이 화면에서 고른 것만 표시한다
    const [selectedType, setSelectedType] = useState<string | null>(null);

    const {
      data: { backgrounds },
    } = useSuspenseQuery(renderUserQueries.getMyBackground(name));
    const { mutate: changeMyBackground } = useChangeMyBackgroundByToken(session.data?.user.accessToken ?? '', {
      onSettled: onImageRefresh,
    });

    const handleChangeBackground = ({ type }: RenderBackground) => {
      changeMyBackground({ type });
      trackEvent('mypage_change_background', { background: type });
      setSelectedType(type);
    };

    // 고를 게 없으면(0~1개) 칸을 두지 않는다
    if (backgrounds.length <= 1) return null;

    return (
      <section>
        <h2 className="flex items-baseline gap-[8px] mb-[10px]">
          <span className="glyph15-bold text-white">{t('farm-background')}</span>
          <span className="glyph12-regular text-white-alpha-50">
            {t('farm-background-count', { count: backgrounds.length })}
          </span>
        </h2>
        <div className={listStyle}>
          {backgrounds.map((background) => (
            <BackgroundItem
              key={background.type}
              type={background.type}
              isSelected={selectedType === background.type}
              onClick={() => handleChangeBackground(background)}
            />
          ))}
        </div>
      </section>
    );
  });

function BackgroundItem({ type, isSelected, onClick }: { type: string; isSelected: boolean; onClick: () => void }) {
  return (
    <button type="button" className="relative text-left min-w-0" onClick={onClick} aria-pressed={isSelected}>
      <img
        src={getBackgroundImage(type)}
        alt=""
        width={138}
        height={69}
        draggable={false}
        className={cn(thumbStyle, isSelected && 'outline outline-[3px] -outline-offset-[3px] outline-brand-canary')}
      />
      <span className={cn(nameStyle, isSelected && 'text-white glyph12-bold')}>{formatTypeName(type)}</span>
      {isSelected && (
        <span className={checkStyle} aria-hidden>
          <Check size={11} strokeWidth={4} />
        </span>
      )}
    </button>
  );
}

const listStyle = cn(
  'grid grid-flow-col auto-cols-[138px] gap-[10px] overflow-x-auto pb-[4px]',
  '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(90deg,#000_88%,transparent)]',
  'mobile:auto-cols-[116px] mobile:-mr-[16px]',
);

const thumbStyle = 'block w-full aspect-[2/1] object-cover rounded-[10px]';

const nameStyle = 'block pt-[5px] px-[2px] glyph12-regular text-white-alpha-75 truncate';

const checkStyle =
  'absolute top-[6px] right-[6px] w-[18px] h-[18px] rounded-full grid place-items-center bg-brand-canary text-black shadow-[0_1px_2px_rgba(0,0,0,0.25)]';

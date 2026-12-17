/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import type { Product } from '@gitanimals/api';
import { cn } from '@gitanimals/ui-tailwind';
import { snakeToTitleCase } from '@gitanimals/util-common';

import { MediaQuery } from '@/components/MediaQuery';
import { useGetPersonaTier } from '@/hooks/persona/useGetPersonaDropRate';
import { ANIMAL_TIER_TEXT_MAP } from '@/utils/animals';
import { getPersonaImage } from '@/utils/image';
import { addNumberComma } from '@/utils/number';

export const tableCss = 'w-full mb-[32px] mobile:mb-[12px]';

export const tbodyCss = 'flex flex-col gap-[4px] mobile:min-h-[428px]';

const theadCss =
  'grid grid-cols-[1fr_2.5fr_1fr_1fr_4.2fr_1.5fr] gap-[16px] px-[32px] py-[4px] rounded-[12px] bg-white-alpha-50 items-center h-[46px] glyph18-bold text-white mb-[4px] [&>span:nth-child(1)]:text-center mobile:hidden';

export function ShopTableHeader({ lastColumn }: { lastColumn?: ReactNode }) {
  const t = useTranslations('Shop');

  return (
    <div className={theadCss}>
      <span>{t('pet')}</span>
      <span>{t('name')}</span>
      <span>{t('grade')}</span>
      <span>{t('level')}</span>
      <span>{t('price')}</span>
      <span>{lastColumn}</span>
    </div>
  );
}

export function ShopTableSkeletonRows() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => (
        <ShopTableRowViewSkeleton key={`skeleton-${index}`} />
      ))}
    </>
  );
}

interface Props {
  rightElement: ReactNode;
  personaType: Product['persona']['personaType'];
  personaLevel?: Product['persona']['personaLevel'];
  price?: Product['price'];
}

export function ShopTableDesktopRow({ rightElement, ...item }: Props) {
  const tier = useGetPersonaTier(item.personaType);

  return (
    <div className={rowStyle}>
      <div>
        <img src={getPersonaImage(item.personaType)} width={60} height={67} alt="animal1" />
      </div>
      <span>{snakeToTitleCase(item.personaType)}</span>
      <span>{ANIMAL_TIER_TEXT_MAP[tier]}</span>
      <span>{item.personaLevel}</span>
      <span>{item.price && addNumberComma(item.price)}</span>
      <div>{rightElement}</div>
    </div>
  );
}

export function ShopTableRowViewSkeleton() {
  return <div className={cn(rowStyle, skeletonStyle)} />;
}

// rowStyle 의 bg-white-alpha-10 위에 opacity blink 만 — sweep 없는 최소 로딩 신호.
const skeletonStyle = 'animate-pulse';

export const rowStyle =
  'w-full h-[80px] bg-white-alpha-10 rounded-[12px] grid grid-cols-[1fr_2.5fr_1fr_1fr_4.2fr_1.5fr] items-center px-[32px] gap-[16px] glyph20-regular text-white [&_button]:text-black [&_button]:w-full [&_button]:px-[6px] [&_*]:overflow-hidden [&_*]:text-ellipsis';

export function ShopTableMobileRow({ personaType, personaLevel, price, rightElement }: Props) {
  const tier = useGetPersonaTier(personaType);

  return (
    <div className={contentStyle}>
      <div>
        <img src={getPersonaImage(personaType)} width={60} height={67} alt="animal1" />
      </div>
      <div className="flex-1">
        <span className={personaTypeStyle}>{snakeToTitleCase(personaType)}</span>
        <div className={personaContentStyle}>
          <span>{ANIMAL_TIER_TEXT_MAP[tier]}</span>
          {personaLevel && (
            <>
              <span>/</span>
              <span>Lv.{personaLevel}</span>
            </>
          )}
          {price && (
            <>
              <span>/</span>
              <span>{addNumberComma(price)}P</span>
            </>
          )}
        </div>
      </div>
      <div>{rightElement}</div>
    </div>
  );
}

const personaTypeStyle = 'glyph15-regular text-white';

const personaContentStyle = 'flex gap-[8px] items-center text-white-alpha-50 glyph14-regular';

const contentStyle =
  'flex gap-[4px] items-center text-white-alpha-50 glyph14-regular bg-white-alpha-10 rounded-[6px] p-[4px_16px_4px_8px]';

export function ShopTableRow({
  mobileRightElement,
  ...props
}: Props & {
  /** 모바일은 버튼 크기가 달라 따로 받는다. 없으면 rightElement 를 쓴다 */
  mobileRightElement?: ReactNode;
}) {
  return (
    <MediaQuery
      mobile={<ShopTableMobileRow {...props} rightElement={mobileRightElement ?? props.rightElement} />}
      desktop={<ShopTableDesktopRow {...props} />}
    />
  );
}

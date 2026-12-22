import type { ComponentType } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { Footer } from '@/components/Footer';

import { ChristmasContent } from '../(christmas)';
import { EventEndOverlay } from '../(common)/EventEndOverlay';
import { HalloweenContent } from '../(halloween)/Content';
import { Xmas2026Content } from '../(xmas-2026)';
import { petOgImage, XMAS_2026 } from '../(xmas-2026)/event';

type EventInfo = {
  endTime: Date;
  Content: ComponentType;
  // 없으면 사이트 푸터를 붙이지 않는다(XMAS_2026 은 터미널 한 화면으로 끝낸다)
  footerColor?: string;
  // 자체 종료 화면을 그리는 이벤트는 공용 종료 오버레이를 띄우지 않는다.
  hideEndOverlay?: boolean;
  // 공유 링크의 쿼리(?pet= 등)와 언어로 링크 미리보기 이미지를 고른다. undefined 면 기본 og-image.png
  ogImage?: (searchParams: SearchParams, locale: string) => string | undefined;
  // 링크 미리보기 제목·설명 메시지 네임스페이스(og-title, og-description). 없으면 사이트 기본값
  ogText?: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

const EVENT_INFO: Record<string, EventInfo> = {
  XMAS_2026: {
    endTime: XMAS_2026.endAt,
    Content: Xmas2026Content,
    hideEndOverlay: true,
    ogImage: ({ pet }, locale) =>
      petOgImage(typeof pet === 'string' ? pet : undefined) ??
      (locale === 'ko-KR' ? `/event/${XMAS_2026.code}/og-image-ko-KR.png` : undefined),
    ogText: 'Event.Xmas2026',
  },
  HALLOWEEN_2024: {
    endTime: new Date('2024-11-07'),
    Content: HalloweenContent,
    footerColor: '#000',
  },
  HALLOWEEN_2024_STAR_BONUS: {
    endTime: new Date('2024-11-07'),
    Content: HalloweenContent,
    footerColor: '#000',
  },
  CHRISTMAS_2024: {
    endTime: new Date('2024-12-31'),
    Content: ChristmasContent,
    footerColor: '#559FC3',
  },
  CHRISTMAS_2024_STAR_BONUS: {
    endTime: new Date('2024-12-31'),
    Content: ChristmasContent,
    footerColor: '#559FC3',
  },
};

interface Params {
  eventCode: string;
  locale: string;
}

// 이벤트 링크 미리보기(OG)는 여기 한 곳에서 정한다. 이벤트가 ogImage 를 주면 그 값, 아니면 기본 이미지.
export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const info = EVENT_INFO[params.eventCode];
  const image = info?.ogImage?.(searchParams, params.locale) ?? `/event/${params.eventCode}/og-image.png`;
  const t = info?.ogText ? await getTranslations({ locale: params.locale, namespace: info.ogText }) : null;
  const text = t ? { title: t('og-title'), description: t('og-description') } : {};
  // 탭 제목엔 사이트 이름 꼬리(| GitAnimals)를 붙이지 않는다. og-title 에 이미 들어 있다
  const title = t ? { title: { absolute: t('og-title') } } : {};
  return {
    ...text,
    ...title,
    openGraph: { ...text, images: [{ url: image }] },
    twitter: { ...text, card: 'summary_large_image', images: [image] },
  };
}

async function EventPage({ params }: { params: Params }) {
  if (!params.eventCode || !(params.eventCode in EVENT_INFO)) {
    notFound();
  }

  const { endTime, Content, footerColor, hideEndOverlay } = EVENT_INFO[params.eventCode];

  const now = new Date();
  const isEndEvent = now.getTime() > endTime.getTime();

  return (
    <div>
      <Content />
      {isEndEvent && !hideEndOverlay && <EventEndOverlay />}
      {footerColor && (
        <div style={{ backgroundColor: footerColor }}>
          <Footer />
        </div>
      )}
    </div>
  );
}

export default EventPage;

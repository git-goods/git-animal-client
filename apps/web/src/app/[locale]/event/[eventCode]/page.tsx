import type { ComponentType } from 'react';
import { notFound } from 'next/navigation';

import { Footer } from '@/components/Footer';

import { ChristmasContent } from '../(christmas)';
import { EventEndOverlay } from '../(common)/EventEndOverlay';
import { HalloweenContent } from '../(halloween)/Content';
import { Xmas2026Content } from '../(xmas-2026)';
import { petOgImage, XMAS_2026 } from '../(xmas-2026)/event';

type EventInfo = {
  endTime: Date;
  Content: ComponentType;
  footerColor: string;
  // 자체 종료 화면을 그리는 이벤트는 공용 종료 오버레이를 띄우지 않는다.
  hideEndOverlay?: boolean;
  // 공유 링크의 쿼리(?pet= 등)로 링크 미리보기 이미지를 고른다. undefined 면 기본 og-image.png
  ogImage?: (searchParams: SearchParams) => string | undefined;
};

type SearchParams = Record<string, string | string[] | undefined>;

const EVENT_INFO: Record<string, EventInfo> = {
  XMAS_2026: {
    endTime: XMAS_2026.endAt,
    Content: Xmas2026Content,
    footerColor: '#0D0D0F',
    hideEndOverlay: true,
    ogImage: ({ pet }) => petOgImage(typeof pet === 'string' ? pet : undefined),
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
}

// 이벤트 링크 미리보기(OG)는 여기 한 곳에서 정한다. 이벤트가 ogImage 를 주면 그 값, 아니면 기본 이미지.
export function generateMetadata({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const image = EVENT_INFO[params.eventCode]?.ogImage?.(searchParams) ?? `/event/${params.eventCode}/og-image.png`;
  return {
    openGraph: { images: [{ url: image }] },
    twitter: { card: 'summary_large_image', images: [image] },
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
      <div style={{ backgroundColor: footerColor ?? 'black' }}>
        <Footer />
      </div>
    </div>
  );
}

export default EventPage;

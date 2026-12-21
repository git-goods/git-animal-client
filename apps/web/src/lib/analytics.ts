import mixpanel from 'mixpanel-browser';

import { config } from '@/constants/config';
import { isProd } from '@/constants/env';

export const initAnalytics = () => {
  if (!isProd) return;
  mixpanel.init(config.monitoring.MIXPANEL, {
    debug: process.env.NODE_ENV !== 'production',
    track_pageview: 'url-with-path-and-query-string',
    persistence: 'localStorage',
    ignore_dnt: true,
  });

  // GA는 별도의 초기화가 필요 없음 (Google Analytics 컴포넌트에서 이미 처리됨)
  labelBotTraffic();
};

// ponytail: 2026-12 GA4 에서 봇으로 확인한 해상도(SG headless Chrome, DE 브라우저 미상, CN 1600x1600). 봇이 바뀌면 이 목록만 고친다
const BOT_SCREENS = ['1280x1200', '800x600', '1600x1600'];

const getBotReason = () => {
  if (navigator.webdriver) return 'webdriver';
  if (/HeadlessChrome/.test(navigator.userAgent)) return 'headless_ua';
  if (BOT_SCREENS.includes(`${screen.width}x${screen.height}`)) return 'screen';
  return null;
};

const labelBotTraffic = () => {
  const botReason = getBotReason();
  if (!botReason) return;

  mixpanel.register({ is_bot: true, bot_reason: botReason });
  // GA 초기화 스크립트보다 먼저 돌 수 있어 window.gtag 대신 dataLayer 에 직접 넣는다
  pushGtag('set', 'user_properties', { is_bot: '1', bot_reason: botReason });
  // 봇은 첫 page_view 뒤로 이벤트가 없어, 라벨을 실어 보낼 이벤트를 하나 직접 보낸다
  pushGtag('event', 'bot_detected', { bot_reason: botReason });
  mixpanel.track('bot_detected');
};

function pushGtag(..._args: unknown[]) {
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // gtag.js 는 배열이 아닌 arguments 객체만 명령으로 읽는다
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  if (!isProd) return;
  // Mixpanel에 이벤트 전송
  mixpanel.track(eventName, properties);

  // Google Analytics에 이벤트 전송
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, properties);
  } else {
    console.warn('Google Analytics not loaded');
  }
};

// 사용자 속성을 설정하려면 identify 가 먼저다.
export const identifyUser = (userId: string) => {
  if (!isProd || !userId) return;
  mixpanel.identify(userId);
};

export const setUserProperties = (properties: Record<string, any>) => {
  if (!isProd) return;
  mixpanel.people.set(properties);
};

export const resetAnalyticsUser = () => {
  if (!isProd) return;
  mixpanel.reset();
};

export const trackPageView = (url: string) => {
  if (!isProd) return;
  // Mixpanel은 이미 track_pageview 옵션에 의해 추적됨

  // Google Analytics 페이지 뷰 추적
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', config.monitoring.GA, {
      page_path: url,
    });
  }
};

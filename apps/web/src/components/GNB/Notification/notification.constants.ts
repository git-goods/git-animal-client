import type { Inbox } from '@gitanimals/api';

import { XMAS_2026 } from '@/app/[locale]/event/(xmas-2026)/event';

const MAIN_IMAGE = 'https://avatars.githubusercontent.com/u/171903401?s=200&v=4';

export const INBOX_NOTICE: Inbox[] = [
  {
    id: '1',
    image: MAIN_IMAGE,
    title: 'github-star-title',
    body: 'github-star-body',
    redirectTo: 'https://github.com/git-goods/gitanimals',
    type: 'NOTICE',
    status: 'UNREAD',
    publishedAt: '',
  },
  {
    id: '3',
    image: MAIN_IMAGE,
    title: 'open-guild-title',
    body: 'open-guild-body',
    redirectTo: '/guild',
    type: 'NOTICE',
    status: 'UNREAD',
    publishedAt: '',
  },
  // 크리스마스 이벤트 기간에만
  ...(Date.now() < XMAS_2026.endAt.getTime()
    ? [
        {
          id: '2',
          image: MAIN_IMAGE,
          title: 'event-christmas-title',
          body: 'event-christmas-body',
          redirectTo: `/event/${XMAS_2026.code}`,
          type: 'NOTICE',
          status: 'UNREAD',
          publishedAt: '',
        } satisfies Inbox,
      ]
    : []),
];

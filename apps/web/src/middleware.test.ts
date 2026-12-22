import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import middleware from './middleware';

const visitRoot = (headers: Record<string, string>) =>
  middleware(new NextRequest('https://www.gitanimals.org/', { headers }));

describe('위치 기반 첫 진입 언어', () => {
  it('한국에서 접속하면 영어 브라우저여도 ko-KR', async () => {
    const res = await visitRoot({ 'x-vercel-ip-country': 'KR', 'accept-language': 'en-US' });
    expect(res.headers.get('location')).toContain('/ko-KR');
    expect(res.headers.get('vary')).toContain('X-Vercel-IP-Country');
  });

  it('한국 밖은 브라우저 언어를 따른다', async () => {
    const res = await visitRoot({ 'x-vercel-ip-country': 'US', 'accept-language': 'en-US' });
    expect(res.headers.get('location')).toContain('/en-US');
  });

  it('NEXT_LOCALE 쿠키가 위치보다 우선', async () => {
    const res = await visitRoot({ 'x-vercel-ip-country': 'KR', cookie: 'NEXT_LOCALE=en-US' });
    expect(res.headers.get('location')).toContain('/en-US');
  });
});

describe('리캡 공개 범위', () => {
  const visit = (path: string) => middleware(new NextRequest(`https://www.gitanimals.org${path}`));

  it('남의 리캡은 로그인 없이 열린다', async () => {
    const res = await visit('/ko-KR/recap/sumi-0011');
    expect(res.headers.get('location')).toBeNull();
  });

  it('/recap 은 로그인 뒤 돌아오게 홈으로 보낸다', async () => {
    const res = await visit('/ko-KR/recap');
    expect(res.headers.get('location')).toContain('callbackUrl=%2Fko-KR%2Frecap');
  });
});

import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import createMiddleware from 'next-intl/middleware';

import { getCountryLocale } from './i18n/countryLocale';
import { resolveLegacyLocalePath } from './i18n/legacyLocaleRedirect';
import { routing } from './i18n/routing';
import { isBackendTokenExpired } from './utils/backendToken';

const publicPages = [
  '/',
  '/auth',
  '/auth/desktop',
  '/event/HALLOWEEN_2024',
  '/event/CHRISTMAS_2024',
  '/event/XMAS_2026',
  '/test/ranking',
  // 리캡은 공유 링크라 로그인 없이 본다. '/recap'(내 리캡으로 이동)은 로그인이 필요해 넣지 않는다.
  '/recap/[^/]+',
];

const intlMiddleware = createMiddleware({
  ...routing,
  // Enabled now that `routing.locales` are valid BCP-47 tags (the matcher throws
  // on the old underscore form). Resolves locale by: URL prefix > NEXT_LOCALE
  // cookie > accept-language > defaultLocale.
  localeDetection: true,
});

const extractLocale = (pathname: string): string | null => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;
  return (routing.locales as readonly string[]).includes(segments[0]) ? segments[0] : null;
};

// next-intl 이 Vary 를 안 붙여 CDN 이 다른 locale 응답을 줄 수 있다. 접속 국가도 locale 을 바꾼다.
const withVary = (response: Response) => {
  if (response instanceof NextResponse) {
    response.headers.set('Vary', 'Accept-Language, Cookie, X-Vercel-IP-Country');
  }
  return response;
};

export default async function middleware(req: NextRequest) {
  // 1) Backward-compat 308 redirect — MUST be the first statement, before the
  // public/protected classification and before the `x-pathname` header is set,
  // so the rest of the pipeline (intl/auth, RSC consumers of `x-pathname`) only
  // ever sees standard hyphen paths. Anchored to a full segment so `/en_USx`
  // never matches; query string is preserved by `clone()`.
  const legacyTarget = resolveLegacyLocalePath(req.nextUrl.pathname);
  if (legacyTarget) {
    const url = req.nextUrl.clone();
    url.pathname = legacyTarget;
    return NextResponse.redirect(url, 308);
  }

  const publicPathnameRegex = RegExp(
    `^(/(${routing.locales.join('|')}))?(${publicPages.flatMap((p) => (p === '/' ? ['', '/'] : p)).join('|')})/?$`,
    'i',
  );

  const isPublicPage = publicPathnameRegex.test(req.nextUrl.pathname);

  // URL 정보를 헤더에 추가한 새로운 요청 생성
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-pathname', req.nextUrl.pathname);
  // 접속 국가 언어를 브라우저 언어보다 우선한다. NEXT_LOCALE 쿠키(next-intl 이 지난 방문 locale 로 심는다)는 그대로 우선.
  const countryLocale = getCountryLocale(req.headers.get('x-vercel-ip-country'));
  if (countryLocale) {
    requestHeaders.set('accept-language', countryLocale);
  }

  const modifiedRequest = new NextRequest(req.url, {
    headers: requestHeaders,
  });

  if (isPublicPage) {
    return withVary(intlMiddleware(modifiedRequest));
  }

  // getToken 은 jwt 콜백을 태우지 않으므로 만료를 여기서 직접 본다.
  const token = await getToken({ req });
  if (!token || isBackendTokenExpired(token.accessToken)) {
    // 보호 라우트 비인증 접근 → 홈으로. 원래 목적지는 callbackUrl 로 보존해 로그인 후 복귀시킨다.
    // 만료/비로그인을 구분하지 않고 일반 로그인 진입으로 통일 — 익명 사용자에게 '세션 만료' 안내가
    // 뜨는 오작동을 막는다. (실제 세션 만료 안내는 클라이언트 401 인터셉터가 담당)
    const locale = extractLocale(req.nextUrl.pathname) ?? routing.defaultLocale;
    const callbackUrl = req.nextUrl.pathname + req.nextUrl.search;
    const redirectUrl = new URL(`/${locale}`, req.url);
    redirectUrl.searchParams.set('callbackUrl', callbackUrl);
    return withVary(NextResponse.redirect(redirectUrl));
  }

  return withVary(intlMiddleware(modifiedRequest));
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};

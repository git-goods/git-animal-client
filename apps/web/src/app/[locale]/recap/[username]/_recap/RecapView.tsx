'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import type { GetRecapResponse } from '@gitanimals/api';
import { renderUserQueries } from '@gitanimals/react-query';
import { cn } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useClientUser } from '@/hooks/clientAuth';
import { Link } from '@/i18n/routing';
import { addNumberComma } from '@/utils/number';

import { getRecapUrl, RECAP_YEAR, toRecap } from './data';
import { C, TEXT_BTN } from './parts';
import { Player, Stage } from './Player';

// 개발 서버에서만: /recap/아무이름?mock=sample|empty|extreme (API 배포 전 화면 확인용). 운영 번들에는 들어가지 않는다.
const loadMock =
  process.env.NODE_ENV === 'development'
    ? async (name: string): Promise<GetRecapResponse> => {
        const { emptyRecap, extremeRecap, sampleRecap } = await import('./mock');
        return name === 'empty' ? emptyRecap : name === 'extreme' ? extremeRecap : sampleRecap;
      }
    : undefined;

export function RecapView({ username }: { username: string }) {
  const msg = useTranslations('Recap');
  const mock = useSearchParams().get('mock');
  const query = renderUserQueries.getRecap(username, RECAP_YEAR);
  const { data, error, refetch, isFetching } = useQuery({
    ...query,
    ...(mock && loadMock && { queryKey: [...query.queryKey, mock], queryFn: () => loadMock(mock) }),
    // 앱 기본값은 오류를 공용 오류 페이지로 던진다. 리캡은 없는 유저와 한도 초과를 화면에서 직접 안내한다.
    throwOnError: false,
  });
  const recap = useMemo(() => data && toRecap(data), [data]);

  if (recap)
    return (
      <Player
        data={recap}
        renderActions={(replay) => <Actions username={username} total={recap.total} replay={replay} />}
      />
    );

  if (error && !isFetching) {
    // 400: 없는 유저. 그 밖(503 한도 보호, 네트워크)은 잠시 뒤면 풀린다.
    const notFound = isAxiosError(error) && error.response?.status === 400;
    return (
      <Stage>
        <div className="p-[6%]">
          <pre className={C.red}>✘ exit 1</pre>
          <pre className={C.head}>{msg(notFound ? 'error.not-found' : 'error.busy')}</pre>
          <pre className={cn(C.dim, 'mb-[1em]')}>
            {msg(notFound ? 'error.not-found-hint' : 'error.busy-hint', { username })}
          </pre>
          {notFound ? (
            <Link href="/" className={TEXT_BTN}>
              [ gitanimals.org ]
            </Link>
          ) : (
            <button type="button" className={TEXT_BTN} onClick={() => refetch()}>
              [ retry ]
            </button>
          )}
        </div>
      </Stage>
    );
  }

  return (
    <Stage>
      <pre className={cn(C.dim, 'p-[6%]')} role="status">
        booting…
      </pre>
    </Stage>
  );
}

function Actions({ username, total, replay }: { username: string; total: number; replay: () => void }) {
  const msg = useTranslations('Recap');
  const locale = useLocale();
  const { name } = useClientUser();
  const isMine = name?.toLowerCase() === username.toLowerCase();

  const urlFor = (source: string) => getRecapUrl(window.location.origin, locale, username, source);

  const shareOnX = () => {
    const text = msg('share-text', { year: RECAP_YEAR, count: addNumberComma(total) });
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(urlFor('x'))}`,
      '_blank',
      'noopener,noreferrer',
    );
  };
  const copyLink = () =>
    navigator.clipboard.writeText(urlFor('copy')).then(
      () => toast.success('copied'),
      () => toast.error('copy failed'),
    );

  return (
    <div className="flex flex-wrap gap-x-[1em] gap-y-[0.3em]">
      {isMine ? (
        <>
          <button type="button" className={TEXT_BTN} onClick={shareOnX}>
            [ share on X ]
          </button>
          <button type="button" className={TEXT_BTN} onClick={copyLink}>
            [ copy link ]
          </button>
        </>
      ) : (
        <Link href="/recap" className={TEXT_BTN}>
          [ {msg('see-mine')} ]
        </Link>
      )}
      <button type="button" className={TEXT_BTN} onClick={replay}>
        [ replay ]
      </button>
    </div>
  );
}

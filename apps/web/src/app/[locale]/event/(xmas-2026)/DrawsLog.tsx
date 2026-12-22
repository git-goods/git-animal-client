'use client';

import { getEventDrawStats, getEventRecentDraws } from '@gitanimals/api';
import { cn } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import { drawAgo, XMAS_2026 } from './event';
import { C } from './styles';

// ponytail: 15초 폴링. 참여가 많아져 부하가 보이면 SSE 로
const POLL = { refetchInterval: 15_000, refetchOnWindowFocus: true } as const;
const LINES = 5;

export const useDrawStats = () =>
  useQuery({ queryKey: ['xmas-2026', 'stats'], queryFn: () => getEventDrawStats(XMAS_2026.code), ...POLL });

// 진열대 아래 `tail -f draws.log`: 다른 사람이 방금 뽑은 펫
export function DrawsLog() {
  const { data } = useQuery({
    queryKey: ['xmas-2026', 'recent'],
    queryFn: () => getEventRecentDraws(XMAS_2026.code),
    ...POLL,
  });
  const now = Date.now() / 1000;
  const draws = data?.draws.slice(0, LINES) ?? [];

  return (
    <div className="w-full flex-none border-0 border-t border-solid border-[#2a2a2a] px-[1em] py-[0.5em] text-[0.85em]">
      <pre className={C.dim}>$ tail -f draws.log</pre>
      {draws.length === 0 && <pre className={C.dim}>waiting for the first draw…</pre>}
      {draws.map((d) => (
        <pre key={`${d.username}-${d.usedAt}`} className="truncate">
          <span className={C.dim}>{drawAgo(d.usedAt, now).padStart(4)}</span> <span className={C.p}>{d.username}</span>{' '}
          <span className={C.dim}>→</span> <span className={cn(d.pet === 'POLAR_BEAR' && C.canary)}>{d.pet}</span>
        </pre>
      ))}
    </div>
  );
}

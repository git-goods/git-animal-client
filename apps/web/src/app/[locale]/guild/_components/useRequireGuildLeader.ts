'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { checkIsLeader, type Guild } from '@gitanimals/api';

import { useRouter } from '@/i18n/routing';

/** 리더가 아니면 길드 메인으로 보내고, 리더로 확인됐을 때만 true. 세션·길드가 오기 전에는 판정하지 않는다(빈 id 로 리더를 튕기지 않게) */
export function useRequireGuildLeader(guild: Guild | undefined) {
  const router = useRouter();
  const { data: session, status } = useSession();

  const isLeader = status === 'authenticated' && guild ? checkIsLeader(guild, String(session.user.id)) : undefined;

  useEffect(() => {
    if (isLeader === false && guild) router.replace(`/guild/${guild.id}`);
  }, [isLeader, guild, router]);

  return isLeader === true;
}

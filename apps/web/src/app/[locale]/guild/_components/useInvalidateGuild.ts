'use client';

import { guildQueries } from '@gitanimals/react-query';
import { useQueryClient } from '@tanstack/react-query';

/** 길드를 바꾼 뒤 캐시된 길드를 다시 받게 한다 */
export function useInvalidateGuild(guildId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: guildQueries.getGuildById(guildId) });
}

'use client';

import { guildQueries } from '@gitanimals/react-query';
import { Skeleton } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import { useIsGuildLeader } from '@/app/[locale]/guild/_components/useIsGuildLeader';
import { PageModalTitle } from '@/components/PageModal';

import { GuildSetting } from './GuildSetting';

export default function GuildSettingPage({ params }: { params: { id: string } }) {
  const { data } = useQuery(guildQueries.getGuildByIdOptions(params.id));
  // 아이콘·배경 목록은 거의 바뀌지 않는다
  const { data: icons } = useQuery({ ...guildQueries.getGuildIconsOptions(), staleTime: Infinity });
  const { data: backgrounds } = useQuery({ ...guildQueries.getGuildBackgroundsOptions(), staleTime: Infinity });
  const isLeader = useIsGuildLeader(data);

  return (
    <>
      <PageModalTitle>Guild Setting</PageModalTitle>
      {/* 폼은 받은 값으로 state 를 초기화하므로 데이터가 다 온 뒤에만 그린다 */}
      {data && icons && backgrounds && isLeader ? (
        <GuildSetting icons={icons} backgrounds={backgrounds} guildId={params.id} initialData={data} />
      ) : (
        <Skeleton className="w-full h-[480px] rounded-[12px]" />
      )}
    </>
  );
}

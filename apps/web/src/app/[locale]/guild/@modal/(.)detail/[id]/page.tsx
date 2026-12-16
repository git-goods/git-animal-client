'use client';

import { useSession } from 'next-auth/react';
import { checkIsMyGuild } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { Button, Skeleton } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import RouteModal from '@/components/RouteModal';
import { Link } from '@/i18n/routing';

import { GuildDetail } from '../../../(subpage)/detail/GuildDetail';

export default function GuildDetailModal({ params }: { params: { id: string } }) {
  // 목록 카드가 클릭할 때 캐시에 넣어 두어 보통은 바로 그려진다
  const { data: details, isError } = useQuery(guildQueries.getGuildByIdOptions(params.id));
  const { data: session, status } = useSession();
  // 세션이 오기 전에 판정하면 멤버에게도 Join 이 잠깐 보인다
  const showJoin = status === 'authenticated' && details && !checkIsMyGuild(details, String(session.user.id));

  return (
    <RouteModal>
      <div className="flex flex-col justify-center gap-[32px] h-fit">
        {details ? (
          <GuildDetail guildId={params.id} details={details} />
        ) : isError ? (
          <p className="text-center text-white-alpha-50">Failed to load guild</p>
        ) : (
          <Skeleton className="w-full h-[400px] rounded-[12px]" />
        )}
        {showJoin && (
          <Link href={`/guild/detail/${params.id}/join`} style={{ margin: 'auto' }}>
            <Button className="w-[100px]">Join</Button>
          </Link>
        )}
      </div>
    </RouteModal>
  );
}

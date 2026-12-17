'use client';

import { useSession } from 'next-auth/react';
import { checkIsMyGuild, type Guild } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { Button, Skeleton } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import RouteModal from '@/app/[locale]/guild/_components/RouteModal';
import { Link } from '@/i18n/routing';

import { GuildDetail } from '../../../(subpage)/detail/GuildDetail';

export default function GuildDetailModal({ params }: { params: { id: string } }) {
  return (
    <RouteModal>
      <div className="flex flex-col justify-center gap-[32px] h-fit">
        <GuildDetailLoader guildId={params.id} />
      </div>
    </RouteModal>
  );
}

function GuildDetailLoader({ guildId }: { guildId: string }) {
  // 목록 카드가 클릭할 때 캐시에 넣어 두어 보통은 바로 그려진다
  const { data: guild, isError } = useQuery(guildQueries.getGuildByIdOptions(guildId));

  if (isError) return <p className="text-center text-white-alpha-50">Failed to load guild</p>;
  if (!guild) return <Skeleton className="w-full h-[400px] rounded-[12px]" />;

  return (
    <>
      <GuildDetail guildId={guildId} details={guild} />
      <JoinButton guild={guild} />
    </>
  );
}

function JoinButton({ guild }: { guild: Guild }) {
  const { data: session, status } = useSession();

  // 세션이 오기 전에 판정하면 멤버에게도 Join 이 잠깐 보인다
  if (status !== 'authenticated') return null;
  if (checkIsMyGuild(guild, String(session.user.id))) return null;

  return (
    <Link href={`/guild/detail/${guild.id}/join`} style={{ margin: 'auto' }}>
      <Button className="w-[100px]">Join</Button>
    </Link>
  );
}

'use client';

import type { Guild } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { Skeleton } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import { GuildModalPageTitle } from '@/app/[locale]/guild/_components/GuildModalPageLayout';
import { useRequireGuildLeader } from '@/app/[locale]/guild/_components/useRequireGuildLeader';

import { MemberCard } from './MemberCard';
import { WaitMemberCard } from './WaitMemberCard';

export default function GuildMemberSetting({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-[calc(100vh_-_300px)]">
      <GuildModalPageTitle className="mb-[40px]">Manage members</GuildModalPageTitle>
      <MemberLoader guildId={params.id} />
    </div>
  );
}

function MemberLoader({ guildId }: { guildId: string }) {
  const { data: guild } = useQuery(guildQueries.getGuildByIdOptions(guildId));
  const isLeader = useRequireGuildLeader(guild);

  if (!guild || !isLeader) return <Skeleton className="w-full h-[240px] rounded-[12px]" />;

  return (
    <>
      <WaitMemberSection guild={guild} />
      <MemberSection guild={guild} />
    </>
  );
}

function WaitMemberSection({ guild }: { guild: Guild }) {
  if (guild.waitMembers.length === 0) return null;

  return (
    <>
      <h3 className="glyph14-regular text-white mb-[8px]">Request</h3>
      <div className="flex gap-1 flex-wrap mb-[24px]">
        {guild.waitMembers.map((member) => (
          <WaitMemberCard member={member} guildId={guild.id} key={member.id} />
        ))}
      </div>
    </>
  );
}

function MemberSection({ guild }: { guild: Guild }) {
  if (guild.members.length === 0) return <p className="text-center py-[40px] text-white-alpha-50">No members</p>;

  return (
    <>
      <h3 className="glyph14-regular text-white mb-[8px]">Members</h3>
      <div className="flex gap-1 flex-wrap">
        {guild.members.map((member) => (
          <MemberCard member={member} key={member.id} guildId={guild.id} />
        ))}
      </div>
    </>
  );
}

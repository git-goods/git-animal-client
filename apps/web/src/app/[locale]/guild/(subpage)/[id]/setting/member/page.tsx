'use client';

import { guildQueries } from '@gitanimals/react-query';
import { Skeleton } from '@gitanimals/ui-tailwind';
import { useQuery } from '@tanstack/react-query';

import { GuildModalPageTitle } from '@/app/[locale]/guild/_components/GuildModalPageLayout';
import { useIsGuildLeader } from '@/app/[locale]/guild/_components/useIsGuildLeader';

import { MemberCard } from './MemberCard';
import { WaitMemberCard } from './WaitMemberCard';

export default function GuildMemberSetting({ params }: { params: { id: string } }) {
  const { data: guild } = useQuery(guildQueries.getGuildByIdOptions(params.id));
  const isLeader = useIsGuildLeader(guild);

  return (
    <div className="min-h-[calc(100vh_-_300px)]">
      <GuildModalPageTitle className="mb-[40px]">Manage members</GuildModalPageTitle>

      {!guild || !isLeader ? (
        <Skeleton className="w-full h-[240px] rounded-[12px]" />
      ) : (
        <>
          {guild.waitMembers.length === 0 ? null : (
            <>
              <h3 className="glyph14-regular text-white mb-[8px]">Request</h3>
              <div className="flex gap-1 flex-wrap mb-[24px]">
                {guild.waitMembers.map((member) => (
                  <WaitMemberCard member={member} guildId={guild.id} key={member.id} />
                ))}
              </div>
            </>
          )}

          {guild.members.length === 0 ? (
            <p className="text-center py-[40px] text-white-alpha-50">No members</p>
          ) : (
            <>
              <h3 className="glyph14-regular text-white mb-[8px]">Members</h3>
              <div className="flex gap-1 flex-wrap">
                {guild.members.map((member) => (
                  <MemberCard member={member} key={member.id} guildId={guild.id} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

'use client';

import { acceptJoinGuild, denyJoinGuild, type GuildMember } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { Button } from '@gitanimals/ui-tailwind';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { getPersonaImage } from '@/utils/image';

import { BannerGuildMember } from './BannerGuildMember';

export function WaitMemberCard({ member, guildId }: { member: GuildMember; guildId: string }) {
  const queryClient = useQueryClient();

  const acceptMember = async () => {
    await acceptJoinGuild({ guildId: guildId, userId: member.userId });
    toast.success('Accepted member');
    await queryClient.invalidateQueries({ queryKey: guildQueries.getGuildById(guildId) });
  };

  const denyMember = async () => {
    await denyJoinGuild({ guildId: guildId, userId: member.userId });
    toast.success('Denied member');
    await queryClient.invalidateQueries({ queryKey: guildQueries.getGuildById(guildId) });
  };

  return (
    <BannerGuildMember
      key={member.id}
      image={getPersonaImage(member.personaType)}
      name={member.name}
      count={member.contributions}
      bottomElement={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={denyMember}>
            Deny
          </Button>
          <Button onClick={acceptMember}>Accept</Button>
        </div>
      }
    />
  );
}

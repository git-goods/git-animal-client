'use client';

import type { GuildMember } from '@gitanimals/api';
import { kickMemberFromGuild } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { Button } from '@gitanimals/ui-tailwind';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { getPersonaImage } from '@/utils/image';

import { BannerGuildMember } from './BannerGuildMember';

export function MemberCard({ member, guildId }: { member: GuildMember; guildId: string }) {
  const queryClient = useQueryClient();

  const kickMember = async () => {
    await kickMemberFromGuild({ guildId, userId: member.userId });
    toast.success('Kicked member');
    await queryClient.invalidateQueries({ queryKey: guildQueries.getGuildById(guildId) });
  };

  return (
    <BannerGuildMember
      key={member.id}
      image={getPersonaImage(member.personaType)}
      name={member.name}
      count={member.contributions}
      bottomElement={
        <Button variant="secondary" onClick={kickMember} className="w-[90px]">
          Kick
        </Button>
      }
    />
  );
}

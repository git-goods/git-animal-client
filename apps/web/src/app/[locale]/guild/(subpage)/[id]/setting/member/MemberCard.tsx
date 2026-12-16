'use client';

import type { GuildMember } from '@gitanimals/api';
import { kickMemberFromGuild } from '@gitanimals/api';
import { Button } from '@gitanimals/ui-tailwind';
import { toast } from 'sonner';

import { useInvalidateGuild } from '@/app/[locale]/guild/_components/useInvalidateGuild';
import { getPersonaImage } from '@/utils/image';

import { BannerGuildMember } from './BannerGuildMember';

export function MemberCard({ member, guildId }: { member: GuildMember; guildId: string }) {
  const invalidateGuild = useInvalidateGuild(guildId);

  const kickMember = async () => {
    await kickMemberFromGuild({ guildId, userId: member.userId });
    toast.success('Kicked member');
    await invalidateGuild();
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

'use client';

import { useParams } from 'next/navigation';
import { changeMainPet } from '@gitanimals/api';
import { guildQueries } from '@gitanimals/react-query';
import { useQueryClient } from '@tanstack/react-query';

import { GuildModalPageTitle } from '@/app/[locale]/guild/_components/GuildModalPageLayout';
import { GuildJoinPetSelectDialog } from '@/app/[locale]/guild/_components/GuildPetSelectDialog';
import { useRouter } from '@/i18n/routing';

export default function GuildSettingPetPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useParams();

  const guildId = id as string;

  const onSubmit = async (selectPersona: string) => {
    await changeMainPet({
      guildId,
      personaId: selectPersona,
    });

    await queryClient.invalidateQueries({ queryKey: guildQueries.getGuildById(guildId) });
    router.push(`/guild/${guildId}`);
  };

  return (
    <div className="flex flex-col items-center gap-[60px]">
      <GuildModalPageTitle>Edit profile pet</GuildModalPageTitle>
      <GuildJoinPetSelectDialog onSubmit={onSubmit} />
    </div>
  );
}
